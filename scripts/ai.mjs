// Official posts in which an AI company tells people about a security incident.
// Their blogs are mostly product news, so an item must use the words of a real incident
// and must not read like a customer story or a research post.
import { feed, plain } from './parse.mjs';
const INCIDENT = /\b(security incident|data breach|breach(ed)?|unauthori[sz]ed|exfiltrat\w*|stolen|supply.chain (attack|compromise)|compromised?|cyber.?attack|ransomware|ddos|incidents in our)\b/i;
const OTHER = /^(how|partnering|introducing|inside|learn|disrupting|why|building|keeping|protecting|detecting|preventing)\b/i;
const DAYS = 180;

export const AI = [
  { by: 'Google', url: 'https://blog.google/innovation-and-ai/technology/safety-security/rss/', host: 'blog.google' },
  { by: 'OpenAI', url: 'https://openai.com/news/rss.xml', host: 'openai.com' },
  { by: 'Anthropic', url: 'https://www.anthropic.com/news', host: 'www.anthropic.com', page: true },
  { by: 'Mistral', url: 'https://mistral.ai/news/rss', host: 'mistral.ai' },
];

// Anthropic has no feed; its news page carries the list of posts as data.
export function anthropic(html) {
  const list = [...html.replace(/\\+"/g, '"').matchAll(/"title":"([^"]{3,200})","slug":\{"current":"([\w-]+)"\},"articleType":"news","publishedOn":"(\d{4}-\d\d-\d\d)/g)];
  if (!list.length) throw new Error('unexpected Anthropic format');
  return list.map(([, title, slug, date]) => ({ title: plain(title), link: `https://www.anthropic.com/news/${slug}`, text: '', date: `${date}T12:00:00.000Z` }));
}

export function notices({ by, host, page }, body, now = Date.now()) {
  const all = page ? anthropic(body) : feed(body);
  if (!all.length) throw new Error('empty feed');
  const seen = new Set();
  return all.filter(i => i.title && i.date && URL.canParse(i.link) && new URL(i.link).protocol === 'https:' && new URL(i.link).host === host
    && now - Date.parse(i.date) < DAYS * 864e5 && INCIDENT.test(`${i.title}. ${i.text}`) && !OTHER.test(i.title) && !seen.has(i.link) && seen.add(i.link))
    .map(({ title, link, date }) => ({ by, title: title.slice(0, 180), link, date }));
}

// Microsoft's official list of flaws in its products (the Security Update Guide), AI products only.
// These are flaws, not break-ins. A flaw appears once for each revision, so keep its first date.
export const MSRC = 'https://api.msrc.microsoft.com/update-guide/rss';
const MS_AI = /\b(copilot|azure openai|azure ai|ai foundry)\b/i;
export function microsoft(xml, now = Date.now()) {
  const all = feed(xml), first = new Map();
  if (!all.length) throw new Error('empty Microsoft list');
  for (const i of all) {
    const [, id, name] = i.title.match(/^(CVE-\d{4}-\d{4,7})\s+(.+)$/) ?? [];
    if (!id || !i.date || !MS_AI.test(name) || now - Date.parse(i.date) > 60 * 864e5) continue;
    if (!first.has(id) || i.date < first.get(id).date) first.set(id, { by: 'Microsoft', title: name.replace(/^Microsoft /, '').slice(0, 180), id, flaw: true, date: i.date, link: `https://msrc.microsoft.com/update-guide/vulnerability/${id}` });
  }
  return [...first.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
}
