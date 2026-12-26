// Pure functions: raw feed text in, simple objects out. They throw when a feed
// is not what we expect, so a broken source shows "could not check", never "OK".
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = s => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => ENT[n]);
export const plain = s => decode(decode(String(s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const tag = (x, names) => {
  for (const n of names) {
    const m = x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m) return plain(m[1]);
  }
  return '';
};
const iso = s => { const d = new Date(s); return isNaN(d) ? null : d.toISOString(); };

export function feed(xml) {
  if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw new Error('not an RSS or Atom feed');
  return [...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].map(([, , x]) => ({
    title: tag(x, ['title']),
    link: decode(x.match(/<link\s[^>]*href=["']([^"']+)/i)?.[1] ?? '') || tag(x, ['link']),
    text: tag(x, ['description']),
    date: iso(tag(x, ['pubDate', 'published', 'updated', 'dc:date'])),
  }));
}

export function azure(xml) {
  return feed(xml).filter(i => !/\b(resolved|mitigated)\b/i.test(i.title)).map(i => ({ text: i.title, canada: true }));
}

// us-east-1 is counted because many apps used in Canada run there.
const AWS_REGIONS = /^(ca-central-1|ca-west-1|us-east-1|global)$/;
export function aws(bytes) {
  const b = new Uint8Array(bytes);
  const enc = b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : 'utf-8';
  const list = JSON.parse(new TextDecoder(enc).decode(b));
  if (!Array.isArray(list)) throw new Error('unexpected AWS format');
  return list.filter(e => String(e.status) !== '0').map(e => {
    const region = String(e.arn ?? '').split(':')[3] || 'global';
    return { text: plain([e.service_name, e.region_name, e.summary].filter(Boolean).join(' – ')), canada: AWS_REGIONS.test(region), major: String(e.status) !== '1', date: e.date > 0 ? new Date(e.date * 1000).toISOString() : null };
  });
}

export function gcp(text) {
  const list = JSON.parse(text);
  if (!Array.isArray(list)) throw new Error('unexpected Google Cloud format');
  return list.filter(i => !i.end).map(i => {
    const where = (i.currently_affected_locations ?? []).map(l => l.id);
    return { text: plain(i.external_desc).slice(0, 200), raw: i.external_desc, date: iso(i.begin), major: i.status_impact === 'SERVICE_OUTAGE' || i.severity === 'high', canada: !where.length || where.some(id => /^(northamerica-northeast[12]|global)$/.test(id)) };
  });
}

// Products ordinary people have at home. Everything else is labelled "for IT teams".
const HOME = /\b(microsoft|windows|apple|ios|iphone|android|google|chrome|mozilla|firefox|adobe|samsung|whatsapp|zoom|teamviewer)\b/i;
const NOT_HOME = /\b(cloud|server|sharepoint|exchange|azure|sql)\b/i;
// CCCS numbers its serious alerts AL26-001; routine advisories are AV26-001.
const MAJOR = /\bAL\d\d-\d+/;
export function alerts(xml) {
  const items = feed(xml).filter(i => i.title && /^https:\/\/(www\.)?cyber\.gc\.ca\//.test(i.link));
  if (!items.length) throw new Error('no alerts in feed');
  return items.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).filter((i, n) => n < 8 || Date.now() - Date.parse(i.date) < (MAJOR.test(i.title) ? 30 : 14) * 864e5)
    .sort((a, b) => MAJOR.test(b.title) - MAJOR.test(a.title)).slice(0, 60)
    .map(({ title, link, date }) => ({ title, link, date })).map(i => ({ ...i, home: HOME.test(i.title) && !NOT_HOME.test(i.title), major: MAJOR.test(i.title) }));
}

// News headlines about Canadian critical services. A headline is a report, not a
// confirmed status, so the site always shows it with its source and date.
const SECTOR = /\b(hydro|power|electric\w*|grid|gas|pipelines?|energy|water|wastewater|hospitals?|health|blood services|government|federal|province|provincial|city|municipal\w*|ministry|police|banks?|interac|rogers|bell|telus|telecom\w*|airports?|rail|critical infrastructure|SIN)\b/i;
const HACK = /\b(breach\w*|hack(ed|s)?|cyber-? ?attacks?|cyber-? ?security (breach|incident)|ransomware|accessed|stolen|compromised)\b/i;
const OUT = /\b(outages?|without (power|gas|water|internet|service)|no (water|power|gas|heat)|out of service|boil[- ]water|water advisory|gas leak|main break|disrupt\w*|rupture)\b/i;
const TALK = /\?|\b(how|why|what|lawsuits?|class action|experts?|opinion|analysis|timeline|poll|lifted|has ended|ended|restored|flowing again|now fixed|so far in|blames?|blaming|accuses|surprised|cash|warnings?|still possible|ambivalent)\b/i;
export function news(xml, kind, now = Date.now()) {
  const days = kind === 'cyber' ? 14 : 5;
  return feed(xml).filter(i => i.date && now - Date.parse(i.date) < days * 864e5 && /^https:\/\/globalnews\.ca\//.test(i.link)
    && !TALK.test(i.title) && (kind === 'cyber' ? HACK.test(i.title) && SECTOR.test(`${i.title} ${i.text}`) : OUT.test(i.title)))
    .map(({ title, link, date }) => ({ title, link, date, kind }));
}

// CCCS statements, plus its public guide to digital disruptions, which stays pinned.
export function official(xml, now = Date.now()) {
  const all = feed(xml);
  if (!all.length) throw new Error('no CCCS news in feed');
  return all.filter(i => i.title && i.date && /^https:\/\/(www\.)?cyber\.gc\.ca\/(en|fr)\//.test(i.link) && now - Date.parse(i.date) < 45 * 864e5
    && !/\bG7\b/.test(i.title) && /\/(news-events|nouvelles-evenements)\/|itsap10009/.test(i.link))
    .map(({ title, link, date }) => ({ title, link, date, pin: link.includes('itsap10009') }))
    .sort((a, b) => b.pin - a.pin || b.date.localeCompare(a.date)).slice(0, 4);
}

// A website is "down" only if we could normally reach it: at least 90% of 12 or more earlier checks
// answered, one of them within the last day. It must then fail three checks in a row over 9 minutes.
// Some sites refuse most of the machines that run our checks; those stay "not checked".
// `past` is the record before the current failures: 1 for answered, 0 for not.
export function siteState(answered, before, now = Date.now()) {
  const past = before?.past ?? '', failed = before?.fails ?? 0, lastOk = before?.lastOk ?? null;
  // A long outage counts as four failures, so a normally reliable site keeps its good record.
  if (answered) return { state: 'ok', lastOk: new Date(now).toISOString(), fails: 0, past: (past + '0'.repeat(Math.min(failed, 4)) + '1').slice(-60) };
  const fails = failed + 1, since = (failed && before.since) || new Date(now).toISOString();
  const reliable = past.length >= 12 && past.split('1').length - 1 >= past.length * 0.9;
  const down = reliable && now - Date.parse(lastOk) < 864e5 && fails >= 3 && now - Date.parse(since) >= 9 * 6e4;
  return { state: down ? 'down' : 'unknown', lastOk, fails, since, past };
}

// Customers without power, from the files behind each utility's public outage map.
const count = n => { if (!Number.isInteger(n) || n < 0) throw new Error('unexpected outage format'); return n; };
export const powerBC = t => count(JSON.parse(t).reduce((s, o) => s + o.numCustomersOut, 0));
export const powerQC = t => count(JSON.parse(t).pannes.reduce((s, o) => s + o[0], 0));
export const powerON = t => count(JSON.parse(t).summaryFileData.totals[0].total_cust_a.val);
export const powerNS = t => count(JSON.parse(t).summaryFileData.total_cust_a.val);

// Federal news releases about cyber, from every department on Canada.ca.
const CYBER = /\bcyber|digital (disruption|resilience)|data breach|\bransomware|\bhack(ed|ers?|ing)\b|perturbations? numérique|rançongiciel|atteinte à la (vie privée|protection des données)|\bpirat(es?|age) informatique/i;
const NOISE = /hackathon|opening remarks|allocution|\bto announce\b|\bannoncera\b|awards?\b|media advisory|avis aux médias/i;
export function federal(xml, now = Date.now()) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => m[1]);
  if (!entries.length) throw new Error('no federal news in feed');
  return entries.map(x => ({ title: tag(x, ['title']), by: tag(x, ['name']), date: iso(tag(x, ['updated'])), link: decode(x.match(/<link\s[^>]*href="([^"]+)/)?.[1] ?? '') }))
    .filter(i => i.date && now - Date.parse(i.date) < 45 * 864e5 && /^https:\/\/www\.canada\.ca\//.test(i.link) && CYBER.test(i.title) && !NOISE.test(i.title));
}

// Alert Ready (the system behind phone and TV alerts): active, real, non-weather alerts.
export function publicAlerts(xml, lang, now = Date.now()) {
  if (!/<feed[\s>]/.test(xml)) throw new Error('not the public alert feed');
  const seen = new Set();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => m[1]).flatMap(x => {
    const has = t => x.includes(`term="${t}"`), sum = tag(x, ['summary']);
    const ends = Date.parse(sum.match(/Expires: (\S+)/)?.[1] ?? ''), area = (sum.match(/Area: (.*)$/)?.[1] ?? '').slice(0, 160);
    if (!has(`language=${lang}-CA`) || !has('status=Actual') || has('msgType=Cancel') || has('urgency=Past') || has('category=Met')
      || /environment canada|environnement canada/i.test(tag(x, ['name'])) || !(ends > now)) return [];
    const a = { title: tag(x, ['title']), by: tag(x, ['name']), date: iso(tag(x, ['updated'])), area, severe: has('severity=Severe') || has('severity=Extreme') };
    const key = a.title + area;
    return seen.has(key) ? [] : (seen.add(key), [a]);
  });
}

// CISA's list of software flaws that attackers are using right now.
export function exploited(text, now = Date.now()) {
  const j = JSON.parse(text);
  if (!j.vulnerabilities?.length) throw new Error('unexpected CISA format');
  const v = j.vulnerabilities.filter(x => /^CVE-\d{4}-\d+$/.test(x.cveID)).sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
  return { week: v.filter(x => now - Date.parse(x.dateAdded) < 7 * 864e5).length, total: v.length,
    items: v.filter((x, n) => n < 10 || now - Date.parse(x.dateAdded) < 14 * 864e5).slice(0, 100).map(x => ({ cve: x.cveID, product: `${x.vendorProject} ${x.product}`, what: x.vulnerabilityName, added: x.dateAdded, ransomware: x.knownRansomwareCampaignUse === 'Known' })) };
}

// Which provinces a headline names, so it can be shown on the map.
const WHERE = { BC: /\bB\.?C\.?\b|British Columbia|Vancouver|Victoria|Surrey|Kelowna/, AB: /Alberta|Calgary|Edmonton/, SK: /Saskatchewan|Sask\.|Regina|Saskatoon/, MB: /Manitoba|Winnipeg/, ON: /Ontario|Ont\.|Toronto|Ottawa(?!’s|'s)|Hamilton|Sudbury/, QC: /Quebec|Québec|Montr[eé]al/, NB: /New Brunswick|N\.B\.|Moncton|Saint John\b|Fredericton/, NS: /Nova Scotia|N\.S\.|Halifax/, PE: /Prince Edward Island|P\.E\.I\.|Charlottetown/, NL: /Newfoundland|Labrador|N\.L\.|St\. John[’']s/, YT: /Yukon|Whitehorse/, NT: /Northwest Territories|N\.W\.T\.|Yellowknife/, NU: /Nunavut|Iqaluit/ };
export const provincesIn = t => Object.keys(WHERE).filter(k => WHERE[k].test(t));

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const rss = (title, link, items) => `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(title)}</title><link>${esc(link)}</link><description>${esc(title)}</description>\n${items.map(i =>
  `<item><title>${esc(`[${i.by}] ${i.title}`)}</title><link>${esc(i.link)}</link><guid isPermaLink="false">${esc(`${i.link}#${i.date}`)}</guid><pubDate>${new Date(i.date).toUTCString()}</pubDate></item>`).join('\n')}\n</channel></rss>\n`;

// How much of a provider's network answers, compared with its usual level over three days.
// Input: one IODA reply per network the provider runs. Each is judged alone, so a healthy network
// cannot hide a dead one. Replayed over eight weeks in late 2026, no provider fell below 86% of
// normal; Rogers' main network fell to about 2% in its July 2022 outage.
export function network(replies, now = Date.now()) {
  const parts = replies.map(t => {
    const x = JSON.parse(t).data?.[0]?.find(d => d.datasource === 'ping-slash24');
    const pts = (x?.values ?? []).map((v, i) => [(x.from + i * x.step) * 1000, v]).filter(p => Number.isFinite(p[1]));
    if (pts.length < 50 || now - pts.at(-1)[0] > 90 * 6e4) throw new Error('network data is missing or too old');
    const usual = pts.map(p => p[1]).sort((a, b) => a - b)[pts.length >> 1];
    if (!usual) throw new Error('no usual level');
    // Two readings in a row must be low, so one bad reading accuses nobody.
    return { usual, share: Math.max(pts.at(-1)[1], pts.at(-2)[1]) / usual };
  });
  const all = parts.reduce((s, p) => s + p.usual, 0);
  // Down: a network carrying a third or more of the provider is mostly silent.
  if (parts.some(p => p.share < 0.4 && p.usual > all / 3)) return 'down';
  return parts.some(p => p.share < 0.4) || parts.reduce((s, p) => s + p.share * p.usual, 0) / all < 0.8 ? 'problem' : 'up';
}
