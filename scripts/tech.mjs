// Reads the public status feeds of technology providers. Same rule as parse.mjs:
// pure functions that throw when a feed is not what we expect.
// Each returns { open, recent, elsewhere } and, for a full outage, down: true. In `open`, `major` means a serious problem
// still in progress and `serious` one the provider says is fixed and being watched.
import { plain, azure as azureFeed, aws as awsFeed, gcp as gcpFeed } from './parse.mjs';
const WEEK = 7 * 864e5, short = s => plain(s).slice(0, 180);
const iso = s => { const d = new Date(s); return isNaN(d) ? null : d.toISOString(); };
const split = list => ({ open: list.filter(i => i.canada).map(i => ({ title: short(i.text), date: i.date ?? null, major: i.major })), recent: [], elsewhere: list.filter(i => !i.canada).length });

export const azure = xml => split(azureFeed(xml).map(i => ({ ...i, major: true })));
export const aws = bytes => split(awsFeed(bytes));

export function gcp(text, now = Date.now()) {
  const ended = JSON.parse(text).filter(i => i.end && now - Date.parse(i.end) < WEEK && (i.previously_affected_locations ?? []).every(l => /^(northamerica-northeast[12]|global)$/.test(l.id)));
  // Google Workspace writes "**Title** ... **Description** ..."; keep the title only.
  const name = s => String(s ?? '').match(/\*\*Title:?\*\*:?\s*([^\n]+)/)?.[1] ?? s;
  return { ...split(gcpFeed(text).map(i => ({ ...i, text: name(i.raw) }))), recent: ended.slice(0, 3).map(i => ({ title: short(name(i.external_desc)), date: iso(i.begin) })) };
}

// Atlassian Statuspage and incident.io share this format.
export function statuspage(summary, history, now = Date.now()) {
  const j = JSON.parse(summary), level = j.status?.indicator;
  if (typeof level !== 'string') throw new Error('unexpected status page format');
  const live = i => !['resolved', 'postmortem', 'completed'].includes(i.status), bad = i => ['major', 'critical'].includes(i.impact);
  const when = i => iso(i.started_at ?? i.created_at);
  const open = (j.incidents ?? []).filter(i => live(i) && i.impact !== 'none')
    .map(i => ({ title: short(i.name), date: when(i), major: bad(i) && i.status !== 'monitoring', serious: bad(i) }));
  if (!open.length && ['minor', 'major', 'critical'].includes(level)) open.push({ title: short(j.status.description), date: null, major: level !== 'minor', serious: level !== 'minor' });
  let past = [];
  try { past = JSON.parse(history).incidents ?? []; } catch { /* history is a bonus */ }
  return { open, down: level === 'critical', recent: past.filter(i => !live(i) && i.impact !== 'none' && now - Date.parse(when(i)) < WEEK).slice(0, 3).map(i => ({ title: short(i.name), date: when(i) })), elsewhere: 0 };
}

// Microsoft shows full Microsoft 365 details only to signed-in administrators. The public
// page has a consumer list and one message used when that admin page itself is unreachable.
export function m365(consumer, admin) {
  const list = JSON.parse(consumer), a = JSON.parse(admin);
  if (!Array.isArray(list) || !list.length || !list.every(i => typeof i.Status === 'string') || typeof a.Status !== 'string') throw new Error('unexpected Microsoft 365 format');
  const open = list.filter(i => i.Status !== 'Operational').map(i => ({ title: short(`${i.ServiceDisplayName}: ${i.Title || i.Status}`), date: null, major: /outage|interruption/i.test(i.Status) }));
  if (a.Status !== 'Available') open.unshift({ title: short(a.Title || a.Message || a.Status), date: iso(a.LastUpdatedTime), major: true });
  return { open, recent: [], elsewhere: 0 };
}

export function slack(text) {
  const j = JSON.parse(text);
  if (!Array.isArray(j.active_incidents)) throw new Error('unexpected Slack format');
  return { open: j.active_incidents.map(i => ({ title: short(i.title), date: iso(i.date_created), major: i.type === 'outage' })), recent: [], elsewhere: 0 };
}

// Salesforce runs many separate copies; the Canadian ones are named CAN…
export function salesforce(text) {
  const all = JSON.parse(text);
  if (!Array.isArray(all)) throw new Error('unexpected Salesforce format');
  const here = all.filter(i => i.affectsAll || i.instanceKeys?.some(k => /^CAN/.test(k)));
  return { open: here.map(i => ({ title: short(`${i.type ?? 'Incident'} (${i.affectsAll ? 'all' : i.instanceKeys.filter(k => /^CAN/.test(k)).join(', ')})`), date: iso(i.createdAt), major: !!i.IncidentImpacts?.some(x => x.severity === 'major') })), recent: [], elsewhere: all.length - here.length };
}

export function paypal(text) {
  // Test-only parts have no live status.
  const list = JSON.parse(text).result?.filter(i => i.status?.production);
  if (!list?.length) throw new Error('unexpected PayPal format');
  return { open: list.filter(i => !/^(operational|under maintenance|maintenance)$/i.test(i.status.production)).map(i => ({ title: short(`${i.name}: ${i.status.production}`), date: null, major: /outage|disruption/i.test(i.status.production) })), recent: [], elsewhere: 0 };
}

export const stateOf = r => !r ? 'unknown' : r.open.some(i => i.major) ? 'issue' : r.open.length ? 'warn' : 'ok';
