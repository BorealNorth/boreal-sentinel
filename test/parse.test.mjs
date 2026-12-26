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
