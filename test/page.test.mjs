import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stamp } from '../scripts/stamp.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('the page stays locked down: no inline code, no outside files, no raw HTML', () => {
  const html = read('site/index.html').replace(/<link rel="(canonical|alternate)"[^>]*>/g, ''), js = read('site/app.js');
  // The one exception is Cloudflare's visit counter: exactly this script, reporting to exactly this address.
  assert.match(html, /Content-Security-Policy" content="default-src 'none'; script-src 'self' https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js; style-src 'self'; font-src 'self'; connect-src 'self' https:\/\/cloudflareinsights\.com\/cdn-cgi\/rum; img-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'"/);
  const counter = /<script type="module" src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js" data-cf-beacon='\{"token": "[0-9a-f]{32}"\}'><\/script>/;
  assert.match(html, counter);
  assert.doesNotMatch(html.replace(counter, ''), /unsafe-|<script(?![^>]*src="app\.js\?v=\w+")|<style|\sstyle=|\son\w+=|(src|href)="(https?:)?\/\//);
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/);
});
test('file fingerprints are current (if not: npm run stamp)', () => {
  const html = read('site/index.html');
  assert.equal(stamp(html), html);
});
test('workflow actions are pinned to exact commits', () => {
  for (const [, v] of read('.github/workflows/publish.yml').matchAll(/uses: \S+@(\S+)/g)) assert.match(v, /^[0-9a-f]{40}$/);
});
