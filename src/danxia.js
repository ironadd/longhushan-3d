import * as T from 'three';
import { noise, smooth, clamp, seedRandom } from './height.js';
import { sides, TAU } from './geometry.js';
import { channel, nearby, place, nose } from './plan.js';
const { sin, cos, max, min, abs, PI, hypot } = Math;
const signed = (a, k) => Math.sign(a) * abs(a) ** k;
const blend = (a, b, t) => a + (b - a) * t;
export function sculpt(g, m, plants, obstacles, height) {
  const rand = seedRandom(8123);
  function spire(
    x,
    y,
    z,
    profile,
    {
      quality = 0,
      front = 0,
      power = 0.77,
      rough = 0.079,
      coat = m.rock,
      trees = 0,
      brush = 0,
      exclude = false,
      woods = 0,
    } = {},
  ) {
    const phi = rand() * 25,
      ca = cos(front),
      sa = sin(front);
    const a = quality === 2 ? 88 : quality ? 40 : 21,
      b = quality === 2 ? 222 : quality ? 64 : 28;
    const bottom = profile[0][0],
      top = profile.at(-1)[0];
    const radii = profile.map((p) => p[2] + p[3]);
    const diameter = radii.reduce((a, b) => a + b, 0) / profile.length;
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    const f = (u, t) => {
      const h = blend(bottom, top, t);
      let i = 1;
      while (i < profile.length - 1 && profile[i][0] < h) i++;
      const p = profile[i - 1],
        q = profile[i],
        v = clamp((h - p[0]) / (q[0] - p[0]));
      const s = (k) => blend(p[k] ?? 0, q[k] ?? 0, v * 0.76 + 0.24 * smooth(0, 1, v));
      const angle = TAU * u,
        du = cos(angle),
        dv = sin(angle);
      const l = phi + du * 2.1 + kink(h, phi),
        r = dv * 2.35 + phi - h * 0.006;
      const layer = noise(l + h * 0.044, r + h * 0.015);
      const joint = Math.abs(noise(l * 1.91, r * 2.14));
      const blocks = 1 - smooth(0.014, 0.137, joint);
      const grain = noise(phi + h * 0.26 + du * 16, dv * 15 - h * 0.07);
      const beds = abs(noise(phi + du * 0.72 + h * 0.001, dv * 0.24 + h * 0.086));
      const ridge =
        1 +
        rough *
          (noise(l, r) * 1.11 +
            layer * 0.47 +
            grain * 0.37 -
            blocks * 0.88 -
            (1 - smooth(0.012, 0.092, beds)) * 0.61);
      const side = s(1) + s(2) * signed(du, power) * ridge;
      const depth = s(4) + s(3) * signed(dv, power) * ridge;
      const X = x + ca * depth + sa * side,
        Z = z + ca * side - sa * depth;
      const H = y + h + min(top - h, diameter) * rough * (0.15 * grain + 0.22 * layer);
      const foot = t < 0.53 ? min(0, height(X, Z) - y - bottom - 16) * (1 - smooth(0, 0.53, t)) : 0;
      const dome = smooth(0.46, 1, t) * min(diameter * 0.121, (top - bottom) * 0.139);
      const crest =
        dome * (noise(0.015 * X, 0.021 * Z) * 0.79 - 0.22 * dv + 0.07 * du) * min(1, s(2) / 7);
      return [X, H + foot + crest, Z];
    };
    g.sheet(
      coat,
      a,
      b,
      (u, v) => {
        const p = f(u, v);
        if (v > 0.05) {
          minX = min(minX, p[0]);
          maxX = max(maxX, p[0]);
          minZ = min(minZ, p[2]);
          maxZ = max(maxZ, p[2]);
        }
        return p;
      },
      max(1, Math.round((PI * diameter) / 18)),
      (top - bottom) / 17,
    );
    if (!exclude) obstacles.push([minX, minZ, maxX, maxZ, y + top]);
    for (let i = 0; i < trees + brush; i++) {
      const pine = i < trees,
        u = Math.floor(rand() * a) / a,
        v = Math.round(b * (pine ? 0.955 + rand() * 0.044 : 0.24 + rand() * 0.73)) / b;
      const [X, H, Z] = f(u, v);
      if ((nearby(X, Z)?.d ?? 49) < 6 || H < height(X, Z) - 1) continue;
      const d = 1.3 + 2.1 * rand();
      if (pine) plants.tree(X, H - 0.21, Z, 3.6 + 4.5 * rand(), true, quality ? 'rock' : false);
      else
        for (let j = 0; j < 4; j++) {
          const [x0, y0, z0] = f((u + (j % 2) / a) % 1, max(0.02, v - Math.floor(j / 2) / b));
          plants.clump(x0, y0, z0, d * 1.37, d * 0.72, d * 1.39, true, 0.89 + rand() * 0.38);
        }
    }
    const blendRand = seedRandom(Math.round(5331 + x * 16 + z));
    for (let i = 0; i < woods; i++) {
      const u = Math.round(blendRand() * a) / a,
        t = max(
          0.64,
          min(0.987, 0.923 + 0.116 * (blendRand() - 0.34) + 0.065 * noise(u * 18, x / 78)),
        );
      const [X, Y, Z] = f(u, Math.round(t * b) / b);
      if ((nearby(X, Z)?.d ?? 49) < 7 || Y < height(X, Z) - 0.7) continue;
      const r = 3.4 + blendRand() * 5.8;
      plants.clump(X, Y + 0.39, Z, r * 1.25, 0.74 * r, r * 1.28, false, 0.82 + blendRand() * 0.66);
    }
    return f;
  }
  function kink(h, seed) {
    return 0.09 * sin(seed + h * 0.083) + 0.034 * sin(seed * 3 + h * 0.31);
  }
  function tor(x, z, H, r, d, lean = 0, opts = {}) {
    const ground = height(x, z),
      size = max(8, H - ground),
      bottom = min(ground - 14, H - 42);
    const x0 = rand() * 0.17,
      shift = (rand() - 0.5) * 0.32;
    const p = [
      [bottom - H, -lean, 1.46, 1.26],
      [-size * 0.73, -lean * 0.81, 1.12 + shift, 1.14],
      [-size * 0.49, -lean * 0.65, 1.023, 1 + shift * 0.56],
      [-size * 0.37, -lean * 0.34, 0.969 - shift * 0.55, 0.93],
      [-size * 0.246, -lean * 0.14, 0.936, 0.881 + shift * 0.63],
      [-size * (0.148 + x0 * 0.23), 0, 0.825, 0.775],
      [-size * 0.072, lean * 0.11, 0.613 - x0 * 0.62, 0.526],
      [-size * 0.021, lean * 0.167, 0.336, 0.292],
      [0, lean * 0.25, 0.001, 0.001],
    ];
    spire(
      x,
      H,
      z,
      p.map(([y, s, u, v]) => [y, s, r * u, d * v, lean * v * 0.29]),
      { woods: H > 85 ? 368 : 22, ...opts },
    );
  }

  // Weathering follows both the near-horizontal bedding and steep joints.
  // The slots in the western wall are recessed with a superelliptic profile.
  // Each burial niche is a distinct depth field cut into the same stone mesh.
  const holes = [
    [-191, 64, 4, 2],
    [-179, 52, 10.3, 2.35],
    [-169, 71, 4.2, 2],
    [-121, 42, 7.1, 2.38],
    [-94, 38, 5, 1.9],
    [-83, 62, 12, 2.17],
    [-62, 72, 4, 1.67],
    [-44, 45, 6, 2],
    [-22, 37, 6, 1.98],
    [7, 72, 8, 2],
    [21, 55, 3.8, 1.8],
    [46, 45, 12, 2],
    [75, 37, 5, 2],
    [148, 36, 4, 1.6],
  ];
  for (let i = 0; i < 39; i++) {
    const z = -207 + rand() * 424,
      y = 18 + rand() * 56;
    if (holes.every(([Z, Y, w, h]) => abs(Z - z) > w + 3 || abs(Y - y) > h + 2))
      holes.push([z, y, 1.15 + rand() * 3.2, 0.48 + rand() * 0.71]);
  }
  function summit(z) {
    const dome = (u, v, r) => v * Math.sqrt(max(0, 1 - ((z - u) / r) ** 2));
    const peaks = max(
      dome(-134, 104, 113),
      dome(-36, 83, 118),
      dome(61, 78, 94),
      dome(179, 71, 79),
      dome(218, 41, 54),
    );
    return 19 + peaks + 5.9 * noise(z / 49, 42) + 1.38 * noise(z / 8, 121);
  }
  function face(z, h) {
    const Z = z + 0.196 * h,
      band = h - z * 0.072 + 1.24 * noise(z / 48, h / 37),
      join = noise(Z / 24, h / 82),
      joint = 1 - smooth(0.002, 0.064, abs(join));
    let cut = 0;
    for (const [z0, y, w, d] of holes) {
      if (abs(z - z0) > w * 1.2) continue;
      const r = (abs((z - z0) / w) ** 3.8 + abs((h - y - (z - z0) * 0.069) / d) ** 3.4) ** 0.27;
      cut = max(cut, 1 - smooth(0.62, 1.06, r));
    }
    const notch = 1 - smooth(0.024, 0.095, abs(noise(z / 63, band / 9)));
    const water = 1 - smooth(9, 21, h),
      cap = smooth(0.69, 1.03, h / summit(z));
    const seam =
      noise(Z / 27, h / 83) * 2.26 + noise(Z / 8, h / 19) * 0.47 + noise(z / 2.6, h / 2.4) * 0.32;
    const temple = 1 - smooth(0, 1, hypot((z + 178) / 24, (h - 15) / 21));
    const relief =
      59 +
      11.95 * noise(z / 66, h / 143) +
      7 * noise(z / 117, 3) +
      6 * sin(z / 101 + 0.21) -
      5 * water -
      31 * cap * cap +
      seam -
      joint * 1.93 -
      0.84 * notch +
      noise(z / 16, band / 3) * 0.31;
    const edge = 1 - smooth(195, 266, abs(z));
    const floor = abs(h - 36),
      gully = z + 147 - Math.pow(floor, 0.83) * 0.22;
    const fairy = 1 - smooth(0.08, 1, Math.pow(abs(gully / 6.4), 1.21) + (floor / 31) ** 2);
    const x = blend(-87, relief, edge) - 5.4 * cut - temple * 9 - 10.4 * fairy;
    return [x, h, z];
  }
  const wall = m.rock.clone();
  wall.color.set(0xf6ac87);
  wall.name = '红砂岩 · 仙水岩';
  wall.vertexColors = true;
  const surface = (u, v) => {
    const z = 270 - u * 540;
    return face(z, 1 + (summit(z) - 1) * v);
  };
  const ridge = (u, v) => {
    const [X, H, Z] = surface(u, 1);
    return [
      X - 186 * v,
      H + v * (noise(Z / 39, 8 * v) * 9 + noise(Z / 14, 11 * v) * 3) - 135 * smooth(0.22, 1, v),
      Z,
    ];
  };
  g.sheet(wall, 896, 178, surface, 22.41, 5);
  g.sheet(wall, 896, 45, ridge, 22.41, 8.25);
  for (const u of [0, 1])
    g.sheet(
      wall,
      45,
      24,
      (v, t) => {
        const p = ridge(u, v);
        p[1] = blend(0, p[1], t);
        return p;
      },
      7,
      5,
    );
  g.flush('仙水岩 · 洞穴崖墓', (geo, material) => {
    if (material !== wall) return;
    const p = geo.attributes.position,
      colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i),
        y = p.getY(i),
        x = p.getX(i),
        u = z + 0.037 * y;
      const run =
        noise(u / 16, y / 47) * 0.32 + noise(u / 5, y / 41) * 0.19 + noise(u / 1.72, y / 24) * 0.14;
      const wet = smooth(0.391, 0.79, y / summit(z) + run * 0.71);
      const tide = 1 - smooth(11, 21, y + noise(z / 7, y / 23) * 1.7);
      let occlusion = 1;
      for (const [Z, Y, a, b] of holes)
        if (abs(Z - z) < a * 1.3)
          occlusion = min(
            occlusion,
            0.154 + 0.846 * smooth(0.65, 1, hypot((Z - z) / a, (Y - y - (Z - z) * 0.069) / b)),
          );
      const value =
        occlusion *
        (0.86 + noise(z / 52, (y - z * 0.065) / 7) * 0.138 + run * 0.23) *
        (1 - 0.58 * tide);
      colors.set(
        [value * (1 - 0.85 * wet), value * (0.898 - 0.513 * wet), value * (0.833 - 0.46 * wet)],
        3 * i,
      );
    }
    geo.setAttribute(
      'color',
      new T.BufferAttribute(
        colors.map((v) => clamp(v)),
        3,
      ),
    );
  });
  for (let j = 0; j < 56; j++) {
    const u = j / 56,
      d = surface(u, 0.34),
      r = surface(u, 1);
    obstacles.push([-131, min(d[2], r[2]) - 9, d[0] + 6, d[2] + 9, r[1]]);
  }
  const scatter = seedRandom(712808);
  for (let j = 0; j < 7700; j++) {
    const u = Math.round(scatter() * 896) / 896,
      v = scatter() ** 2 * 0.22;
    const tip = 0.88 + scatter() * 0.12 + 0.09 * noise(u * 18, 13);
    const [x, y, z] = j % 4 === 0 ? ridge(u, v) : surface(u, Math.min(0.999, Math.max(0.71, tip)));
    if (j % 37 === 0) plants.tree(x, y - 0.39, z, 3.2 + scatter() * 6.2, j % 5 === 0, 'rock');
    const d = scatter() * 3.2 + 1.6;
    plants.clump(
      x - 0.17,
      y + 0.14,
      z,
      d * 1.76,
      d * 0.937,
      d * 1.79,
      false,
      0.96 + scatter() * 0.82,
    );
    if (j % 8 === 0) {
      const [X, H, Z] = surface(u, 0.57 + scatter() * 0.3);
      const h = noise(u * 39, 33);
      if (h > 0.13) plants.clump(X, H, Z, d * 0.85, d * 0.74, d * 0.92, false, 1.29);
    }
  }
  g.flush('丹崖绿冠');
  for (const [z, y, w, d] of holes.slice(0, 14)) {
    const [X] = face(z, y);
    for (const s of w > 7 ? [-1, 1] : [0]) {
      const a = z + s * 2.42,
        x = face(a, y)[0] + 3.88;
      g.at(x, y - d * 0.54 + s * 0.18, a, PI / 2, () => {
        for (const i of sides) {
          g.tube(
            m.pine,
            [
              [i * 0.94, -0.21, -5.4],
              [i * 0.94, -0.21, 0.78],
            ],
            [0.17, 0.123],
            9,
          );
          g.tube(
            m.pine,
            [
              [i * 0.94, -1.1, -1.38],
              [i * 0.94, -0.21, 0.32],
            ],
            0.102,
            8,
          );
          g.oval(m.frame, i * 0.94, -0.21, 0.784, 0.123, 0.12, 0.012, 0, 9, 5);
        }
        g.sheet(
          m.pine,
          24,
          14,
          (u, v) => {
            const x = 2 * u - 1,
              a = v * PI,
              bend = 0.118 * x * x;
            return [1.59 * x, 0.405 - 0.533 * sin(a) + bend, 0.487 * cos(a) * (1 - 0.13 * x * x)];
          },
          1.73,
          0.94,
        );
        g.box(m.frame, 0, 0.348, 0, 3.07, 0.102, 0.918);
        g.sheet(
          m.pineLight,
          14,
          9,
          (u, v) => [
            (u - 0.5) * 3.25,
            0.392 + 0.35 * sin(v * PI) + 0.134 * (u * 2 - 1) ** 2,
            cos(v * PI) * 0.491 * (1 - 0.12 * (2 * u - 1) ** 2),
          ],
          1.9,
          1,
        );
        for (const dir of sides) {
          g.oval(m.pine, dir * 1.589, 0.476, 0, 0.067, 0.389, 0.428, 0, 14, 10);
          g.tube(
            m.frame,
            Array.from({ length: 21 }, (_, i) => [
              dir * 1.13,
              0.32 + 0.427 * sin(i * PI * 0.1),
              0.487 * cos(i * PI * 0.1),
            ]),
            0.032,
            6,
          );

          g.box(m.iron, dir * 1.13, -0.162, 0, 0.072, 0.014, 0.89);
          for (const k of sides) g.box(m.iron, dir * 1.13, 0.143, k * 0.439, 0.076, 0.604, 0.017);
        }
      });
    }
  }
  g.flush('古越崖墓 · 船棺与搁木');

  // Elephant trunk. The section follows the tangent, leaving real daylight
  // between the projecting arch and the sloping rock under its tip.
  const trunk = m.edge.clone();
  trunk.color.set(0x7f6357);
  trunk.name = '节理面 · 象鼻';
  const path = new T.CatmullRomCurve3(
    [
      [996, 105, -1334],
      [1036, 134, -1333],
      [1052, 133, -1332],
      [1064, 123, -1332],
      [1077, 104, -1330],
      [1081, 89, -1330],
      [1084, 69, -1330],
      [1093, 35, -1330],
    ].map((p) => new T.Vector3(...p)),
  );
  const elephant = (u, v) => {
    const a = TAU * u,
      p = path.getPoint(v),
      t = path.getTangent(v);
    const cx = cos(a),
      sx = sin(a),
      joint = abs(noise(2.3 * cx + v * 1.3, v * 4.61 + sx * 0.67));
    const bed = abs(noise(v * 23 + 0.55 * sx, 0.29 * cx + sx));
    const offset =
      0.131 * noise(v * 8.8 + sx, cx * 2.29 + 1.78 * sx) +
      0.085 * noise(v * 22 + cx * 3, sx * 5 + v * 19) +
      0.038 * noise(sx * 17, v * 83);
    const d =
      (11.9 - 6.3 * v + 4 * (1 - smooth(0.19, 0.37, v)) + 9 * smooth(0.73, 1, v)) *
      (1 +
        offset -
        0.092 * (1 - smooth(0.02, 0.117, joint)) -
        0.054 * (1 - smooth(0.005, 0.101, bed)));
    const r = d * signed(cx, 0.64);
    return [
      p.x + t.y * r + 0.38 * noise(sx * 8, v * 36),
      p.y - t.x * r + 0.71 * noise(cx * 5, v * 29),
      p.z + 1.35 * d * signed(sx, 0.61),
    ];
  };
  g.sheet(trunk, 73, 151, elephant, 4, 6.6);
  obstacles.push([994, -1350, 1110, -1310, 151]);
  for (let i = 0; i < 960; i++) {
    const [x, y, z] = elephant(rand(), rand() * 0.95);
    const h = 1.2 + rand() * 1.9;
    if (y > 135 || i % 16 === 0 || (y < 86 && i % 4 === 0))
      plants.clump(x, y, z, h * 1.54, h * 0.66, h * 1.63);
  }
  spire(
    994,
    0,
    -1335,
    [
      [1, 0, 83, 115],
      [61, 0, 66, 99],
      [102, 0, 55, 54],
      [132, 0, 51, 41],
      [146, 0, 41, 37],
      [154, 0, 30, 28],
      [159, 0, 0.01, 0.01],
    ],
    { coat: m.edge, quality: 2, trees: 29, brush: 391, woods: 1681 },
  );
  tor(1084, -1337, 78, 44, 25, 2, { coat: m.edge, quality: 1, trees: 4, brush: 118, woods: 563 });
  tor(948, -1302, 132, 39, 42, 12, { quality: 2, trees: 15, brush: 147, woods: 1271 });
  tor(1213, -1414, 194, 17, 20, 1, { quality: 2, trees: 4, brush: 49 });
  tor(1191, -1452, 146, 42, 33, 5, { quality: 1, trees: 4, brush: 91 });
  g.flush('象鼻山 · 穿洞与象鼻', (geo, mat) => {
    if (![m.rock, trunk, m.edge].includes(mat)) return;
    const p = geo.attributes.position,
      colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        s = geo.attributes.normal.getY(i);
      const growth = smooth(
        -0.18,
        0.78,
        s * 0.74 + noise(x / 6, y / 7) * 0.35 + noise(x / 12, z / 11) * 0.47 + 0.1,
      );
      const tint = 0.78 + 0.31 * noise(x / 13, y / 21) + 0.27 * noise(z / 5, y / 30);
      colors.set(
        [tint * (1 - 0.61 * growth), tint * (1 + growth * 0.21), tint * (1 - 0.5 * growth)],
        3 * i,
      );
    }
    geo.setAttribute(
      'color',
      new T.BufferAttribute(
        colors.map((v) => clamp(v)),
        3,
      ),
    );
    mat.vertexColors = true;
  });
  m.rock = m.rock.clone();
  m.edge = m.edge.clone();
  m.rock.vertexColors = m.edge.vertexColors = false;

  for (const [j, [x, z, H, r, d]] of [
    [-103, 148, 85, 98, 73],
    [-163, -212, 96, 96, 84],
    [-119, -364, 87, 119, 88],
    [-138, 286, 81, 84, 82],
    [-198, 488, 85, 128, 95],
    [-43, 853, 145, 155, 79],
    [-78, 1124, 171, 129, 126],
    [53, 1291, 128, 97, 56],
    [171, 1491, 94, 109, 65],
    [87, 1751, 114, 116, 79],
    [216, 1923, 101, 141, 61],
    [576, 1733, 141, 112, 74],
    [545, 1667, 126, 73, 51],
    [610, 1904, 133, 77, 68],
    [493, 890, 115, 73, 51],
    [540, 477, 116, 136, 91],
    [558, 95, 123, 151, 88],
    [876, -815, 103, 81, 83],
    [1200, -957, 163, 101, 87],
    [1491, -1191, 216, 153, 71],
    [1118, -1693, 162, 124, 122],
    [636, -1424, 112, 113, 63],
    [1815, 2232, 89, 118, 101],
    [533, -412, 70, 44, 46],
    [565, -380, 82, 73, 81],
    [421, -753, 81, 58, 73],
    [466, -281, 68, 71, 62],
  ].entries())
    tor(x, z, H, r, d, rand() * 5, {
      quality: 1,
      trees: 7,
      brush: 139,
      coat: j % 4 ? m.rock : m.weathered,
    });
  spire(
    37,
    10,
    625,
    [
      [-11, 0, 26, 15],
      [6, 2, 14, 8],
      [17, 1, 11, 8],
      [20, 2, 19, 17],
      [22, 3, 22, 22],
      [27, 3, 20, 17],
      [33, 2, 0.01, 0.01],
    ],
    { quality: 2, trees: 4, brush: 28 },
  );
  tor(126, 910, 28, 31, 24, 1, { quality: 1, brush: 18 });
  tor(152, 890, 23, 9, 8, 1, { quality: 1 });
  g.flush('泸溪河 · 蘑菇石与丹霞峰林');
}
