import { sections, nearby, channel } from './plan.js';
export const extent = 18432,
  tile = 128;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function smooth(a, b, x) {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rand = seedRandom(372522);
const grain = Float32Array.from({ length: 65536 }, () => 2 * rand() - 1);
const sample = (i, j) => grain[(i & 255) + ((j & 255) << 8)];
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(i, i + 1, x),
    v = smooth(j, j + 1, z);
  return (
    (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) +
    v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1))
  );
}
const mix = (a, b, u) => a + (b - a) * u;
const detailed = new Set();
const id = (i, j) => i + 512 * j;
for (const { path } of sections)
  for (const { x, z } of path) {
    for (const a of [-26, 26])
      for (const b of [-26, 26]) {
        detailed.add(id(Math.floor((x + a) / tile), Math.floor((z + b) / tile)));
      }
  }
export function level(i, j) {
  if (detailed.has(id(i, j))) return 2;
  const x = (i + 0.5) * tile,
    z = (j + 0.5) * tile,
    d = Math.max(Math.abs(x), Math.abs(z));

  if (d < 4400 && Math.abs(channel(z).x - x) < 226) return 4;
  if (x > -640 && x < 2130 && z > -1810 && z < 2900) return 8;
  return d < 3930 ? 16 : d < 9000 ? 32 : d < 12600 ? 64 : 128;
}
export function createHeight(data) {
  const dem = new Int16Array(data);
  if (dem.length !== 1537 ** 2) throw new Error('Unexpected terrain.bin length');
  function raw(x, z) {
    const a = clamp(768 + x / 24, 0, 1536),
      b = clamp(768 + z / 24, 0, 1536);
    const i = Math.min(1535, Math.floor(a)),
      j = Math.min(1535, Math.floor(b)),
      k = i + j * 1537;
    return (
      0.25 * mix(mix(dem[k], dem[k + 1], a - i), mix(dem[k + 1537], dem[k + 1538], a - i), b - j)
    );
  }

  function height(x, z) {
    let h = raw(x, z);

    if (Math.max(Math.abs(x), Math.abs(z)) > 4480) return h;
    const rough =
      noise(x / 43, z / 38) * 4.1 + noise(x / 17, z / 14) * 2.4 + noise(x / 3.9, z / 5.1) * 0.77;
    h += rough * 0.84;
    if (Math.abs(x - 1760) < 196 && Math.abs(z - 2445) < 200)
      h = mix(h, 25.22, 1 - smooth(61, 150, Math.hypot(x - 1760, z - 2445)));
    if (Math.abs(x - 1050) < 343 && Math.abs(z + 1320) < 350)
      h = mix(h, 45 + rough * 1.57, 1 - smooth(93, 308, Math.hypot(x - 1050, z + 1320)));
    if (x > 115 && x < 560 && z > -550 && z < 488)
      h = mix(
        h,
        12.9 + 0.21 * rough + 0.013 * (x - 229),
        1 - smooth(128, 301, Math.hypot(x - 263, (z + 165) * 0.62)),
      );
    if (x > 250 && x < 600 && z > 780 && z < 1300)
      h = mix(h, 17.1 + 0.08 * rough, 1 - smooth(96, 196, Math.hypot(x - 380, z - 1000)));
    const p = nearby(x, z);
    if (p && p.zone !== 'raft' && p.zone !== 'ferry' && p.zone !== 'shrine') {
      const { d, y, w, lateral, zone } = p;
      let lane = y - 0.8 + 0.024 * rough;
      if (zone === 'nose' && y > 45) lane -= smooth(45, 70, y) * smooth(1, 28, -lateral) * 24;
      h = mix(lane, h, smooth(w + 3.1, zone === 'nose' ? 43 : 18, d));
    }
    const c = channel(z),
      D = Math.abs(c.x - x) - c.w;
    if (D < 85) {
      const dist = D + 1.49 * noise(x / 17, z / 12) + 1.2 * noise(x / 5, z / 6);
      const bank = 6.2 + smooth(-18, 8, dist) * 4.9 + 0.074 * dist + 0.09 * rough;
      const y = mix(bank, h, smooth(5, 49, dist));
      h = mix(h, y, 1 - smooth(4170, 4460, Math.abs(z)));
      if (p && D > 0 && p.zone !== 'raft' && p.zone !== 'ferry')
        h = Math.min(h, mix(p.y - 0.8, h, smooth(p.w + 3.1, 20, p.d)));
    }
    if (x < 88 && x > -143 && Math.abs(z) < 318)
      h = mix(h, 5 + rough * 0.14, smooth(-113, 1, x) * (1 - smooth(230, 310, Math.abs(z))));
    return h;
  }
  return { raw, height };
}
export function walkwayHeight(x, z) {
  const p = nearby(x, z);
  if (p && p.d < p.w + 0.08) return p.y;
  const c = channel(z);
  if (Math.abs(x - c.x) < c.w && Math.abs(z) < 4140) return 10;
  return null;
}
