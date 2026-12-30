import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stamp } from '../scripts/stamp.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('the page stays locked down: no inline code, no outside files, no raw HTML', () => { for (const [file, code] of [['index.html', 'app.js'], ['learn.html', 'learn.js']]) {
  const html = read(`site/${file}`).replace(/<link rel="(canonical|alternate)"[^>]*>/g, ''), js = read(`site/${code}`);
  // The one exception is Cloudflare's visit counter: exactly this script, reporting to exactly this address.
  assert.match(html, /Content-Security-Policy" content="default-src 'none'; script-src 'self' https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js; style-src 'self'; font-src 'self'; connect-src 'self' https:\/\/cloudflareinsights\.com\/cdn-cgi\/rum; img-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'"/);
  const counter = /<script type="module" src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js" data-cf-beacon='\{"token": "[0-9a-f]{32}"\}'><\/script>/;
  assert.match(html, counter);
  assert.doesNotMatch(html.replace(counter, '').replace(/<a href="https:\/\/[\w./-]+" rel="noopener noreferrer">/g, ''), /unsafe-|<script(?![^>]*src="(app|learn)\.js\?v=\w+")|<style|\sstyle=|\son\w+=|(src|href)="(https?:)?\/\//);
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/);
} });
test('file fingerprints are current (if not: npm run stamp)', () => {
  for (const f of ['site/index.html', 'site/learn.html']) assert.equal(stamp(read(f)), read(f));
});
test('workflow actions are pinned to exact commits', () => {
  for (const [, v] of read('.github/workflows/publish.yml').matchAll(/uses: \S+@(\S+)/g)) assert.match(v, /^[0-9a-f]{40}$/);
});

test('every help guide exists in both languages with the same steps and the support line', () => {
  const js = read('site/app.js');
  const guides = [...js.matchAll(/^ (?:help:\{)?(locked|control|account|money|breach|photos|phone):\['[^']+',\[(.*?)'\]/gm)].map(m => [m[1], m[2].split("','").length]);
  assert.equal(guides.length, 14);
  assert.deepEqual(guides.slice(0, 7), guides.slice(7));
  assert.equal(js.match(/care:'[^']*9-8-8/g).length, 2);
});
