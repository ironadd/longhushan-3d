import { canopy as crown, crownMaterial } from './canopy.js';
import * as T from 'three';
import { noise, seedRandom, smooth } from './height.js';
import { levelAt } from './terrain.js';
import { sections, nearby, place, channel, afloat } from './plan.js';
import { TAU } from './geometry.js';

// Generate dense clusters of leaves. No photograph is embedded in the canopy.
function leafMap(sprig = false) {
  if (typeof document === 'undefined') return null;
  const image = document.createElement('canvas');
  image.width = image.height = 512;
  const ctx = image.getContext('2d'),
    rand = seedRandom(sprig ? 136 : 261);
  const fans = sprig ? 41 : 96;
  for (let i = 0; i < fans; i++) {
    const a = i * 2.39996,
      r = Math.sqrt(rand());
    const u = 251 + 190 * r * Math.cos(a),
      v = 246 + 173 * r * Math.sin(a);
    const t = i / fans;
    if (i < 25) {
      ctx.beginPath();
      ctx.moveTo(256, 480);
      ctx.quadraticCurveTo(252, 350, u, v);
      ctx.lineWidth = 4.6 * (1 - t);
      ctx.strokeStyle = '#564733';
      ctx.stroke();
    }
    const radius = (31 + rand() * 52) * (1 - 0.23 * r);
    const hue = (sprig ? 131 : 78) + rand() * 29;
    for (let j = 0; j < 154; j++) {
      const angle = j * 2.39996,
        b = radius * Math.sqrt(rand());
      const dx = b * Math.cos(angle),
        dy = (sprig ? 0.54 : 1) * b * Math.sin(angle);
      const tone = 17 + 23 * t + 11 * rand() - dy * 0.18 + (v < 214 ? 5 : 0);
      ctx.fillStyle = 'hsl(' + hue + ', ' + (27 + rand() * 30) + '%, ' + tone + '%)';
      ctx.beginPath();
      ctx.ellipse(u + dx, v + dy, 4 + rand() * 9, 2 + rand() * 3, angle, 0, TAU);
      ctx.fill();
    }
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
// Three intersecting, slightly bowed sprays. Radial normals preserve the
// foliage's spherical lighting as the visitor moves around an outcrop.
function canopy() {
  const g = new T.BufferGeometry(),
    p = [],
    n = [],
    uv = [],
    index = [];
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3,
      c = Math.cos(a),
      s = Math.sin(a),
      b = p.length / 3;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const u = i - 0.5,
          v = j - 0.5;
        const x = k === 2 ? u : c * u,
          y = k === 2 ? 0.09 + v * 0.33 : v,
          z = k === 2 ? v : s * u;
        p.push(x, y, z);
        n.push(...new T.Vector3(x, y + 0.23, z).normalize().toArray());
        uv.push(i, j);
      }
    index.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}
const canopies = new WeakMap();
export function vegetation(scene, height, g, m, obstacles) {
  const rows = [];
  canopies.set(scene, rows);
  const rand = seedRandom(2203),
    twigs = seedRandom(6201);
  const foliage = leafMap(false);
  const sprays = new T.MeshStandardMaterial({
    name: '复叶 · 叶缘',
    color: 0x9aaf76,
    map: foliage,
    alphaTest: 0.59,
    roughness: 0.96,
    side: T.DoubleSide,
  });
  // A second canopy layer belongs to the individual branch tips. The
  // solid interiors and irregular leaf margins share the same attachment.
  function tuft(X, Y, Z, r, conifer) {
    const w = r * (1 + twigs() * 0.51),
      h = r * (conifer ? 0.39 : 0.86);
    clump(X, Y, Z, w * 1.36, h * 1.04, w * 1.26, conifer, 1.1 + twigs() * 0.51);
    for (let j = 0; j < 3; j++) {
      const angle = j * 2.097 + twigs() * 0.43,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const depth = h * 0.49 + twigs() * h * 0.27,
        L = w * (0.51 + twigs() * 0.41);
      const a = [X - L * c, Y - depth * 0.31, Z - L * s],
        b = [X + L * c, Y - depth * 0.31, Z + L * s];
      const up = (q) => [q[0] + s * L * 0.43, q[1] + depth, q[2] - c * L * 0.43];
      g.quad(sprays, a, b, up(b), up(a));
    }
  }

  function clump(x, y, z, w, h, d = w, conifer = false, tone = 1) {
    rows.push({ x, y, z, w, h, d, conifer, tone, angle: rand() * TAU });
  }
  function tree(x, y, z, H, conifer = false, rooted = false) {
    const detailed = rooted === 'rock' || rooted === 'grove';
    const w = H * (conifer ? 0.89 : 0.92),
      a = TAU * rand();
    const L = H * (0.05 + 0.13 * rand());
    const top = [x + L * Math.cos(a), y + H * 0.87, z + L * Math.sin(a)];
    const trunk = [
      [x, y - 0.55, z],
      [x - L * 0.3, y + 0.33 * H, z + L * 0.18],
      [x + 0.56 * L * Math.cos(a), y + 0.54 * H, z + 0.42 * L * Math.sin(a)],
      top,
    ];
    const b = H * (detailed ? 0.023 : 0.027);
    g.tube(m.pine, trunk, [b * 1.5, b, b * 0.77, b * 0.18], rooted ? 7 : 5);
    const count = detailed ? 9 : rooted ? 7 : 5;
    for (let j = 0; j < count; j++) {
      const u = j / (count - 1),
        direction = a + j * 2.39996 + rand() * 0.44;
      const radius = w * (0.27 + 0.13 * rand()) * (1 - 0.64 * u);
      const p = [
        x + radius * Math.cos(direction) + u * (top[0] - x),
        y + H * (0.54 + 0.33 * u),
        z + radius * Math.sin(direction) + u * (top[2] - z),
      ];
      const start = trunk[u < 0.4 ? 1 : 2];
      g.tube(
        m.pineLight,
        [
          start,
          [
            0.44 * start[0] + 0.56 * p[0],
            0.65 * start[1] + 0.35 * p[1],
            0.44 * start[2] + 0.56 * p[2],
          ],
          p,
        ],
        [b * 0.48, b * 0.32, 0.012],
        4,
      );
      if (detailed) {
        const r = H * (conifer ? 0.127 : 0.166);
        for (let k = 0; k < 4; k++) {
          const theta = direction + k * 1.571 + twigs() * 0.47;
          const tip = [
            p[0] + r * Math.cos(theta),
            p[1] + r * (0.18 + 0.6 * twigs()),
            p[2] + r * Math.sin(theta),
          ];
          const elbow = [
            p[0] + r * 0.53 * Math.cos(theta),
            p[1] + r * 0.08,
            p[2] + r * 0.37 * Math.sin(theta),
          ];
          g.tube(m.sap, [p, elbow, tip], [b * 0.24, b * 0.16, 0.011], 4);
          tuft(...tip, r * (0.87 + 0.62 * twigs()), conifer);
        }
      } else
        clump(
          ...p,
          w * (0.39 + rand() * 0.15),
          H * (conifer ? 0.16 : 0.31),
          w * 0.49,
          conifer,
          0.95 + 0.29 * u,
        );
    }
    if (rooted && rooted !== 'rock') {
      for (let j = 0; j < 5; j++) {
        const angle = a + j * 1.2566,
          c = Math.cos(angle),
          s = Math.sin(angle);
        const root = [[x, y + b * 1.8, z]];
        for (const d of [0.38, 0.9, 1.48]) {
          const X = x + d * c,
            Z = z + d * s,
            Y = levelAt(X, Z, height);
          root.push([X, Y + (d > 1 ? -0.13 : 0.038), Z]);
        }
        g.tube(m.pine, root, [b * 0.9, b * 0.49, b * 0.27, 0.025], 5);
      }
      obstacles.push([x - b, z - b, x + b, z + b, y + H * 0.65]);
    }
  }
  return {
    tree,
    clump,

    understory() {
      const choose = seedRandom(19418);

      for (const { path, zone } of sections) {
        if (afloat(zone) || zone === 'shrine') continue;
        for (let i = 1; i < path.length; i += 9) {
          const p = path[i],
            [x, , z] = place(p, (choose() < 0.5 ? -1 : 1) * (6.6 + choose() * 13));
          if ((nearby(x, z)?.d ?? 49) < 6.2 || reserve(x, z)) continue;
          const y = levelAt(x, z, height);
          if (y < 12) continue;
          tree(x, y, z, 4.6 + choose() * 6.3, choose() < 0.19, i % 4 === 1 ? 'grove' : true);
        }
        for (let j = 0; j < path.length; j += 2) {
          const p = path[j],
            [x, , z] = place(p, (choose() < 0.5 ? -1 : 1) * (3.2 + choose() * 3.1));
          if ((nearby(x, z)?.d ?? 49) < 2.9 || reserve(x, z)) continue;
          const y = levelAt(x, z, height);
          if (y < 10) continue;
          const d = 0.74 + choose() * 1.36;
          clump(x, y, z, d * 1.3, d, d * 1.4);
          if (j % 6 === 0)
            g.oval(m.weathered, x, y - 0.12, z, d * 0.61, d * 0.42, d * 0.53, choose() - 0.5, 6, 5);
        }
        g.flush('香樟林 · ' + path[0].label);
      }
      for (let i = 0; i < 1590; i++) {
        const z = -831 + choose() * 3200,
          c = channel(z),
          x = (i % 2 ? 1 : -1) * (c.w + choose() * 14 - 3) + c.x;
        if (reserve(x, z, true) || (nearby(x, z)?.d ?? 49) < 4) continue;
        const y = levelAt(x, z, height);
        if (y < 9.54 || y > 15 || i % 4 === 0) continue;
        const r = 0.21 + choose() ** 3 * 1.22;
        g.oval(
          i % 2 ? m.weathered : m.base,
          x,
          y,
          z,
          r * 0.96,
          0.63 * r,
          r * 1.24,
          choose() * 0.53,
          6,
          4,
        );
        if (y > 10 && i % 5 === 0)
          for (let j = 0; j < 11; j++) {
            let d = choose() * 1.26 + 0.26,
              X = x + choose(),
              Z = z + choose();
            g.tube(
              m.shrub,
              [
                [X, y - 0.13, Z],
                [X + d * 0.14, y + d * 0.82, Z + 0.13],
                [X + d * 0.23, y + d, Z + 0.16],
              ],
              [0.057, 0.032, 0.006],
              4,
            );
          }
      }
      for (let i = 0; i < 150; i++) {
        const X = 1760 + (choose() > 0.5 ? -1 : 1) * (9 + 1.28 * choose()),
          Z = 2421 + choose() * 40;
        if (i % 10 === 0) tree(X, 25.9, Z, 4.6 + choose() * 3.7, true, 'rock');
      }
      for (let j = 0; j < 440; j++) {
        let z = -860 + choose() * 1290;
        const { east, west } = channel(z),
          x = j % 2 ? east + 6 + choose() * 23 : west - 5 - choose() * 21;
        if (reserve(x, z) || (nearby(x, z)?.d ?? 49) < 7) continue;
        const y = levelAt(x, z, height);
        if (y < 10.5) continue;
        tree(x, y - 0.18, z, 3.9 + choose() * 7.3, choose() < 0.16, j % 13 === 0 ? 'grove' : false);
      }
      for (let j = 0; j < 46; j++) {
        const x = 1760 + (j % 2 ? 1 : -1) * (12 + choose() * 24),
          z = 2473 + choose() * 14;
        if ((nearby(x, z)?.d ?? 49) < 8) continue;
        tree(x, 25.87, z, 8 + choose() * 8, false, 'rock');
      }
      g.flush('泸溪河滩 · 卵石和芦荻');
    },
  };
}
function reserve(x, z, shore = false) {
  const c = channel(z);
  return (
    (!shore && Math.abs(x - c.x) < c.w + 5.5) ||
    (Math.abs(x - 1760) < 45 && Math.abs(z - 2442) < 47) ||
    (x > 150 && x < 311 && z > -320 && z < 120 && !shore) ||
    (x > 924 && x < 1141 && z > -1351 && z < -1194) ||
    (x > 274 && x < 478 && z > 880 && z < 1130) ||
    Math.hypot(x - 1372, z - 2462) < 15 ||
    Math.hypot(x - 968, z + 1052) < 12
  );
}
export function addFlora(scene, height) {
  const rows = canopies.get(scene) ?? [],
    rand = seedRandom(1232);
  const leafSprays = canopy(),
    mat = crownMaterial();
  const materials = [false, true].map(
    (sprig) =>
      new T.MeshLambertMaterial({
        name: sprig ? '崖松' : '栎林',
        map: leafMap(sprig),
        side: T.DoubleSide,
        alphaTest: 0.48,
        emissive: 0x081204,
      }),
  );

  function plant(x, z, h, w, standing = false) {
    if (reserve(x, z)) return;
    const p = nearby(x, z);
    if (p && p.d < 1.7 + p.w + 0.68 * w) return;
    const y = levelAt(x, z, height);
    // On steep slopes use overlapping smaller growth and bury the root
    // beyond the crown's lower plane, even where the local slope changes.
    if (y < 11.97) return;
    rows.push({
      x,
      y: standing ? y - 0.23 : y + 0.011 * h,
      standing,
      z,
      w,
      h: h * 0.79,
      d: w,
      conifer: rand() < (standing ? 0.76 : 0.28),
      tone: 0.62 + 0.42 * rand(),
      angle: rand() * TAU,
    });
  }

  for (const { path } of sections) {
    for (let j = 0; j < path.length; j += 4) {
      const p = path[j];
      for (const sign of [-1, 1]) {
        const [x, , z] = place(p, sign * (p.w + 2.8 + rand() * 19));
        const r = 2 + 3.6 * rand();
        plant(x, z, r * 0.7, r * 1.21);
        if (rand() < 0.33) plant(x - 2, z + 3, 5 + rand() * 7, r * 1.48, true);
      }
    }
  }
  // Contiguous forest belts on the ledges visible from each overlook.

  for (const [X, Z, dx, dz, count] of [
    [-113, 3, 236, 418, 2950],
    [404, -195, 151, 457, 1850],
    [656, -450, 243, 647, 2180],
    [901, -1245, 223, 114, 3290],
    [1164, -1350, 177, 194, 4700],
    [1391, -1243, 263, 316, 2410],
    [1760, 2441, 232, 215, 3600],
    [366, 977, 248, 394, 3400],
    [539, 1768, 237, 247, 1800],
    [9, 1158, 317, 638, 2800],
    [614, 863, 196, 481, 2020],
    [201, 1778, 182, 215, 1650],
    [456, 121, 194, 409, 1520],
    [932, 2401, 401, 234, 1700],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = X + dx * (rand() * 2 - 1),
        z = Z + dz * (rand() * 2 - 1);
      const q = noise(x / 19, z / 22) + noise(x / 62, z / 68);
      if (q < -0.75 && rand() < 0.75) continue;
      const r = 2.1 + rand() * 5.1;
      plant(x, z, r * 0.9, r * 1.31);
      if (i % 4 === 1) plant(x + 2, z + 3, 5 + rand() * 9, 3 + rand() * 5, true);
    }
  }
  for (let i = 0; i < 13500; i++) {
    const z = -1222 + rand() * (i % 3 ? 1721 : 3051),
      c = channel(z);
    const x = c.x + (i % 2 ? 1 : -1) * (c.w + 6 + rand() ** 1.65 * 116);
    const r = 4.5 + rand() * 7.6;
    if ((z < 218 && z > -231 && x < 82) || reserve(x, z) || (nearby(x, z)?.d ?? 49) < 6) continue;
    const y = levelAt(x, z, height);
    if (y < 10.21) continue;
    rows.push({
      x,
      y: y - 0.1,
      z,
      h: r * (i % 4 ? 0.78 : 1.29),
      w: r,
      d: 1.1 * r,
      standing: i % 4 === 0,
      conifer: i % 7 === 0,
      tone: 0.91 + rand() * 0.59,
      angle: rand() * TAU,
    });
  }
  const visible = [],
    groups = new Map(),
    obj = new T.Object3D(),
    tint = new T.Color();
  for (const row of rows) {
    const p = nearby(row.x, row.z);
    if (
      p &&
      p.d < 0.71 * Math.max(row.w, row.d) + 1.22 &&
      row.y - 0.56 * row.h < p.y + 2.15 &&
      row.y + 0.59 * row.h > p.y + 0.11
    )
      continue;
    const key = [
      +!!row.standing,
      Math.floor(row.x / 480),
      Math.floor(row.z / 480),
      +row.conifer,
    ].join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  for (const cluster of groups.values()) {
    const m = materials[+cluster[0].conifer];
    const inst = new T.InstancedMesh(
      crown(cluster.length + 994, cluster[0].conifer, cluster[0].standing),
      mat,
      cluster.length,
    );
    inst.name = m.name;
    inst.userData.flora = true;
    inst.receiveShadow = true;
    for (let i = 0; i < cluster.length; i++) {
      const { x, y, z, w, h, d, angle, tone } = cluster[i];
      obj.position.set(x, y, z);
      obj.rotation.y = angle;
      obj.scale.set(w, h, d);
      obj.updateMatrix();
      inst.setMatrixAt(i, obj.matrix);
      tint
        .setRGB(0.54 + rand() * 0.36, 0.67 + rand() * 0.22, 0.64 + rand() * 0.33)
        .multiplyScalar(tone);
      inst.setColorAt(i, tint);
    }
    scene.add(inst);
    // Close leaves soften the outer silhouette in WebGL. The packed GLB
    // preserves the solid crown beneath them, avoiding alpha sorting.
    if (typeof window !== 'undefined') {
      const leaves = new T.InstancedMesh(leafSprays, m, cluster.length);
      leaves.instanceMatrix = inst.instanceMatrix;
      leaves.instanceColor = inst.instanceColor;
      visible.push({ inst, leaves });
      leaves.name = m.name + ' · 叶簇';
      leaves.receiveShadow = true;
      scene.add(leaves);
    }
  }
  canopies.delete(scene);
  const season = (snow) => {
    mat.color.set(snow ? 0xadc2bb : 0x779751);
    materials.forEach((m) => m.color.set(snow ? 0x909e98 : 0xffffff));
  };
  season.focus = (position, high) => {
    for (const { inst, leaves } of visible) {
      if (!inst.boundingSphere) inst.computeBoundingSphere();
      const d = position.distanceTo(inst.boundingSphere.center);
      inst.visible = d < (high ? 1120 : 685);
      leaves.visible = d < (high ? 2750 : 1920);
    }
  };
  return season;
}
