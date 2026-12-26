// Run after changing site/app.js or site/style.css. Puts a fingerprint of each file in index.html,
// so browsers never mix an old saved copy with a new page.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const at = f => new URL(`../site/${f}`, import.meta.url);
export const stamp = html => ['app.js', 'style.css'].reduce((h, f) => h.replace(new RegExp(`"${f.replace('.', '\\.')}(\\?v=\\w+)?"`), `"${f}?v=${createHash('sha256').update(readFileSync(at(f))).digest('hex').slice(0, 10)}"`), html);
if (process.argv[1]?.endsWith('stamp.mjs')) writeFileSync(at('index.html'), stamp(readFileSync(at('index.html'), 'utf8')));
