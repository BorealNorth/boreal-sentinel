import test from 'node:test';
import assert from 'node:assert/strict';
import { AI, microsoft, notices } from '../scripts/ai.mjs';
const now = Date.parse('2026-12-29T18:00:00Z'), of = by => AI.find(a => a.by === by);
const rss = (...l) => `<rss>${l.map(([t, d, u, day = '29 Dec 2026']) => `<item><title>${t}</title><description>${d}</description><link>${u}</link><pubDate>${day} 14:00:00 GMT</pubDate></item>`).join('')}</rss>`;
test('AI companies: incidents are kept, marketing and research are not', () => {
  const u = 'https://openai.com/index/x', r = notices(of('OpenAI'), rss(
    ['Our response to the Axios developer tool compromise', 'Rotating certificates', `${u}1`],
    ['The Hugging Face incident and the road ahead', 'Findings from the Hugging Face security incident', `${u}2`],
    ['How Ultrafast cut incident investigation from hours to minutes', 'See how engineers use Codex', `${u}3`],
    ['Introducing the Safety Bug Bounty program', 'Covers data exfiltration', `${u}4`],
    ['Keeping your data safe when an AI agent clicks a link', 'Preventing URL-based exfiltration', `${u}5`],
    ['GPT-6 Cyber', 'Cybersecurity agents', `${u}6`],
    ['Mixpanel security incident', 'Old news', `${u}7`, '26 Nov 2025']), now);
  assert.deepEqual(r.map(i => i.link.at(-1)), ['1', '2']);
});
test('AI companies: links must lead to the company itself, over https', () => {
  const t = 'Unauthorized exfiltration from a testing environment';
  assert.deepEqual(notices(of('Google'), rss([t, '', 'https://blog.google/a/'], [t, '', 'https://blog.google.evil.example/a/'], [t, '', 'http://blog.google/b/'], [t, '', 'javascript:alert(1)']), now).map(i => i.link), ['https://blog.google/a/']);
});
test('AI companies: the Anthropic news page, and pages we do not recognize', () => {
  const html = String.raw`x\"title\":\"Investigating three real-world incidents in our cybersecurity evaluations\",\"slug\":{\"current\":\"investigating-incidents\"},\"articleType\":\"news\",\"publishedOn\":\"2026-07-30\"y\"title\":\"Introducing Claude\",\"slug\":{\"current\":\"c\"},\"articleType\":\"news\",\"publishedOn\":\"2026-12-01\"`;
  assert.deepEqual(notices(of('Anthropic'), html, now).map(i => [i.by, i.link]), [['Anthropic', 'https://www.anthropic.com/news/investigating-incidents']]);
  for (const a of AI) assert.throws(() => notices(a, '<html>Sorry</html>', now));
});
test('Microsoft: AI product flaws only, each once, with its first date and our own link', () => {
  const x = (id, name, day) => `<item Revision="1.1"><guid>${id}</guid><link>https://evil.example/</link><title>${id} ${name}</title><description>d</description><pubDate>${day} Dec 2026 08:00:00 -0800</pubDate></item>`;
  const r = microsoft(`<rss>${x('CVE-2026-10001', 'M365 Copilot Information Disclosure Vulnerability', 17)}${x('CVE-2026-10001', 'M365 Copilot Information Disclosure Vulnerability', '08')}${x('CVE-2026-10002', 'Windows Kernel Vulnerability', 17)}</rss>`, now);
  assert.deepEqual(r.map(i => [i.id, i.date.slice(0, 10), i.link]), [['CVE-2026-10001', '2026-12-08', 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-10001']]);
  assert.throws(() => microsoft('<html>Sorry</html>', now));
});
