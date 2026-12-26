import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { azure, aws, gcp, alerts, news, official, siteState, powerBC, powerQC, powerNS } from './parse.mjs';

const headers = { 'user-agent': 'Mozilla/5.0 (compatible; StatusPage/1.0)' };
const get = async url => {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
};
const text = async url => (await get(url)).text();
const problems = [];
const attempt = async (id, fn) => {
  try { return await fn(); } catch (e) { problems.push(`${id}: ${e.cause?.code ?? e.message}`); return null; }
};

// The last published copy tells us which websites were answering before.
const previous = process.env.PREVIOUS_URL
  ? await attempt('previous copy', async () => (await get(process.env.PREVIOUS_URL)).json()) : null;

const cloud = async (id, name, url, read) => {
  const found = await attempt(id, read), here = found?.filter(i => i.canada) ?? [];
  return { id, name, url, state: !found ? 'unknown' : here.length ? 'issue' : 'ok', notes: here.slice(0, 3).map(i => i.text), elsewhere: found ? found.length - here.length : 0 };
};

// [name, region, website]. Any reply below 500 counts as answering.
const SITES = {
  power: [['BC Hydro', 'BC', 'https://www.bchydro.com/'], ['ENMAX', 'Calgary', 'https://www.enmax.com/'], ['EPCOR', 'Edmonton', 'https://www.epcor.com/'], ['SaskPower', 'SK', 'https://www.saskpower.com/'], ['Manitoba Hydro', 'MB', 'https://www.hydro.mb.ca/'], ['Hydro One', 'ON', 'https://www.hydroone.com/'], ['Toronto Hydro', 'Toronto', 'https://www.torontohydro.com/'], ['Hydro-Québec', 'QC', 'https://www.hydroquebec.com/'], ['NB Power', 'NB', 'https://www.nbpower.com/'], ['Nova Scotia Power', 'NS', 'https://www.nspower.ca/'], ['Maritime Electric', 'PE', 'https://www.maritimeelectric.com/'], ['Newfoundland Power', 'NL', 'https://newfoundlandpower.com/']],
  gas: [['FortisBC', 'BC', 'https://www.fortisbc.com/'], ['ATCO', 'AB', 'https://gas.atco.com/'], ['SaskEnergy', 'SK', 'https://www.saskenergy.com/'], ['Enbridge Gas', 'ON', 'https://www.enbridgegas.com/'], ['Énergir', 'QC', 'https://energir.com/']],
  water: [['Metro Vancouver', 'BC', 'https://metrovancouver.org/'], ['Calgary', 'AB', 'https://www.calgary.ca/'], ['Toronto', 'ON', 'https://www.toronto.ca/'], ['Montréal', 'QC', 'https://montreal.ca/']],
  telecom: [['Rogers', '', 'https://www.rogers.com/'], ['Bell', '', 'https://www.bell.ca/'], ['Telus', '', 'https://www.telus.com/']],
  banks: [['RBC', '', 'https://www.rbcroyalbank.com/'], ['TD', '', 'https://www.td.com/ca/en/personal-banking'], ['Scotiabank', '', 'https://www.scotiabank.com/ca/en/personal.html'], ['BMO', '', 'https://www.bmo.com/'], ['CIBC', '', 'https://www.cibc.com/'], ['National Bank', '', 'https://www.nbc.ca/'], ['Desjardins', '', 'https://www.desjardins.com/'], ['Interac', '', 'https://www.interac.ca/']],
};
const answers = async (name, url) => {
  const once = async () => {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers });
    await r.body?.cancel();
    if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
    return true;
  };
  return await attempt(name, () => once().catch(async () => { await new Promise(r => setTimeout(r, 5000)); return once(); })) ?? false;
};
const checkSites = async () => {
  const old = Object.values(previous?.sites ?? {}).flat();
  const flat = Object.entries(SITES).flatMap(([group, l]) => l.map(([name, region, url]) => ({ group, name, region, url })));
  const up = await Promise.all(flat.map(s => answers(s.name, s.url)));
  // If half of them fail together, the fault is ours, so accuse nobody.
  const ours = up.filter(x => !x).length > flat.length / 2;
  const out = {};
  flat.forEach(({ group, ...s }, i) => {
    const before = old.find(o => o.name === s.name);
    (out[group] ??= []).push({ ...s, ...(ours && !up[i] ? { state: 'unknown', lastOk: before?.lastOk ?? null, fails: 0 } : siteState(up[i], before)) });
  });
  return out;
};

const NEWS = { cyber: ['cyberattack', 'cyber-attack', 'cybersecurity', 'data-breach', 'ransomware'], power: ['power-outage'], gas: ['gas-leak', 'gas-outage'], water: ['boil-water-advisory', 'water-main-break'], telecom: ['internet-outage'] };
const getNews = async () => {
  const lists = await Promise.all(Object.entries(NEWS).flatMap(([kind, tags]) => tags.map(t =>
    attempt(`news ${t}`, async () => news(await text(`https://globalnews.ca/tag/${t}/feed/`), kind)))));
  if (lists.every(l => !l)) return null;
  const seen = new Set();
  return lists.flatMap(l => l ?? []).sort((a, b) => b.date.localeCompare(a.date)).filter(i => !seen.has(i.link) && seen.add(i.link)).slice(0, 10);
};

const HQ = 'https://pannes.hydroquebec.com/pannes/donnees/v3_0/';
const NSP = 'https://outagemap.nspower.ca/resources/data/external/interval_generation_data/';
const getPower = async () => {
  const [BC, QC, NS] = await Promise.all([
    attempt('power BC', async () => powerBC(await text('https://www.bchydro.com/power-outages/app/outages-map-data.json'))),
    attempt('power QC', async () => powerQC(await text(`${HQ}bismarkers${encodeURIComponent(JSON.parse(await text(HQ + 'bisversion.json')))}.json`))),
    attempt('power NS', async () => powerNS(await text(`${NSP}${encodeURIComponent(JSON.parse(await text(NSP + 'metadata.json')).directory)}/data.json`))),
  ]);
  return { BC, QC, NS };
};
const cccs = lang => attempt(`cccs ${lang}`, async () => alerts(await text(`https://www.cyber.gc.ca/api/cccs/rss/v1/get?feed=alerts_advisories&lang=${lang}`)));

const says = lang => attempt(`cccs news ${lang}`, async () => official(await text(`https://www.cyber.gc.ca/api/cccs/rss/v1/get?feed=news_events_guidance&lang=${lang}`)));

const [clouds, sites, incidents, power, en, fr, sayEn, sayFr] = await Promise.all([
  Promise.all([
    cloud('azure', 'Microsoft Azure', 'https://azure.status.microsoft/', async () => azure(await text('https://azure.status.microsoft/en-us/status/feed/'))),
    cloud('aws', 'Amazon (AWS)', 'https://health.aws.amazon.com/health/status', async () => aws(await (await get('https://health.aws.amazon.com/public/currentevents')).arrayBuffer())),
    cloud('gcp', 'Google Cloud', 'https://status.cloud.google.com/', async () => gcp(await text('https://status.cloud.google.com/incidents.json'))),
  ]), checkSites(), getNews(), getPower(), cccs('en'), cccs('fr'), says('en'), says('fr')]);

await writeFile(fileURLToPath(new URL('../site/data.json', import.meta.url)),
  JSON.stringify({ updated: new Date().toISOString(), clouds, sites, incidents, power, alerts: { en, fr }, official: { en: sayEn, fr: sayFr } }, null, 1));
console.log(`Saved. ${problems.length} source(s) could not be checked.`);
for (const p of problems) console.log(`::warning::${p}`);
