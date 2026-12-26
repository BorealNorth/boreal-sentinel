import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stamp } from '../scripts/stamp.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('the page stays locked down: no inline code, no outside files, no raw HTML', () => {
  const html = read('site/index.html').replace(/<link rel="(canonical|alternate)"[^>]*>/g, ''), js = read('site/app.js');
  assert.match(html, /Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'/);
  assert.doesNotMatch(html, /unsafe-|<script(?![^>]*src="app\.js\?v=\w+")|<style|\sstyle=|\son\w+=|(src|href)="(https?:)?\/\//);
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/);
});
test('file fingerprints are current (if not: npm run stamp)', () => {
  const html = read('site/index.html');
  assert.equal(stamp(html), html);
});
test('workflow actions are pinned to exact commits', () => {
  for (const [, v] of read('.github/workflows/publish.yml').matchAll(/uses: \S+@(\S+)/g)) assert.match(v, /^[0-9a-f]{40}$/);
});
