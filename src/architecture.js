import { sides } from './geometry.js';
import { sections, positions, place } from './plan.js';
import { seedRandom } from './height.js';
const { sin, cos, abs, PI } = Math;
function plaque(g, m, name, x, y, z, w, h) {
  g.box(m.frame, x, y, z, w + 0.12, h + 0.11, 0.094);
  g.panel(m.lettering(name, 'plaque'), x, y, z + 0.049, w, h);
}
function roof(g, m, w, d, y, rise) {
  // Swept tiled eaves with raised corners, individual roll tiles and end caps.
  for (const side of sides) {
    const line = (u, v) => {
      const sweep = Math.pow(Math.abs(u * 2 - 1), 4);
      return [
        (u - 0.5) * w,
        y + rise * (1 - v) ** 1.55 + 0.31 * sweep * v ** 2,
        side * v * d * 0.5,
      ];
    };
    g.sheet(m.tile, 24, 7, (u, v) => line(side === 1 ? 1 - u : u, v), w, d * 0.5);
    const count = Math.round(w / 0.23);
    for (let i = 0; i <= count; i++) {
      const p = Array.from({ length: 6 }, (_, j) => line(i / count, j / 5));
      g.tube(i % 4 ? m.cap : m.tile, p, 0.051, 5);
    }
    g.tube(
      m.timber,
      Array.from({ length: 17 }, (_, i) => line(i / 16, 1)),
      0.106,
      7,
    );
    for (const x of sides)
      g.tube(
        m.cap,
        Array.from({ length: 8 }, (_, i) => line((x + 1) / 2, i / 7)),
        0.126,
      );
  }
  g.tube(
    m.cap,
    [
      [-w * 0.55, y + rise + 0.44, 0],
      [-w * 0.485, y + rise + 0.09, 0],
      [w * 0.485, y + rise + 0.09, 0],
      [w * 0.55, y + rise + 0.44, 0],
    ],
    0.155,
    9,
  );
}
function inn(g, m, name, w, d, H, lamps) {
  const W = w / 2,
    D = d / 2;
  for (const side of sides) {
    for (let j = 0; j <= 4; j++) {
      const x = (j / 4 - 0.5) * w;
      if (abs(x) < 1.9) continue;
      g.pillar(m.lacquer, x, H * 0.5, side * D, 0.15, 0.131, H);
      g.pillar(m.stoneRail, x, 0.19, side * D, 0.245, 0.203, 0.42);
      for (const dir of sides) {
        g.box(m.timber, x + dir * 0.24, H - 0.44, side * D, 0.82, 0.13, 0.15, dir * 0.72);
      }
    }
    g.box(m.timber, 0, H - 0.14, side * D, w + 0.8, 0.31, 0.29);
    g.box(m.timber, side * W, H - 0.14, 0, 0.28, 0.26, d + 0.65);
    g.box(m.timber, side * W, 0.55, 0, 0.43, 0.095, d - 0.3);
    g.box(m.lacquer, side * W, 0.24, 0, 0.24, 0.52, d - 0.4);
    g.box(m.timber, side * W, 1.04, 0, 0.14, 0.14, d);
    g.box(m.frame, side * W, H - 0.5, 0, 0.26, 0.39, d);
    for (let j = 0; j < d; j += 1.24)
      g.pillar(m.lacquer, side * W, 0.78, j - D, 0.049, 0.049, 0.52, 6);
    g.tube(
      m.iron,
      [
        [side * (W - 0.54), H - 0.1, D + 0.26],
        [side * (W - 0.54), H - 0.48, D + 0.26],
      ],
      0.022,
    );
    const x = side * (W - 0.54),
      z = D + 0.26;
    g.oval(lamps, x, H - 0.77, z, 0.246, 0.34, 0.246);
    for (const dir of sides) g.pillar(m.brass, x, H - 0.77 + 0.317 * dir, z, 0.144, 0.144, 0.071);
    g.pillar(m.lacquer, x, H - 1.23, z, 0.028, 0.068, 0.29);
  }
  if (w > 10) {
    for (const s of sides) {
      g.box(m.plaster, s * (W - 1), H * 0.46, 0, 2, H * 0.92, d);
      g.box(m.glass, s * (W - 1), 1.91, D + 0.05, 1.65, 1.4, 0.09);
      for (let i = 0; i < 6; i++) {
        g.box(m.frame, s * (W - 0.23 - 0.31 * i), 1.91, D + 0.12, 0.05, 1.52, 0.07);
      }
    }
  }
  roof(g, m, w + 1.84, d + 2.5, H + 0.03, 1.73);
  plaque(g, m, name, 0, H - 0.42, D + 0.22, Math.min(4.6, w * 0.49), 0.79);
}

function terrace(g, m, p, w, d, depth = 3) {
  g.at(p.x, p.y, p.z, 0, () => {
    g.box(m.base, 0, -depth / 2 - 0.18, 0, w, depth, d);
    if (w > 26) {
      const n = Math.round(w / 1.8),
        t = Math.round(d / 1.25);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < t; j++)
          g.box(
            m.paving[(i + 3 * j + Math.floor((j * i) / 17)) % 4],
            ((i + 0.5) / n - 0.5) * w,
            -0.124,
            ((j + 0.5) / t - 0.5) * d,
            w / n - 0.016,
            0.19,
            d / t - 0.018,
          );
      return;
    }
    for (let i = -5; i <= 5; i++)
      g.box(m.paving[(Math.abs(i) + 1) % 3], (i * w) / 11, -0.124, 0, w / 11 - 0.021, 0.19, d);
  });
}

export function architecture(g, m, lights) {
  const rand = seedRandom(1663);

  const fork = (p) =>
    [
      positions.grass,
      positions.arrive,
      positions.view,
      positions.gate,
      positions.altar,
      positions.grotto,
      positions.square,
      positions.look,
      positions.pier,
    ].some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 7.1);
  for (const { zone, path } of sections) {
    if (zone === 'raft' || zone === 'ferry') continue;
    const sea = zone === 'nose' || zone === 'shrine';
    let k = 0,
      depth = 0;
    const title = path[0].label;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i],
        a = place(p, -p.w),
        b = place(p, p.w);
      const at = (f, h) => [f[0], h, f[2]];
      const c = place(q, q.w),
        d = place(q, -q.w);
      const mat = m.paving[i % 4];
      const h = (p.y + q.y) * 0.5,
        h2 = i === path.length - 1 ? q.y : (q.y + path[i + 1].y) * 0.5;
      if (zone === 'temple' && p.z >= 2480 && q.z <= 2482.01 && abs(p.x - 1760) < 2) {
        const depth = q.z - p.z;
        g.box(m.base, 1760, h - 0.87, (p.z + q.z) * 0.5, 19.6, 1.74, depth);
        continue;
      }
      g.quad(mat, at(a, h), at(b, h), at(c, h), at(d, h), p.w, 0.68);
      if (abs(h2 - h) > 0.003) g.quad(m.base, at(d, h), at(c, h), at(c, h2), at(d, h2), 1, 0.17);
      for (const [u, v] of [
        [b, c],
        [d, a],
      ])
        g.quad(m.base, at(u, h), at(v, h), at(v, v[1] - 0.69), at(u, u[1] - 0.69), 0.56, 0.55);
      if (sea)
        g.quad(m.base, at(a, p.y - 0.69), at(d, q.y - 0.69), at(c, q.y - 0.69), at(b, p.y - 0.69));
    }
    g.flush(title + ' · 路面');
    for (let i = 1; i < path.length; i++) {
      const p = path[i];
      if (p.s - depth > 5.5 && (sea || (zone === 'temple' && p.y < 14))) {
        depth = p.s;
        for (const side of sides)
          g.tube(
            m.base,
            [
              place(p, side * (p.w - 0.28), -0.49),
              place(p, side * (p.w - 0.28), zone === 'shrine' ? -16 : -6),
            ],
            0.184,
            6,
          );
        if (zone === 'shrine')
          g.tube(m.timber, [place(p, -1, -0.64), place(p, -1, -3.61)], 0.21, 6);
      }
      if (p.s - path[k].s < (sea ? 3.1 : 4.9) && i !== path.length - 1 && !p.id) continue;
      const from = k,
        q = path[k];
      k = i;
      if (fork(p) || fork(q) || (zone === 'temple' && p.s < 125)) continue;
      for (const side of sides) {
        const x = p.w - 0.107;
        const rail = zone === 'temple' ? m.stoneRail : sea ? m.frame : m.timber;
        const [X, Y, Z] = place(p, side * x);
        g.pillar(rail, X, Y + 0.506, Z, 0.079, 0.063, 1.17, 6);
        g.pillar(m.base, X, Y + 0.087, Z, 0.113, 0.109, 0.189, 6);
        for (const y of [0.31, 1.07])
          g.tube(rail, [place(q, side * x, y), place(p, side * x, y)], y > 0.6 ? 0.056 : 0.035, 5);
        if (sea) {
          const mid = path[(i + from) >> 1];
          g.tube(
            rail,
            [
              place(q, side * x, 0.54),
              place(mid, side * x, 0.44 + 0.42 * rand()),
              place(p, side * x, 0.73),
            ],
            0.032,
            4,
          );
          g.tube(rail, [place(mid, side * x, 0.44), place(mid, side * x, 1.08)], 0.035, 4);
        }
      }
      if (p.id && p.s > 18 && path.at(-1).s - p.s > 12) {
        const [x, y, z] = place(p, p.w + 0.07);
        g.at(x, y, z, p.angle + PI, () => {
          g.box(m.frame, 0, 0.77, 0, 0.147, 1.7, 0.14);
          plaque(g, m, p.label, 0, 1.51, 0, 1.61, 0.47);
          g.box(m.cap, 0, 1.821, 0, 1.89, 0.105, 0.35);
        });
      }
    }
    g.flush(title + ' · 仿枝栏杆与里程牌');
  }

  for (const [id, w, d] of [
    ['altar', 75, 78],
    ['square', 28, 29],
    ['view', 19, 18],
    ['look', 16, 13],
    ['grotto', 16, 21],
    ['pier', 21, 16],
  ])
    terrace(g, m, positions[id], w, d, id === 'grotto' ? 11 : 3.6);
  function house(name, x, y, z, angle, w, d, H, secondary = false) {
    g.at(x, y, z, angle, () => {
      g.box(m.base, 0, -1.82, 0, w + 2.6, 4, d + 1.6);
      g.box(m.plaster, 0, H * 0.5, 0, w, H, d);
      let n = Math.max(3, Math.floor(w / 2.9) | 1);
      for (let i = 0; i < n; i++) {
        const X = ((i + 0.5) / n - 0.5) * w;
        g.box(m.timber, X, H * 0.47, d * 0.5 + 0.04, w / n - 0.26, H * 0.84, 0.14);
        g.box(m.glass, X, H * 0.51, d * 0.5 + 0.13, w / n - 0.53, H * 0.43, 0.045);
        for (let j = 1; j < 9; j++)
          g.box(
            m.lacquer,
            X + (j / 9 - 0.5) * (w / n - 0.53),
            H * 0.51,
            d * 0.5 + 0.16,
            0.043,
            H * 0.46,
            0.04,
          );
        for (let j = 0; j < 6; j++)
          g.box(m.frame, X, H * (0.29 + j * 0.089), d * 0.5 + 0.17, w / n - 0.56, 0.044, 0.04);
      }
      for (let i = 0; i <= n; i++) {
        const X = (i / n - 0.5) * w;
        g.pillar(m.lacquer, X, H * 0.5, d * 0.5 + 0.76, 0.145, 0.139, H);
        g.pillar(m.stoneRail, X, 0.28, d * 0.5 + 0.76, 0.252, 0.24, 0.31);
      }
      g.box(m.timber, 0, H - 0.13, d * 0.5 + 0.76, w + 0.61, 0.33, 0.47);
      roof(g, m, w + 2.9, d + 3.71, H, secondary ? 2.74 : 1.74);
      if (secondary) {
        g.box(m.frame, 0, H + 1.31, 0, w - 4, 2.85, d - 3);
        for (const s of sides) g.box(m.lacquer, 0, H + 2.41, s * (d - 3) * 0.5, w - 3, 0.61, 0.31);
        roof(g, m, w + 1, d + 1.8, H + 2.61, 3.66);
      }
      if (name) plaque(g, m, name, 0, H - 0.56, d * 0.5 + 1.14, 4.11, 1.03);
    });
  }
  house('祖师殿', 1760, 26, 2403, 0, 26, 15, 6.88, true);
  for (const s of sides) {
    house('', 1760 + 28 * s, 26, 2440, -s * PI * 0.5, 28, 8.1, 4.18);
    house('', 1760 + 26 * s, 26, 2415, 0, 9, 8, 5.21, true);
    g.at(1760 + 19 * s, 26, 2470, 0, () => {
      g.box(m.plaster, 0, 1.62, 0, 21, 3.41, 0.66);
      roof(g, m, 21.7, 1.39, 3.24, 0.54);
    });
  }
  g.at(1760, 26, 2470, 0, () => {
    inn(g, m, '正一观', 17.6, 8.3, 5.91, lights);
    for (const side of sides) {
      g.box(m.lacquer, side * 3.41, 2.85, 4.32, 1.69, 5.52, 0.32);
      g.box(m.frame, side * 3.25, 2.85, 4.502, 0.67, 4.78, 0.085);
      g.panel(
        m.lettering(side < 0 ? '道法自然' : '上善若水', 'plaque', true),
        side * 3.25,
        2.82,
        4.551,
        0.62,
        3.91,
      );
      g.box(m.lacquer, side * 6.56, 2.49, 4.21, 1.79, 4.96, 0.22);
      for (let j = 0; j < 9; j++)
        for (let k = 0; k < 3; k++)
          g.oval(
            m.brass,
            side * (5.97 + k * 0.55),
            0.71 + j * 0.452,
            4.36,
            0.066,
            0.066,
            0.051,
            0,
            6,
            4,
          );
      for (const x of [2.33, 5.34]) g.pillar(m.lacquer, x * side, 2.97, 4.42, 0.237, 0.203, 5.92);
      for (let i = 0; i < 6; i++)
        g.box(m.frame, side * (0.38 + i * 0.77), 5.02, 4.22, 0.07, 0.49, 0.131, 0.57);
      g.at(side * 5.76, 0, 7.5, 0, () => {
        g.box(m.stoneRail, 0, 0.49, 0, 1.42, 1, 1.64);
        g.box(m.base, 0, 0.71, 0, 1.51, 0.16, 1.73);
        g.oval(m.stoneRail, 0, 1.57, -0.09, 0.49, 0.67, 0.667);
        g.oval(m.stoneRail, 0, 2.109, 0.14, 0.553, 0.564, 0.49);
        for (let i = 0; i < 14; i++) {
          const a = (i * PI) / 7;
          g.oval(m.stoneRail, 0.518 * cos(a), 2.126 + 0.512 * sin(a), 0.049, 0.192, 0.192, 0.248);
        }
        for (const d of sides) {
          g.oval(m.frame, d * 0.19, 2.171, 0.619, 0.049, 0.052, 0.047);
          g.pillar(m.stoneRail, d * 0.24, 1.32, 0.329, 0.172, 0.137, 0.726);
          g.oval(m.stoneRail, d * 0.24, 1.077, 0.42, 0.174, 0.109, 0.234);
        }
        g.oval(m.stoneRail, 0, 2, 0.615, 0.327, 0.151, 0.15);
        g.oval(m.base, 0, 2.082, 0.697, 0.128, 0.068, 0.096);
      });
    }
    g.box(m.base, 0, -1.65, 16.01, 22.1, 1.64, 8.08);
    for (let i = -7; i <= 7; i++)
      g.box(m.paving[(i + 8) % 4], i * 1.46, -0.836, 16.01, 1.45, 0.077, 8.08);
  });
  for (const side of sides)
    for (let i = 0; i < 9; i++) {
      const z = -187 + i * 2.1;
      const X = 79 + side * 7.38;
      g.pillar(m.stoneRail, X, 13.54, z, 0.119, 0.101, 1.26);
      g.oval(m.stoneRail, X, 14.18, z, 0.159, 0.161, 0.159);
      if (i < 8)
        for (const h of [13.41, 14.047]) g.box(m.stoneRail, X, h, z + 1.05, 0.121, 0.121, 2.1);
      for (let j = 0; j < 5; j++)
        g.box(m.base, X + side * 0.41, 10.38 + 0.519 * j, z, 1.22, 0.493, 2.078);
    }
  for (const s of sides)
    g.at(1760 + 8.9 * s, 26, 2428, 0, () => {
      g.turn(m.iron, [
        [0.01, 0],
        [0.7, 0],
        [0.69, 0.18],
        [0.4, 0.23],
        [0.29, 0.99],
        [0.82, 1.24],
        [0.8, 1.57],
        [0.59, 1.64],
        [0.01, 1.61],
      ]);
      for (let i = -2; i <= 2; i++) g.pillar(m.lacquer, i * 0.18, 2.1, 0.057, 0.017, 0.018, 1);
    });
  g.at(79, 13, -179, 0, () => {
    inn(g, m, '仙水岩', 10, 8.6, 4.35, lights);
    roof(g, m, 9, 8, 7.23, 2.67);
    g.box(m.frame, 0, 5.64, 0, 6.51, 3.21, 5.58);
    for (const k of sides)
      for (let i = -2; i <= 2; i++) g.pillar(m.lacquer, k * 3.76, 5.82, i * 1.62, 0.11, 0.11, 2.98);
    plaque(g, m, '临江阁', 0, 6.52, 3.48, 3.54, 0.88);
  });
  for (const [id, label] of [
    ['pier', '泸溪河'],
    ['square', '无蚊村'],
    ['look', '象鼻山'],
    ['gate', ''],
  ]) {
    if (!label) continue;
    const p = positions[id];
    g.at(p.x, p.y, p.z, p.angle + PI * 0.5, () => inn(g, m, label, 7.1, 6, 3.45, lights));
  }
  for (let i = 1; i < 17; i++) {
    const x = 303 + i * 7.9 + Math.sin(i * 0.62) * 3,
      z = 994 + (x - 360) * 1.64 + Math.cos(i * 0.84) * 8;
    const s = i % 2 ? -1 : 1;
    house('', x + s * 29, 17.71, z, -s * PI * 0.5 + 0.39, 11, 8.7, 4.2 + rand() * 1.71);
  }
  for (const [x, z] of [
    [1326, 2462],
    [241, -305],
    [61, -220],
  ])
    for (const side of sides) {
      g.at(x, 9, z + side * 4.38, 0, () => {
        for (let i = -2; i <= 2; i++) g.pillar(m.pine, i * 4, 0.21, 0, 0.186, 0.174, 6.2, 8);
        g.box(m.timber, 0, 1.39, 0, 17, 0.32, 2);
      });
    }
  g.flush('正一观 · 泸溪河畔');
}
