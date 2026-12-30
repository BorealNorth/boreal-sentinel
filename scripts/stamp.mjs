// Run after changing site/app.js, site/learn.js or site/style.css. Puts a fingerprint of each file in the pages,
// so browsers never mix an old saved copy with a new page.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const at = f => new URL(`../site/${f}`, import.meta.url);
export const stamp = html => ['app.js', 'learn.js', 'style.css'].reduce((h, f) => h.replace(new RegExp(`"${f.replace('.', '\\.')}(\\?v=\\w+)?"`), `"${f}?v=${createHash('sha256').update(readFileSync(at(f))).digest('hex').slice(0, 10)}"`), html);
if (process.argv[1]?.endsWith('stamp.mjs')) for (const f of ['index.html', 'learn.html']) writeFileSync(at(f), stamp(readFileSync(at(f), 'utf8')));
