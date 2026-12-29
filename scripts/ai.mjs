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
