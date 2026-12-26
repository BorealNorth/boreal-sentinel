// One-off: turns Natural Earth's public-domain province shapes into site/map.json.
// Source: nvkelso/natural-earth-vector, ne_50m_admin_1_states_provinces_lakes.geojson
import { readFile, writeFile } from 'node:fs/promises';
import { CITIES } from './places.mjs';
const R = Math.PI / 180, [p1, p2, p0] = [49 * R, 77 * R, 63 * R], l0 = -92 * R, tan = p => Math.tan(Math.PI / 4 + p / 2);
const n = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(tan(p2) / tan(p1)), F = Math.cos(p1) * tan(p1) ** n / n, r0 = F / tan(p0) ** n;
const lcc = ([lon, lat]) => { const r = F / tan(Math.min(lat, 89) * R) ** n, t = n * (lon * R - l0); return [r * Math.sin(t), -(r0 - r * Math.cos(t))]; };
const geo = JSON.parse(await readFile(process.argv[2], 'utf8'));
const raw = geo.features.filter(f => f.properties.adm0_a3 === 'CAN').map(f => ({ id: f.properties.iso_3166_2.slice(3),
  rings: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat().map(r => r.map(lcc)) }));
const all = raw.flatMap(p => p.rings.flat()), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
const min = a => a.reduce((x, y) => Math.min(x, y)), max = a => a.reduce((x, y) => Math.max(x, y));
const [x0, y0] = [min(xs), min(ys)], k = 980 / (max(xs) - x0), at = ([x, y]) => [(x - x0) * k + 10, (y - y0) * k + 10], f1 = v => +v.toFixed(1);
const area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const provinces = {};
for (const { id, rings } of raw) {
  const kept = rings.map(r => r.map(at)).filter(r => area(r) > 1.2).map(r => r.filter((p, i, a) => !i || i === a.length - 1 || Math.hypot(p[0] - a.last?.[0], p[1] - a.last?.[1]) > 0.7 || a.last === undefined ? (a.last = p, true) : false));
  const big = kept.reduce((a, b) => area(a) > area(b) ? a : b), pts = kept.flat();
  let cx = 0, cy = 0, s = 0; big.forEach((p, i) => { const q = big[(i + 1) % big.length], c = p[0] * q[1] - q[0] * p[1]; s += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; });
  const X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
  provinces[id] = { d: kept.map(r => 'M' + r.map(p => p.map(f1).join(' ')).join('L') + 'Z').join(''), c: [f1(cx / 3 / s), f1(cy / 3 / s)], box: [min(X), min(Y), max(X), max(Y)].map(f1) };
}
const cities = CITIES.map(c => at(lcc([c[3], c[4]])).map(f1));
await writeFile(new URL('../site/map.json', import.meta.url), JSON.stringify({ w: 1000, h: Math.ceil((max(ys) - y0) * k + 20), provinces, cities }));
