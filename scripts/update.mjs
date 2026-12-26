import { writeFile } from 'node:fs/promises';
import { SITES, SECTORS, CANADIAN_TECH, CITIES, TECH } from './places.mjs';
import * as P from './parse.mjs';
import * as T from './tech.mjs';

const headers = { 'user-agent': 'Mozilla/5.0 (compatible; StatusPage/1.0)' };
const pause = ms => new Promise(r => setTimeout(r, ms));
const get = async url => {
  const ask = () => fetch(url, { signal: AbortSignal.timeout(25000), headers });
  // One retry, for connection trouble only.
  const r = await ask().catch(async () => { await pause(3000); return ask(); });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
};
const text = async url => (await get(url)).text();
const warn = (what, e) => console.log(`::warning::${what}: ${e.cause?.code ?? e.message}`);

// Every source is recorded with its result, and the page publishes that list.
const sources = [];
const source = async (name, url, type, fn, minor) => {
  const row = { name, url, type, ok: true, minor };
  sources.push(row);
  try { return await fn(); } catch (e) { row.ok = false; warn(name, e); return null; }
};

// The last published copy tells us which websites were answering before.
let previous = null;
if (process.env.PREVIOUS_URL) try { previous = await (await get(process.env.PREVIOUS_URL)).json(); } catch (e) { warn('previous copy', e); }

// Technology providers with a public status feed.
const readTech = {
  azure: async () => T.azure(await text('https://azure.status.microsoft/en-us/status/feed/')),
  aws: async () => T.aws(await (await get('https://health.aws.amazon.com/public/currentevents')).arrayBuffer()),
  gcp: async url => T.gcp(await text(`${url}incidents.json`)),
  m365: async url => T.m365(...await Promise.all(['m365Consumer', 'mac'].map(x => text(`${url}api/posts/${x}`)))),
  statuspage: async url => T.statuspage(...await Promise.all([text(`${url}api/v2/summary.json`), text(`${url}api/v2/incidents.json`).catch(() => '')])),
  slack: async url => T.slack(await text(`${url}api/v2.0.0/current`)),
  salesforce: async () => T.salesforce(await text('https://api.status.salesforce.com/v1/incidents/active')),
  paypal: async url => T.paypal(await text(`${url}api/v1/components`)),
};
const getTech = () => Promise.all(TECH.map(async ({ name, url, group, kind, ca, core }) => {
  const found = await source(name, url, 'tech', () => readTech[kind](url), !core);
  return { name, url, group, ca, core, state: T.stateOf(found), ...(found ?? { open: [], recent: [], elsewhere: 0 }) };
}));

// Any reply below 500 counts as answering. Two tries, five seconds apart.
const answers = async (name, url) => {
  const once = async () => {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers });
    const title = (await r.text()).match(/<title[^>]*>([^<]{0,90})/i)?.[1] ?? '';
    if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
    console.log(`site | ${name} | ${r.status} | ${new URL(r.url).host} | ${title.replace(/\s+/g, ' ').trim()}`);
    return { guard: P.guarded(r.status, title) };
  };
  try { return await once().catch(async () => { await pause(5000); return once(); }); } catch (e) { warn(name, e); return false; }
};
const checkSites = async () => {
  const ids = Object.keys(SITES), old = Object.values(previous?.sites ?? {}).flat();
  // Twenty at a time: opening them all together makes connections fail on our side.
  const up = [], queue = ids.map((id, i) => [id, i]);
  await Promise.all(Array.from({ length: 20 }, async () => { for (let q; (q = queue.shift());) up[q[1]] = await answers(...SITES[q[0]]); }));
  // If half of them fail together, the fault is ours, so accuse nobody.
  const ours = up.filter(x => !x).length > ids.length / 2;
  return Object.fromEntries(ids.map((id, i) => {
    const [name, url] = SITES[id], before = old.find(o => o.name === name);
    return [id, { name, url, ...(ours && !up[i] ? { state: 'unknown', lastOk: before?.lastOk ?? null, fails: 0 } : P.siteState(!!up[i], before)), ...(up[i]?.guard ? { guard: true } : {}) }];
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

const CCCS = { en: 'Canadian Centre for Cyber Security', fr: 'Centre canadien pour la cybersécurité' };
const both = async (name, url, type, fn) => { const [en, fr] = await Promise.all(['en', 'fr'].map(l => source(`${name} (${l.toUpperCase()})`, url, type, () => fn(l)))); return { en, fr }; };
const naad = text('https://rss.naad-adna.pelmorex.com/'); naad.catch(() => {});

const [tech, incidents, power, alerts, centre, federal, emergency, exploited] = await Promise.all([
  getTech(), getNews(), getPower(),
  both('Cyber Centre alerts', 'https://www.cyber.gc.ca/en/alerts-advisories', 'official', async l => P.alerts(await text(`https://www.cyber.gc.ca/api/cccs/rss/v1/get?feed=alerts_advisories&lang=${l}`))),
  both('Cyber Centre news', 'https://www.cyber.gc.ca/en/rss-feeds', 'official', async l => P.official(await text(`https://www.cyber.gc.ca/api/cccs/rss/v1/get?feed=news_events_guidance&lang=${l}`))),
  both('Government of Canada news', 'https://www.canada.ca/en/news.html', 'official', async l => P.federal(await text(`https://api.io.canada.ca/io-server/gc/news/${l}/v2?sort=publishedDate&orderBy=desc&pick=1000&format=atom`))),
  both('Alert Ready public alerts', 'https://www.alertready.ca/', 'official', async l => P.publicAlerts(await naad, l)),
  source('CISA exploited flaws', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', 'official', async () => P.exploited(await text('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'))),
]);

const sites = await checkSites();

// One list of federal messages: the pinned public guide first, then newest first.
const official = Object.fromEntries(['en', 'fr'].map(l => [l, !centre[l] && !federal[l] ? null
  : [...(centre[l] ?? []).map(i => ({ ...i, by: CCCS[l] })), ...(federal[l] ?? [])].sort((a, b) => !!b.pin - !!a.pin || b.date.localeCompare(a.date)).slice(0, 12)]));

const out = f => new URL(`../site/${f}`, import.meta.url), updated = new Date().toISOString();
const cities = CITIES.map(([en, fr, prov, , , power, gas, water]) => ({ en, fr, prov, power, gas, water }));
await writeFile(out('data.json'), JSON.stringify({ updated, sources: sources.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name)), tech, sites, sectors: SECTORS, canadianTech: CANADIAN_TECH, cities, incidents, power, alerts, official, emergency, exploited }, null, 1));
for (const l of ['en', 'fr']) {
  const items = [...(official[l] ?? []), ...(alerts[l] ?? []).map(i => ({ ...i, by: CCCS[l] })), ...(incidents ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  await writeFile(out(`feed-${l}.xml`), P.rss(l === 'en' ? 'Boreal Sentinel' : 'Sentinelle boréale', process.env.SITE_URL ?? 'https://borealnorth.github.io/boreal-sentinel/', items));
}
const techItems = tech.flatMap(p => [...p.open, ...p.recent].filter(i => i.date).map(i => ({ ...i, by: p.name, link: p.url })));
await writeFile(out('feed-tech.xml'), P.rss('Boreal Sentinel – Technology', process.env.SITE_URL ?? 'https://borealnorth.github.io/boreal-sentinel/', techItems.sort((a, b) => b.date.localeCompare(a.date))));
console.log(`Saved. ${sources.filter(s => s.ok).length} of ${sources.length} sources worked; ${Object.values(sites).filter(s => s.state === 'ok').length} of ${Object.keys(sites).length} websites answered.`);
