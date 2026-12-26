import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scripts/tech.mjs';
import { powerON, guarded } from '../scripts/parse.mjs';
import { SITES, SECTORS, CANADIAN_TECH, CITIES, TECH } from '../scripts/places.mjs';
import { readFileSync } from 'node:fs';
const page = (indicator, incidents) => JSON.stringify({ status: { indicator, description: 'Partial outage' }, incidents });
const now = Date.parse('2026-12-26T00:00:00Z');

test('status pages: serious, minor, being watched, and quiet', () => {
  const s = (ind, inc) => T.stateOf(T.statuspage(page(ind, inc), '', now));
  assert.equal(s('none', []), 'ok');
  assert.equal(s('none', [{ name: 'a', impact: 'none', status: 'investigating' }]), 'ok');
  assert.equal(s('minor', [{ name: 'a', impact: 'minor', status: 'identified' }]), 'warn');
  assert.equal(s('major', [{ name: 'a', impact: 'major', status: 'identified' }]), 'issue');
  assert.equal(s('major', [{ name: 'a', impact: 'major', status: 'monitoring' }]), 'warn');
  assert.equal(s('critical', []), 'issue');
  assert.throws(() => T.statuspage('{}', ''));
  assert.throws(() => T.statuspage('<html>', ''));
});
test('status page history keeps resolved incidents from the last week', () => {
  const h = JSON.stringify({ incidents: [{ name: 'new', impact: 'minor', status: 'resolved', created_at: '2026-12-24T00:00:00Z' }, { name: 'old', impact: 'major', status: 'resolved', created_at: '2026-12-01T00:00:00Z' }] });
  assert.deepEqual(T.statuspage(page('none', []), h, now).recent.map(i => i.title), ['new']);
});
test('Microsoft 365: normal, problem, and changed format', () => {
  const ok = JSON.stringify([{ ServiceDisplayName: 'OneDrive', Status: 'Operational' }]);
  assert.equal(T.stateOf(T.m365(ok, '{"Status":"Available"}')), 'ok');
  assert.equal(T.stateOf(T.m365(ok, '{"Status":"Investigating","Title":"Outlook down"}')), 'issue');
  assert.equal(T.stateOf(T.m365(ok.replace('Operational', 'Degraded'), '{"Status":"Available"}')), 'warn');
  assert.throws(() => T.m365('[]', '{"Status":"Available"}'));
});
test('Salesforce counts Canadian copies only; Slack and PayPal are read', () => {
  const r = T.salesforce(JSON.stringify([{ instanceKeys: ['USA1'], createdAt: '2026-12-26' }, { instanceKeys: ['CAN90'], IncidentImpacts: [{ severity: 'major' }], createdAt: '2026-12-26' }]));
  assert.deepEqual([r.open.length, r.elsewhere, T.stateOf(r)], [1, 1, 'issue']);
  assert.equal(T.stateOf(T.slack('{"active_incidents":[{"title":"x","type":"outage"}]}')), 'issue');
  assert.throws(() => T.slack('{}'));
  assert.equal(T.stateOf(T.paypal('{"result":[{"name":"Login","status":{"production":"Operational"}}]}')), 'ok');
  assert.throws(() => T.paypal('{"result":[]}'));
});
test('Google Workspace titles are unwrapped', () => {
  const r = T.gcp(JSON.stringify([{ begin: '2026-12-25', external_desc: '**Title**\nGmail is slow\n**Description**\nlong', severity: 'high' }]), now);
  assert.equal(r.open[0].title, 'Gmail is slow');
  assert.equal(T.stateOf(r), 'issue');
});
test('robot walls are recognised', () => {
  assert.deepEqual([guarded(200, 'Home'), guarded(403, ''), guarded(200, 'Radware Captcha Page')], [false, true, true]);
});
test('Hydro One count', () => {
  assert.equal(powerON('{"summaryFileData":{"totals":[{"total_cust_a":{"val":2913}}]}}'), 2913);
  assert.throws(() => powerON('{"summaryFileData":{"totals":[{"total_cust_a":{}}]}}'));
});
test('every id in the lists exists, every site is used, and the map has every city', () => {
  const used = [...Object.values(SECTORS).flat(), ...CANADIAN_TECH, ...CITIES.flatMap(c => [...c[5], ...c[6], ...c[7]])];
  for (const id of used) assert.ok(SITES[id], id);
  assert.deepEqual(Object.keys(SITES).filter(id => !used.includes(id)), []);
  assert.equal(new Set(TECH.map(t => t.name)).size, TECH.length);
  assert.equal(JSON.parse(readFileSync(new URL('../site/map.json', import.meta.url))).cities.length, CITIES.length);
});
