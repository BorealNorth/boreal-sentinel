import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { SITES, SECTORS, CANADIAN_TECH, ABROAD, CITIES, TECH, NETWORKS } from './places.mjs';
import * as P from './parse.mjs';
import * as T from './tech.mjs';
import { AI, MSRC, microsoft, notices } from './ai.mjs';

const headers = { 'user-agent': 'Mozilla/5.0 (compatible; StatusPage/1.0)' };
const pause = ms => new Promise(r => setTimeout(r, ms));
const get = async url => {
  const ask = () => fetch(url, { signal: AbortSignal.timeout(25000), headers });
  // One retry, for connection trouble only.
  const r = await ask().catch(async () => { await pause(3000); return ask(); });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
};
// Never read more than we need, so an odd or hostile reply cannot fill the memory.
const read = async (r, max, cut) => {
  const parts = []; let size = 0;
  for await (const p of r.body ?? []) { parts.push(p); if ((size += p.length) > max) { if (cut) break; throw new Error('reply too large'); } }
  return Buffer.concat(parts);
};
const text = async url => new TextDecoder().decode(await read(await get(url), 3e7));
const warn = (what, e) => console.log(`::warning::${what}: ${e.cause?.code ?? e.message}`);

// Which sources worked. Only used for this run's log and the "some checks failed" notice.
const sources = [];
const source = async (name, url, type, fn, minor) => {
  const row = { name, url, type, ok: true, minor };
  sources.push(row);
  try { return await fn(); } catch (e) { row.ok = false; warn(name, e); return null; }
};

// Private memory between runs: when each website last answered. It is never published.
const MEMORY = new URL('../.state/sites.json', import.meta.url);
let previous = {};
try { previous = JSON.parse(await readFile(MEMORY, 'utf8')); } catch { /* first run */ }

// Technology providers with a public status feed.
const readTech = {
  azure: async () => T.azure(await text('https://azure.status.microsoft/en-us/status/feed/')),
  aws: async () => T.aws(await read(await get('https://health.aws.amazon.com/public/currentevents'), 3e7)),
  gcp: async url => T.gcp(await text(`${url}incidents.json`)),
  m365: async url => T.m365(...await Promise.all(['m365Consumer', 'mac'].map(x => text(`${url}api/posts/${x}`)))),
  statuspage: async url => T.statuspage(...await Promise.all([text(`${url}api/v2/summary.json`), text(`${url}api/v2/incidents.json`).catch(() => '')])),
  slack: async url => T.slack(await text(`${url}api/v2.0.0/current`)),
  salesforce: async () => T.salesforce(await text('https://api.status.salesforce.com/v1/incidents/active')),
  paypal: async url => T.paypal(await text(`${url}api/v1/components`)),
};
const getTech = () => Promise.all(TECH.map(async ({ name, url, group, kind, ca, core, from, dc }) => {
  const found = await source(name, url, 'tech', () => readTech[kind](url), !core);
  return { name, url, group, core, dc, from: from ?? (ca ? 'CA' : 'US'), state: T.stateOf(found), ...(found ?? { open: [], recent: [] }) };
}));

// Any reply below 500 counts as answering. Two tries, five seconds apart.
const answers = async (name, url) => {
  const once = async () => {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers });
    const title = (await read(r, 2e5, true)).toString().match(/<title[^>]*>([^<]{0,90})/i)?.[1] ?? '';
    if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
    if (process.env.CHECK) console.log(`site | ${name} | ${r.status} | ${new URL(r.url).host} | ${title.replace(/\s+/g, ' ').trim()}`);
    return true;
  };
  try { return await once().catch(async () => { await pause(5000); return once(); }); } catch (e) { warn(name, e); return false; }
};
const checkSites = async () => {
  const ids = Object.keys(SITES);
  // Twenty at a time: opening them all together makes connections fail on our side.
  const up = [], queue = ids.map((id, i) => [id, i]);
  await Promise.all(Array.from({ length: 20 }, async () => { for (let q; (q = queue.shift());) up[q[1]] = await answers(...SITES[q[0]]); }));
  // If half of them fail together, the fault is ours, so accuse nobody.
  const ours = up.filter(x => !x).length > ids.length / 2;
  return Object.fromEntries(ids.map((id, i) => {
    const before = previous[id];
    return [id, ours && !up[i] ? { ...before, state: 'unknown', fails: 0 } : P.siteState(up[i], before)];
  }));
};

const TAGS = { cyber: ['cyberattack', 'cyber-attack', 'cybersecurity', 'data-breach', 'ransomware'], power: ['power-outage'], gas: ['gas-leak', 'gas-outage'], water: ['boil-water-advisory', 'water-main-break'], telecom: ['internet-outage'] };
const getNews = () => source('Global News', 'https://globalnews.ca/tag/cyberattack/', 'news', async () => {
  const lists = await Promise.all(Object.entries(TAGS).flatMap(([kind, tags]) => tags.map(async t => {
    try { return P.news(await text(`https://globalnews.ca/tag/${t}/feed/`), kind); } catch (e) { warn(`news ${t}`, e); return null; }
  })));
  if (lists.some(l => !l)) { if (lists.every(l => !l)) throw new Error('no feed answered'); }
  const seen = new Set();
  return lists.flatMap(l => l ?? []).sort((a, b) => b.date.localeCompare(a.date)).filter(i => !seen.has(i.link) && seen.add(i.link))
    .slice(0, 12).map(i => ({ ...i, by: 'Global News', where: P.provincesIn(i.title) }));
});

const H1 = 'https://kubra.io/stormcenter/api/v1/stormcenters/b8d8094c-3809-49e5-bf8b-1ddd27f6e12d/views/5c2283d7-eff9-4f7e-966b-3afd90d8a6b9/currentState?preview=false';
const HQ = 'https://pannes.hydroquebec.com/pannes/donnees/v3_0/';
const NSP = 'https://outagemap.nspower.ca/resources/data/external/interval_generation_data/';
const getPower = async () => {
  const [BC, ON, QC, NS] = await Promise.all([
    source('BC Hydro outages', 'https://www.bchydro.com/outages', 'provider', async () => P.powerBC(await text('https://www.bchydro.com/power-outages/app/outages-map-data.json'))),
    source('Hydro One outages', 'https://stormcentre.hydroone.com/', 'provider', async () => {
      const path = JSON.parse(await text(H1)).data.interval_generation_data;
      if (!/^data\/[\w-]+$/.test(path)) throw new Error('unexpected outage format');
      return P.powerON(await text(`https://kubra.io/${path}/public/summary-1/data.json`));
    }),
    source('Hydro-Québec outages', 'https://pannes.hydroquebec.com/', 'provider', async () => P.powerQC(await text(`${HQ}bismarkers${encodeURIComponent(JSON.parse(await text(HQ + 'bisversion.json')))}.json`))),
    source('Nova Scotia Power outages', 'https://outagemap.nspower.ca/', 'provider', async () => P.powerNS(await text(`${NSP}${encodeURIComponent(JSON.parse(await text(NSP + 'metadata.json')).directory)}/data.json`))),
  ]);
  return { BC, ON, QC, NS };
};

// Georgia Tech's IODA project measures how much of each network answers.
const getNetworks = async () => {
  const until = Math.floor(Date.now() / 1000), from = until - 3 * 86400;
  const found = Object.fromEntries(await Promise.all(Object.entries(NETWORKS).map(async ([id, list]) => [id, await source(`${SITES[id][0]} network`, 'https://ioda.inetintel.cc.gatech.edu/', 'network', async () =>
    P.network(await Promise.all(list.map(n => text(`https://api.ioda.inetintel.cc.gatech.edu/v2/signals/raw/asn/${n}?from=${from}&until=${until}&datasource=ping-slash24`)))), true)])));
  // If most of them drop together, the measuring is more likely at fault, so accuse nobody.
  const ours = Object.values(found).filter(s => s === 'down' || s === 'problem').length > Object.keys(found).length / 2;
  return Object.fromEntries(Object.entries(found).map(([id, s]) => [id, !s || ours ? 'unknown' : s]));
};

// Security announcements by AI companies. Null when none of them could be read.
const getAi = async () => {
  const l = await Promise.all([...AI.map(a => source(`${a.by} security posts`, a.url, 'ai', async () => notices(a, await text(a.url)), true)), source('Microsoft AI flaws', MSRC, 'ai', async () => microsoft(await text(MSRC)), true)]);
  return l.every(x => !x) ? null : l.flatMap(x => x ?? []).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20);
};

const CCCS = { en: 'Canadian Centre for Cyber Security', fr: 'Centre canadien pour la cybersécurité' };
const both = async (name, url, type, fn) => { const [en, fr] = await Promise.all(['en', 'fr'].map(l => source(`${name} (${l.toUpperCase()})`, url, type, () => fn(l)))); return { en, fr }; };
const naad = text('https://rss.naad-adna.pelmorex.com/'); naad.catch(() => {});

const [tech, incidents, power, alerts, centre, federal, emergency, exploited, networks, ai] = await Promise.all([
  getTech(), getNews(), getPower(),
  both('Cyber Centre alerts', 'https://www.cyber.gc.ca/en/alerts-advisories', 'official', async l => P.alerts(await text(`https://www.cyber.gc.ca/api/cccs/rss/v1/get?feed=alerts_advisories&lang=${l}`))),
  both('Cyber Centre news', 'https://www.cyber.gc.ca/en/rss-feeds', 'official', async l => P.official(await text(`https://www.cyber.gc.ca/api/cccs/rss/v1/get?feed=news_events_guidance&lang=${l}`))),
  both('Government of Canada news', 'https://www.canada.ca/en/news.html', 'official', async l => P.federal(await text(`https://api.io.canada.ca/io-server/gc/news/${l}/v2?sort=publishedDate&orderBy=desc&pick=1000&format=atom`))),
  both('Alert Ready public alerts', 'https://www.alertready.ca/', 'official', async l => P.publicAlerts(await naad, l)),
  source('CISA exploited flaws', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', 'official', async () => P.exploited(await text('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'))),
  getNetworks(), getAi(),
]);

const sites = await checkSites();

// One list of federal messages: the pinned public guide first, then newest first.
const official = Object.fromEntries(['en', 'fr'].map(l => [l, !centre[l] && !federal[l] ? null
  : [...(centre[l] ?? []).map(i => ({ ...i, by: CCCS[l] })), ...(federal[l] ?? [])].sort((a, b) => !!b.pin - !!a.pin || b.date.localeCompare(a.date)).slice(0, 12)]));

const out = f => new URL(`../site/${f}`, import.meta.url), updated = new Date().toISOString();
const cities = CITIES.map(([en, fr, prov, , , power, gas, water]) => ({ en, fr, prov, power, gas, water }));

// One flat list for the status board. A few services can raise the headline by themselves.
const KEY = ['energy', 'finance', 'government', 'ict'], groupOf = id => Object.keys(SECTORS).find(g => SECTORS[g].includes(id)) ?? (CANADIAN_TECH.includes(id) ? 'canada' : 'city');
const services = {};
for (const x of tech) {
  const lead = x.core && (x.open.find(i => i.major) ?? x.open.find(i => i.serious));
  services[x.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')] = { name: x.name, url: x.url, group: x.group, from: x.from, dc: x.dc,
    state: x.down ? 'down' : { ok: 'up', warn: 'up', issue: 'problem', unknown: 'unknown' }[x.state], notes: x.open.slice(0, 3).map(i => i.title), fixed: x.recent.length || undefined, lead: lead ? { bad: lead.major, text: lead.title } : undefined };
}
for (const [id, [name, url]] of Object.entries(SITES)) {
  const { state } = sites[id], group = groupOf(id);
  services[id] = { name, url, group, from: ABROAD[id] ?? 'CA', state: state === 'ok' ? 'up' : state, lead: state === 'down' ? { bad: KEY.includes(group) } : undefined };
  // The network matters more than the website: a provider can be out while its website still opens.
  const net = networks[id], s = services[id];
  if (net) { s.net = net; s.web = s.state; if (net === 'down' || (net === 'problem' && s.state !== 'down')) { s.state = net; s.lead = { bad: net === 'down', net }; } else if (net === 'up' && s.state === 'unknown') s.state = 'up'; }
}
await mkdir(new URL('.', MEMORY), { recursive: true });
await writeFile(MEMORY, JSON.stringify(sites));
const page = (await readFile(out('index.html'), 'utf8')).match(/app\.js\?v=(\w+)/)?.[1];
await writeFile(out('data.json'), JSON.stringify({ updated, page, partial: sources.some(s => !s.ok && !s.minor), services, cities, incidents, power, alerts, official, emergency, exploited, ai }));
for (const l of ['en', 'fr']) {
  const items = [...(official[l] ?? []), ...(alerts[l] ?? []).map(i => ({ ...i, by: CCCS[l] })), ...(incidents ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  await writeFile(out(`feed-${l}.xml`), P.rss(l === 'en' ? 'Boreal Sentinel' : 'Sentinelle boréale', process.env.SITE_URL ?? 'https://borealsentinel.ca/', items));
}
const techItems = tech.flatMap(p => [...p.open, ...p.recent].filter(i => i.date).map(i => ({ ...i, by: p.name, link: p.url }))).concat(ai ?? []);
await writeFile(out('feed-tech.xml'), P.rss('Boreal Sentinel – Technology', process.env.SITE_URL ?? 'https://borealsentinel.ca/', techItems.sort((a, b) => b.date.localeCompare(a.date))));
console.log(`Saved. ${sources.filter(s => s.ok).length} of ${sources.length} sources worked; ${Object.values(sites).filter(s => s.state === 'ok').length} of ${Object.keys(sites).length} websites answered.`);
