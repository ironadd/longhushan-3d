import * as T from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { channel } from './plan.js';
import { seedRandom, noise } from './height.js';
import { workshop, sides } from './geometry.js';

function ripples(normals = false) {
  const n = 512,
    pixels = new Uint8Array(n * n * 4),
    rand = seedRandom(7484);
  const a = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = x / n,
        v = y / n,
        p = Math.PI * 2;
      const f = (k) => Math.sin(k * p);
      a[x + n * y] =
        f(8 * u + 5 * v + 0.66 * f(4 * v + 2 * u)) * 0.24 +
        f(6 * v + 2 * u + 0.49 * f(5 * v - 7 * u)) * 0.37 +
        f(21 * v - 6 * u + 0.92 * f(6 * u + 13 * v)) * 0.27 +
        f(53 * v + 10 * u + 1.29 * f(14 * u - 4 * v)) * 0.19 +
        f(93 * v - 29 * u + 1.61 * f(22 * u + 44 * v)) * 0.15 +
        (rand() - 0.5) * 0.27;
    }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = x + n * y;
      const dx = a[((x + 1) % n) + n * y] - a[i],
        dz = a[x + n * ((y + 1) % n)] - a[i];
      const lum = 184 + 14 * a[i] + 17 * dz;
      pixels.set(normals ? [128 + 82 * dx, 128 + 83 * dz, 249, 255] : [lum, lum, lum, 255], 4 * i);
    }
  const map = new T.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  if (!normals) map.colorSpace = T.SRGBColorSpace;
  return map;
}
function bamboo(g, m) {
  const pole = m.timber.clone();
  pole.name = '竹筏 · 毛竹';
  pole.color.set(0xb28d54);
  const ring = m.pineLight.clone();
  ring.name = '竹节';
  ring.color.set(0xc3ac75);
  const bird = new T.MeshStandardMaterial({ name: '鸬鹚羽', color: 0x1b2220, roughness: 0.49 });
  function birdAt(x, y, z, a) {
    g.at(x, y, z, a, () => {
      g.oval(bird, 0, 0.219, 0, 0.136, 0.141, 0.256);
      for (const s of sides) {
        g.oval(m.iron, s * 0.077, 0.216, -0.08, 0.071, 0.106, 0.219);
        g.oval(m.frame, s * 0.071, 0.025, 0.001, 0.047, 0.022, 0.095);
        g.tube(
          m.iron,
          [
            [s * 0.068, 0.019, 0.01],
            [s * 0.068, 0.16, -0.04],
          ],
          0.019,
          5,
        );
      }
      g.oval(m.stoneRail, 0, 0.509, 0.253, 0.043, 0.057, 0.047);
      g.oval(m.iron, 0, 0.378, 0.223, 0.059, 0.075, 0.053);
      g.oval(bird, 0, 0.17, -0.292, 0.089, 0.051, 0.146);
      g.tube(
        bird,
        [
          [0, 0.196, 0.126],
          [0, 0.372, 0.21],
          [0, 0.427, 0.188],
          [0, 0.558, 0.193],
        ],
        [0.102, 0.066, 0.051, 0.042],
        8,
        2,
      );
      g.oval(bird, 0, 0.567, 0.224, 0.066, 0.061, 0.104);
      g.oval(m.brass, 0, 0.557, 0.342, 0.033, 0.025, 0.077);
      for (const s of sides) g.oval(m.brass, s * 0.057, 0.579, 0.242, 0.008, 0.009, 0.011);
    });
  }
  return function raft(fishing, ride = false) {
    const k = fishing ? 3 : 7;
    for (let i = -k; i <= k; i++) {
      const x = i * 0.151;
      g.tube(
        pole,
        [
          [x, 0.191, -4.6],
          [x, 0.07, -3.89],
          [x, 0.06, -3.1],
          [x, 0.06, 2.74],
          [x, 0.097, 3.71],
          [x, 0.26, 4.19],
        ],
        [0.068, 0.078, 0.079, 0.08, 0.075, 0.058],
        7,
      );
      for (let j = -4; j <= 4; j++)
        g.tube(
          j % 3 === 0 ? m.frame : ring,
          [
            [x, 0.06, j * 0.74],
            [x, 0.06, j * 0.74 + 0.043],
          ],
          0.082,
          7,
        );
    }
    for (const z of [-2.6, 2.61])
      for (const side of sides)
        for (let j = 0; j < 4; j++)
          g.tube(
            m.frame,
            [
              [side * (k + 0.53) * 0.151, 0.019, z + j * 0.026],
              [side * (k + 0.47) * 0.151, 0.129, z + j * 0.026],
              [side * (k - 1.24) * 0.151, 0.152, z + j * 0.026],
              [side * 0.03, 0.151, z + j * 0.026],
            ],
            0.014,
            5,
          );
    for (const z of [-3.01, -1.51, 1.51, 3.05])
      g.box(m.timber, 0, 0.151, z, (k * 2 + 1) * 0.152, 0.092, 0.131);
    if (fishing) {
      for (let j = 0; j < 4; j++)
        birdAt(j === 2 ? -0.07 : 0.21, 0.148, -0.11 - j * 0.714, 1.77 + j * 0.41);
      for (let j = 0; j < 8; j++)
        g.tube(
          m.timber,
          Array.from({ length: 14 }, (_, i) => [
            0.37 * Math.sin((i * Math.PI * 2) / 13),
            0.168 + j * 0.081,
            0.37 * Math.cos((i * Math.PI * 2) / 13) + 1.7,
          ]),
          0.027,
          5,
        );
      for (let i = 0; i < 12; i++)
        g.pillar(
          m.brass,
          0.365 * Math.cos(i * 0.5236),
          0.46,
          1.7 + 0.365 * Math.sin(i * 0.5236),
          0.019,
          0.018,
          0.69,
          4,
        );
      g.tube(
        pole,
        [
          [-0.34, 0.24, -3.7],
          [-0.35, 0.31, 2.4],
        ],
        0.042,
        6,
      );
    } else if (!ride) {
      for (let j = -2; j <= 2; j++) {
        g.box(m.timber, 0, 0.489, j * 1.11, 1.78, 0.087, 0.44);
        for (const side of sides) {
          g.pillar(m.timber, side * 0.68, 0.367, j * 1.11, 0.051, 0.048, 0.41, 6);
          g.pillar(m.frame, side * 0.68, 0.693, j * 1.11 - 0.19, 0.029, 0.032, 0.42, 6);
        }
        g.box(m.timber, 0, 0.93, j * 1.11 - 0.19, 1.67, 0.156, 0.048);
      }
      g.tube(
        pole,
        [
          [0.92, 0.31, -3.6],
          [0.97, 0.33, 2.6],
        ],
        0.04,
      );
    } else {
      for (const x of sides)
        g.tube(
          m.timber,
          [
            [x, 0.201, -3.61],
            [x, 0.201, 3.61],
          ],
          0.031,
          6,
        );
    }
  };
}
export function river(scene, g, m, sunDir) {
  const mesh = new T.PlaneGeometry(1, 1, 22, 1220);
  const { position: p, uv } = mesh.attributes;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const z = -p.getY(i) * 8550,
      u = p.getX(i) * 2,
      bank = channel(z),
      x = bank.x + u * (bank.w + 21);
    p.setXYZ(i, x, -z, 0);
    uv.setXY(i, x / 13, z / 5.7);
    const edge = Math.max(0, Math.abs(u) - 0.47) * 1.79,
      h = noise(x * 0.053, z * 0.032) * 0.12;
    c.set(
      [
        0.066 + edge * 0.189 + h * 0.06,
        0.209 + edge * 0.044 + h * 0.14,
        0.091 + 0.054 * edge + h * 0.21,
      ],
      i * 3,
    );
  }
  mesh.setAttribute('color', new T.BufferAttribute(c, 3));
  const map = ripples(),
    base = new T.MeshStandardMaterial({
      name: '泸溪河 · 水面',
      roughness: 0.189,
      bumpMap: map,
      bumpScale: 0.061,
      map,
      vertexColors: true,
      side: T.DoubleSide,
    });
  const pool = new T.Mesh(mesh, base);
  pool.name = '泸溪河 · 流水';
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 10;
  pool.receiveShadow = true;
  scene.add(pool);
  let reflections;
  if (typeof window !== 'undefined') {
    reflections = new Water(mesh, {
      textureWidth: 528,
      textureHeight: 384,
      waterNormals: ripples(true),
      sunDirection: sunDir,
      waterColor: 0x326c55,
      sunColor: 0xffefd3,
      distortionScale: 2.77,
      fog: true,
    });
    reflections.rotation.copy(pool.rotation);
    reflections.position.copy(pool.position);
    reflections.name = '泸溪河 · 丹崖倒影';
    scene.add(reflections);
    reflections.material.uniforms.size.value = 2.86;
    reflections.material.fragmentShader = reflections.material.fragmentShader
      .replace('vec3( 0.1 ) + reflectionSample', 'vec3( 0.021, .037, .031 ) + reflectionSample')
      .replace('float rf0 = 0.3', 'float rf0 = 0.176');
  }
  const launch = bamboo(g, m);
  for (const [x, z, a, fish] of [
    [173, 422, 0.16, 1],
    [103, 419, -0.21, 0],
    [201, -235, 0.35, 1],
    [147, -206, 0.22, 0],
    [133, -108, -0.31, 0],
    [207, 7, 0.17, 1],
    [121, 121, -0.4, 0],
    [185, 94, 0.1, 0],
    [203, 655, -0.22, 0],
    [213, 743, -0.43, 0],
    [263, 909, 0.32, 1],
    [319, 1072, -0.41, 0],
    [373, 1397, -0.21, 0],
    [375, 1700, 0.31, 0],
    [392, 1932, 0.22, 1],
    [831, 2202, 0.82, 0],
    [1204, 2432, 0.26, 0],
    [1278, 2437, 0.14, 0],
    [1279, 2472, 0.79, 0],
  ]) {
    g.at(x, 10, z, a, () => launch(fish));
  }
  g.flush('渔排与竹筏');
  const player = new T.Group();
  if (typeof window !== 'undefined') {
    const local = workshop(player);
    bamboo(local, m)(false, true);
    local.flush('乘坐竹筏');
    player.visible = false;
    scene.add(player);
  }
  return {
    onboard(p, heading) {
      player.visible = !!p;
      if (!p) return;
      player.position.set(p.x, 10, p.z);
      player.rotation.y = heading;
    },
    update(seconds, camera, { highQuality, mode }) {
      map.offset.y = seconds * 0.017;
      if (reflections) {
        reflections.visible = highQuality && camera.position.y < 265;
        pool.visible = !reflections.visible;
        const U = reflections.material.uniforms;
        U.time.value = seconds;
        U.sunDirection.value.copy(sunDir);
        U.sunColor.value.set(mode === 'night' ? 0x2b394b : mode === 'day' ? 0xffedd5 : 0xffad6a);
        U.waterColor.value.set(mode === 'night' ? 0x071217 : 0x367661);
      }
    },
  };
}
