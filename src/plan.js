import { CatmullRomCurve3, Vector3 } from 'three';

const { hypot } = Math;
const seg = (x, y, z, id, label) => ({ x, y, z, grade: y, id, label });
function line(points, zone, w) {
  let s = 0;
  const stops = {},
    labels = [],
    at = {};
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)];
    if (i) s += hypot(a.x - p.x, a.z - p.z);
    const d = hypot(a.x - b.x, a.z - b.z);
    p.s = s;
    p.w = p.w ?? w;
    p.zone = zone;
    p.nx = (a.z - b.z) / d;
    p.nz = (b.x - a.x) / d;
    p.angle = Math.atan2(p.nx, p.nz);
    if (p.id) {
      stops[p.id] = i;
      labels.push([p.label, i]);
      at[p.id] = p;
    }
  });
  return { path: points, stops, labels, zone, at };
}
function sample(controls, zone, w) {
  const path = [],
    n = controls.length - 1,
    curve = new CatmullRomCurve3(controls.map(([x, , z]) => new Vector3(x, 0, z)));
  for (let i = 0; i < n; i++) {
    const [x, y, z] = controls[i],
      [X, Y, Z] = controls[i + 1];
    const count = Math.ceil(Math.max(hypot(x - X, z - Z) / 0.76, Math.abs(y - Y) / 0.142)),
      steps = Math.round(Math.abs(Y - y) / 0.142);
    for (let j = 0; j < count; j++) {
      if (j === 0) {
        path.push(seg(...controls[i]));
        continue;
      }
      const t = j / count,
        p = curve.getPoint((i + t) / n);
      const grade = y + (Y - y) * t,
        h = steps ? y + ((Y - y) * Math.round(t * steps)) / steps : y;
      path.push({ ...seg(p.x, h, p.z), grade });
    }
  }
  path.push(seg(...controls[n]));
  return line(path, zone, w);
}
export const place = (p, side = 0, dy = 0) => [p.x + side * p.nx, p.y + dy, p.z + side * p.nz];

// The river follows the low bench in the DEM. Stations are [southing, easting,
// half-width]. Cubic interpolation keeps the boat and the banks in sync.
const survey = [
  [-5100, 1590, 93],
  [-4000, 1460, 76],
  [-2850, 907, 97],
  [-2140, 803, 75],
  [-1740, 721, 104],
  [-1340, 533, 121],
  [-1100, 409, 112],
  [-910, 323, 91],
  [-640, 231, 80],
  [-412, 165, 78],
  [-311, 152, 102],
  [-100, 151, 96],
  [88, 123, 78],
  [244, 119, 89],
  [480, 149, 114],
  [689, 137, 103],
  [875, 199, 81],
  [1157, 285, 98],
  [1374, 399, 108],
  [1492, 410, 82],
  [1651, 340, 81],
  [1804, 332, 73],
  [1959, 443, 79],
  [2080, 682, 144],
  [2160, 901, 174],
  [2275, 1096, 114],
  [2458, 1211, 100],
  [2686, 1329, 106],
  [2976, 1480, 91],
  [3273, 1626, 116],
  [3751, 1947, 97],
  [4038, 2120, 86],
  [5200, 2438, 105],
];
export function channel(z) {
  let i = 1;
  while (i < survey.length - 3 && survey[i + 1][0] < z) i++;
  const a = survey[i - 1],
    b = survey[i],
    c = survey[i + 1],
    d = survey[i + 2],
    h = c[0] - b[0],
    u = Math.max(0, Math.min(1, (z - b[0]) / h)),
    v = 1 - u;
  const cubic = (k) =>
    b[k] +
    u * u * (1 + 2 * v) * (c[k] - b[k]) +
    h * u * v * (((c[k] - a[k]) * v) / (c[0] - a[0]) - ((d[k] - b[k]) * u) / (d[0] - b[0]));
  const x = cubic(1),
    w = cubic(2);
  return { x, w, west: x - w, east: x + w };
}
export const temple = sample(
  [
    [1760, 26, 2420, 'hall', '正一观'],
    [1760, 26, 2441, 'altar', '丹墀'],
    [1760, 26, 2470, 'gate', '正一山门'],
    [1760, 26, 2480],
    [1760, 25.23, 2482],
    [1760, 25.23, 2488],
    [1740, 25, 2506],
    [1687, 24, 2513, 'pines', '古樟道'],
    [1535, 22, 2474],
    [1488, 21, 2493, 'turn', '泸溪河畔'],
    [1430, 17, 2469],
    [1372, 16, 2462, 'pier', '竹筏码头'],
    [1359, 16, 2462],
    [1344, 14, 2462],
    [1328, 11, 2462],
    [1310, 11, 2462, 'dock', '候船台'],
    [1293, 10.24, 2462, 'launch', '乘筏处'],
  ],
  'temple',
  2,
);
const floatLine = [[1293, 10.24, 2462, 'launch', '乘筏处']];
const bays = {
  2220: ['meander', '九曲河湾'],
  1940: ['stone', '雷打石'],
  1680: ['dragons', '龙虎双峰'],
  1420: ['cloud', '云锦峰'],
  1130: ['village', '无蚊村'],
  895: ['turtle', '水漫龟背'],
  620: ['cap', '蘑菇石'],
  425: ['fishing', '鸬鹚渔排'],
  240: ['red', '丹崖入水'],
  100: ['coffin', '仙水岩'],
  0: ['holes', '古越崖墓'],
  [-145]: ['cave', '仙女岩'],
};
const zs = Array.from({ length: 35 }, (_, i) => 2400 - i * 75)
  .concat(Object.keys(bays).map(Number))
  .sort((a, b) => b - a);
for (const z of new Set(zs)) {
  if (z <= -192) continue;
  const { x, w } = channel(z);
  floatLine.push([x + w * 0.19 * Math.sin(z / 153), 10.24, z, ...(bays[z] ?? [])]);
}
floatLine.push([174, 10.24, -232], [199, 10.24, -281], [228, 10.24, -305, 'arrive', '桃花洲渡口']);
export const raft = sample(floatLine, 'raft', 1.12);
export const meadow = sample(
  [
    [228, 10.24, -305, 'arrive', '桃花洲渡口'],
    [249, 11, -305],
    [273, 12, -303],
    [285, 12, -283, 'shore', '芦苇滩'],
    [281, 12.8, -226],
    [269, 13.4, -184, 'view', '悬棺观礼台'],
    [289, 13.4, -156],
    [322, 14, -155, 'grass', '桃花洲'],
    [370, 14, -234],
    [355, 15, -381, 'trees', '环洲林带'],
    [389, 19, -470],
    [517, 27, -535, 'entrance', '象鼻山南门'],
  ],
  'meadow',
  1.78,
);
export const nose = sample(
  [
    [517, 27, -535, 'entrance', '象鼻山南门'],
    [572, 28, -603],
    [655, 34, -642, 'wood', '樟林古道'],
    [704, 36, -700],
    [661, 40, -790, 'ravine', '石涧'],
    [676, 44, -886],
    [738, 49, -958, 'wall', '丹崖栈道'],
    [810, 57, -1008],
    [904, 68, -1028],
    [955, 74, -1046],
    [968, 74, -1052, 'look', '象山回望'],
    [1028, 77, -1110],
    [1048, 79, -1196, 'nose', '象鼻山'],
    [1113, 83, -1217],
    [1237, 94, -1196, 'path', '高空栈道'],
    [1312, 98, -1225],
    [1345, 104, -1304],
    [1292, 109, -1432, 'candle', '蜡烛峰'],
    [1347, 114, -1532],
    [1454, 128, -1614, 'sun', '丹顶观霞'],
  ],
  'nose',
  1.49,
);
export const village = sample(
  [
    [322, 14, -155, 'grass', '桃花洲'],
    [343, 15, -96],
    [326, 16, 46, 'front', '隔江看古墓'],
    [274, 19, 169],
    [254, 17, 332, 'reach', '临水廊桥'],
    [295, 16, 526],
    [284, 17, 693, 'ferry', '古渡头'],
    [298, 17, 858],
    [332, 18, 923, 'old', '无蚊村口'],
    [363, 18, 1022, 'square', '村中晒场'],
    [389, 18, 1068],
    [414, 18, 1088, 'hamlet', '江畔古村'],
  ],
  'village',
  1.72,
);
export const ferry = sample(
  [
    [228, 10.24, -305, 'arrive', '桃花洲渡口'],
    [189, 10.24, -335],
    [124, 10.24, -328, 'cross', '泸溪横渡'],
    [84, 10.24, -283],
    [77, 10.24, -232, 'west', '仙岩码头'],
  ],
  'ferry',
  1.12,
);
export const shrine = sample(
  [
    [77, 10.24, -232, 'west', '仙岩码头'],
    [73, 11.5, -205],
    [75, 13, -193],
    [79, 13, -179, 'grotto', '水岩亭'],
    [83, 14, -150],
    [90, 16, -123, 'etch', '丹岩栈台'],
    [92, 17, -88],
    [90, 17, -52, 'over', '悬棺下方'],
    [85, 18, -35, 'return', '临江听水'],
  ],
  'shrine',
  1.55,
);
export const sections = [temple, raft, meadow, nose, village, ferry, shrine];
export const afloat = (zone) => zone === 'raft' || zone === 'ferry';
export const positions = Object.assign({}, ...sections.map((s) => s.at));

// Short, plan-space segments shared by the DEM, vegetation and clearance queries.
const grid = new Map();
const key = (i, j) => i + j * 8192;
const tile = 24;
for (const { path, zone } of sections) {
  let a = path[0];
  for (let i = 1; i < path.length; i++) {
    const b = path[i];
    if (b.s - a.s < 4.8 && i < path.length - 1) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const e = { a, b, dx, dz, zone, len: Math.hypot(dx, dz) };
    for (let u = Math.floor((a.x - 56) / tile); u <= Math.floor((a.x + 56) / tile); u++) {
      for (let v = Math.floor((a.z - 56) / tile); v <= Math.floor((a.z + 56) / tile); v++) {
        const id = key(u, v);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(e);
      }
    }
    a = b;
  }
}
export function nearby(x, z, zone = null) {
  const segments = grid.get(key(Math.floor(x / tile), Math.floor(z / tile)));
  if (!segments) return null;
  let best = 49 * 49,
    selected,
    u;
  for (const edge of segments) {
    if (zone && edge.zone !== zone) continue;
    const { a, dx, dz, len } = edge;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (len * len)));
    const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (d >= best) continue;
    best = d;
    selected = edge;
    u = t;
  }
  if (!selected) return null;
  const { a, b, dx, dz, len } = selected;
  const mix = (k) => a[k] + u * (b[k] - a[k]);
  return {
    d: Math.sqrt(best),
    lateral: ((z - a.z) * dx - (x - a.x) * dz) / len,
    y: mix('grade'),
    w: mix('w'),
    s: mix('s'),
    zone: a.zone,
  };
}

function route(name, parts) {
  const walk = [],
    labels = [];
  let length = 0;
  for (const section of parts) {
    for (const point of section.path) {
      const p = place(point),
        q = walk.at(-1);
      const d = q ? hypot(...q.map((x, i) => p[i] - x)) : 0;
      if (walk.length && d < 0.0001) continue;
      length += d;
      if (point.label) labels.push([point.label, length]);
      walk.push(p);
    }
  }
  const stops = labels.map(([label, d]) => [label, d / length]);
  return { name, walk, stops, length, start: labels[0][0], end: labels.at(-1)[0] };
}

export const trails = [
  route('全程 · 正一观至象鼻山', [temple, raft, meadow, nose]),
  route('正一观 · 过山门到码头', [temple]),
  route('泸溪河 · 竹筏漂流', [raft]),
  route('桃花洲 · 观礼台与林带', [meadow]),
  route('象鼻山 · 高空栈道', [nose]),
  route('古村 · 沿江到无蚊村', [{ path: meadow.path.slice(0, meadow.stops.grass + 1) }, village]),
  route('仙水岩 · 横渡至临江栈台', [ferry, shrine]),
  route('竹筏 · 登桃花洲看悬棺', [raft, meadow]),
];
