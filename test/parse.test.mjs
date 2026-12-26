import test from 'node:test';
import assert from 'node:assert/strict';
import { feed, azure, aws, gcp, alerts, news, official, siteState, powerBC, powerQC, powerNS } from '../scripts/parse.mjs';
const rss = items => `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title>${items}</channel></rss>`;
const item = (t, l = 'https://www.cyber.gc.ca/en/a', d = 'Tue, 01 Dec 2026 12:00:00 GMT') => `<item><title>${t}</title><link>${l}</link><pubDate>${d}</pubDate></item>`;

test('empty Azure feed means no incidents; an HTML page is an error', () => {
  assert.deepEqual(azure(rss('')), []);
  assert.throws(() => azure('<html>blocked</html>'));
  assert.equal(azure(rss(item('Outage') + item('Resolved: old'))).length, 1);
});
test('AWS UTF-16 is decoded, resolved dropped, far regions not counted for Canada', () => {
  const j = JSON.stringify([
    { arn: 'arn:aws:health:ca-central-1::event/x', status: '2', service_name: 'EC2', summary: 'Errors' },
    { arn: 'arn:aws:health:me-south-1::event/x', status: '3', service_name: 'S3', summary: 'Errors' },
    { arn: 'arn:aws:health:ca-central-1::event/y', status: '0', summary: 'done' }]);
  const le = Buffer.from('\ufeff' + j, 'utf16le');
  for (const b of [le, Buffer.from(le).swap16(), Buffer.from(j)])
    assert.deepEqual(aws(b).map(e => e.canada), [true, false]);
  assert.throws(() => aws(Buffer.from('{}')));
});
test('Google Cloud keeps only open incidents and flags Canadian regions', () => {
  const r = gcp(JSON.stringify([{ external_desc: 'a', end: '2026-01-01' }, { external_desc: 'b', currently_affected_locations: [{ id: 'northamerica-northeast2' }] }, { external_desc: 'c', currently_affected_locations: [{ id: 'asia-east1' }] }]));
  assert.deepEqual(r.map(i => i.canada), [true, false]);
});
test('alerts: newest first, tagged, unsafe links dropped, empty is an error', () => {
  const r = alerts(rss(item('VMware advisory') + item('Google Chrome &amp; more', undefined, 'Wed, 02 Dec 2026 12:00:00 GMT') + item('bad', 'javascript:alert(1)')));
  assert.deepEqual(r.map(i => [i.title, i.home]), [['Google Chrome & more', true], ['VMware advisory', false]]);
  assert.throws(() => alerts(rss('')));
});
test('Atom entries parse', () => {
  const [e] = feed('<feed xmlns="a"><entry><title type="html"><![CDATA[Hi <b>there</b>]]></title><link href="https://x.ca/?a=1&amp;b=2"/><updated>2026-12-01T00:00:00Z</updated></entry></feed>');
  assert.deepEqual(e, { text: '', title: 'Hi there', link: 'https://x.ca/?a=1&b=2', date: '2026-12-01T00:00:00.000Z' });
});
test('news keeps incidents at critical services, drops talk, resolved, old and off-topic', () => {
  const now = Date.parse('2026-12-26T00:00:00Z'), g = (t, d = 'Tue, 22 Dec 2026 12:00:00 GMT') => item(t, 'https://globalnews.ca/news/1/', d);
  const keep = (k, ...t) => news(rss(t.map(x => g(x)).join('')), k, now).map(i => i.title);
  assert.deepEqual(keep('cyber', 'Canadian Blood Services hit by cybersecurity breach', 'SIN, health-care numbers breached in cyberattack on Alberta government', 'HelloFresh says some customer information accessed in AI cyberattack', 'Will your bank be protected during a hack?').length, 2);
  assert.deepEqual(keep('water', 'Sudbury placed under boil water advisory', 'Boil water advisory for Ville-Marie has ended').length, 1);
  assert.equal(news(rss(g('Hydro hacked', 'Tue, 01 Sep 2026 12:00:00 GMT')), 'cyber', now).length, 0);
});
test('news finds the sector in the description and skips side stories', () => {
  const x = (t, d) => `<item><title>${t}</title><link>https://globalnews.ca/news/2/</link><description>${d}</description><pubDate>${new Date().toUTCString()}</pubDate></item>`;
  assert.equal(news(rss(x('Nova Scotia says alleged ransomware group behind cyberattack has made contact', 'The Nova Scotia government confirmed it.')), 'cyber').length, 1);
  assert.equal(news(rss(x('Some bank branches running out of cash after Ottawa’s cyberattack warning', '')), 'cyber').length, 0);
});
test('official statements: guide pinned first, G7 and old items dropped', () => {
  const now = Date.parse('2026-12-26'), e = (t, l, d) => `<entry><title><![CDATA[${t}]]></title><link rel="alternate" href="https://cyber.gc.ca/en/${l}"/><updated>${d}</updated></entry>`;
  const r = official('<feed xmlns="a">' + e('Update', 'news-events/u', '2026-12-20') + e('Guide', 'guidance/preparing-digital-disruption-itsap10009', '2026-12-15') + e('G7 x', 'news-events/g', '2026-12-20') + e('Old', 'news-events/o', '2026-01-01') + '</feed>', now);
  assert.deepEqual(r.map(i => i.title), ['Guide', 'Update']);
});
test('a website is only "down" after working recently and failing twice', () => {
  const now = Date.now(), ok = siteState(true, null, now);
  assert.equal(ok.state, 'ok');
  const one = siteState(false, ok, now + 18e5), two = siteState(false, one, now + 36e5);
  assert.deepEqual([one.state, two.state], ['unknown', 'down']);
  assert.equal(siteState(false, { lastOk: null, fails: 9 }, now).state, 'unknown');
  assert.equal(siteState(true, two, now).fails, 0);
});
test('serious CCCS alerts come first', () => {
  const r = alerts(rss(item('X security advisory (AV26-2)') + item('AL26-009 - Active attack', undefined, new Date(Date.now() - 864e5).toUTCString())));
  assert.deepEqual(r.map(i => i.major), [true, false]);
});
test('power counts add up, and a changed format is an error, not zero', () => {
  assert.equal(powerBC('[{"numCustomersOut":3},{"numCustomersOut":1}]'), 4);
  assert.equal(powerBC('[]'), 0);
  assert.equal(powerQC('{"pannes":[[6,"x"],[5,"y"]]}'), 11);
  assert.equal(powerNS('{"summaryFileData":{"total_cust_a":{"val":5225}}}'), 5225);
  assert.throws(() => powerBC('[{"other":1}]')); assert.throws(() => powerQC('{}')); assert.throws(() => powerNS('{"summaryFileData":{"total_cust_a":{}}}'));
});
import { federal, publicAlerts, exploited, provincesIn, rss as makeRss } from '../scripts/parse.mjs';
import { SITES, CITIES } from '../scripts/places.mjs';
import { readFileSync } from 'node:fs';
test('federal news: cyber items kept with department, noise and look-alikes dropped', () => {
  const now = Date.parse('2026-12-26'), e = t => `<entry><title>${t}</title><author><name>Global Affairs Canada</name></author><updated>2026-12-02T10:00:00-05:00</updated><link href="https://www.canada.ca/en/x.html"/></entry>`;
  const r = federal('<feed>' + ['Update on the Cyber Security Breach', 'AI Hackathon awards', 'Réexamen relatif à l’expiration', 'Minister to announce cyber measures'].map(e).join('') + '</feed>', now);
  assert.deepEqual(r.map(i => [i.title, i.by]), [['Update on the Cyber Security Breach', 'Global Affairs Canada']]);
  assert.throws(() => federal('<html/>'));
});
test('public alerts: tests, weather, expired and other-language entries are never shown', () => {
  const now = Date.parse('2026-12-26T00:00:00Z');
  const e = (title, terms, ends = '2026-12-27T00:00:00+00:00', by = 'Alberta Emergency') => `<entry><title>${title}</title><updated>2026-12-25T00:00:00Z</updated><author><name>${by}</name></author><summary type="html">Description: x&lt;br&gt;Expires: ${ends}&lt;br&gt;Area: Calgary</summary>${['language=en-CA', 'status=Actual', ...terms].map(t => `<category term="${t}"/>`).join('')}</entry>`;
  const xml = '<feed xmlns="a">' + e('Water', ['category=Infra', 'severity=Severe']) + e('Water', ['category=Infra']) + e('Wind', ['category=Met']) + e('Old', [], '2026-12-25T00:00:00+00:00') + e('Flood', ['category=Env'], undefined, 'Environment Canada') + e('T', []).replace('Actual', 'Test') + '</feed>';
  assert.deepEqual(publicAlerts(xml, 'en', now).map(a => [a.title, a.area, a.severe]), [['Water', 'Calgary', true]]);
  assert.deepEqual(publicAlerts(xml, 'fr', now), []);
});
test('exploited flaws, places in headlines, and escaped RSS', () => {
  const r = exploited(JSON.stringify({ vulnerabilities: [{ cveID: 'CVE-2026-1', dateAdded: '2026-01-01' }, { cveID: 'CVE-2026-2', dateAdded: '2026-12-24', knownRansomwareCampaignUse: 'Known' }, { cveID: '<x>', dateAdded: '2026-12-25' }] }), Date.parse('2026-12-26'));
  assert.deepEqual([r.week, r.total, r.items[0].cve, r.items[0].ransomware], [1, 2, 'CVE-2026-2', true]);
  assert.deepEqual(provincesIn('Nova Scotia and Alberta hit after Ottawa’s warning'), ['AB', 'NS']);
  assert.match(makeRss('A', 'https://x', [{ title: '<b>&', by: 'c', link: 'https://x/?a&b', date: '2026-01-01' }]), /\[c\] &lt;b&gt;&amp;<\/title><link>https:\/\/x\/\?a&amp;b</);
});
test('every city points to a real provider and has a place on the map', () => {
  const map = JSON.parse(readFileSync(new URL('../site/map.json', import.meta.url)));
  assert.equal(map.cities.length, CITIES.length);
  for (const c of CITIES) { assert.ok(map.provinces[c[2]]); for (const id of [...c[5], ...c[6], ...c[7]]) assert.ok(SITES[id], `${c[0]}: ${id}`); }
});

import { network } from '../scripts/parse.mjs';
test('internet networks: normal, partly out, down, one bad reading, and missing data', () => {
  const now = Date.UTC(2026, 11, 26), make = (...last) => { const values = [...Array(400).fill(1000), ...last]; return JSON.stringify({ data: [[{ datasource: 'ping-slash24', step: 600, from: now / 1000 - values.length * 600, values }]] }); };
  assert.equal(network([make(990, 980)], now), 'up');
  assert.equal(network([make(990, 20)], now), 'up');
  assert.equal(network([make(20, 25, null)], now), 'down');
  assert.equal(network([make(600, 610)], now), 'problem');
  // A healthy network must not hide a dead one, as in the 2022 Rogers outage.
  assert.equal(network([make(5, 5), make(1000, 1000)], now), 'down');
  // A smaller regional network failing is a partial outage.
  assert.equal(network([make(5, 5), make(1000, 1000), make(1000, 1000), make(1000, 1000)], now), 'problem');
  assert.throws(() => network([make(1000)], now + 3 * 36e5));
  assert.throws(() => network(['{"data":[[]]}'], now));
});
