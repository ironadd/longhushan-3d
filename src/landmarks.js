import * as T from 'three';
import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { walkwayHeight } from './height.js';
import { vegetation } from './flora.js';
import { sculpt } from './danxia.js';
import { architecture } from './architecture.js';
import { river } from './river.js';
import { trails, positions, place, raft, nose } from './plan.js';
const eye = (id, y = 1.78, x = 0) => place(positions[id], x, y);
const along = (section, id, k, y = 1.83, x = 0) => place(section.path[section.stops[id] + k], x, y);

const shots = [
  [
    'xianshui',
    '仙水岩',
    '泸溪河切开暗红砂砾岩。临江阁上方的洞龛，分布着古越人的崖墓。',
    [249, 27, -150],
    [54, 51, -68],
    3,
  ],
  [
    'elephant',
    '象鼻山',
    '巨象俯身饮水，长鼻与头部之间留出一道天窗。',
    [1094, 119, -1222],
    [1050, 112, -1330],
    4,
  ],
  [
    'raft',
    '竹筏漂流',
    '坐上毛竹长排，顺着泸溪河穿过两岸丹霞。',
    [176.21, 12.64, 427],
    [172.9, 10.61, 421.4],
    2,
    true,
  ],
  [
    'zhengyi',
    '正一观',
    '朱门、黛瓦与古樟围出山门前的空地。',
    [1762, 28.21, 2492],
    [1760, 29.32, 2470],
    1,
  ],
  [
    'burials',
    '崖墓悬棺',
    '在横向溶蚀洞穴中，船形木棺安放在两道搁木之上。',
    [65, 62.21, -79],
    [50, 61.51, -83],
    6,
  ],
  [
    'pavilion',
    '临江阁',
    '从水面回看层檐与栈台，砂岩底部常年浸水，颜色更深。',
    [121, 16.74, -155],
    [75, 18, -179],
    6,
  ],
  [
    'river',
    '泸溪河',
    '水道从正一观一带向北蜿蜒，绕过孤峰进入仙水岩。',
    [507, 249, 1957],
    [244, 29, 1041],
    2,
  ],
  ['hall', '祖师殿', '沿中轴入院，两侧是廊庑与钟鼓楼。', eye('altar'), [1760, 30, 2406], 1, true],
  ['pier', '正一埠', '竹排靠向候船台，排头略微上翘。', [1326, 17, 2483], [1302, 10.61, 2459], 1],
  [
    'bend',
    '九曲河湾',
    '一程水路向西折入峡谷，河面渐宽。',
    eye('meander'),
    along(raft, 'meander', 62, 2.6),
    2,
    true,
  ],
  [
    'dragons',
    '龙虎双峰',
    '双峰隔水起伏，峰脚露出红色的砂砾层。',
    eye('dragons'),
    [558, 70, 1717],
    2,
    true,
  ],
  [
    'cloud',
    '云锦峰',
    '山顶林木与陡崖浑然相接，岩层从河湾缓缓抬起。',
    [409, 53, 1327],
    [-46, 75, 1115],
    2,
  ],
  ['old', '无蚊村', '老屋顺河湾展开，村口留有登岸的小径。', [274, 41, 1049], [362, 22, 1001], 5],
  [
    'market',
    '村中晒场',
    '乡村天井与沿河的廊亭，构成行程里的短暂停靠。',
    eye('square'),
    [369, 21, 1047],
    5,
    true,
  ],
  [
    'turtle',
    '龟背石',
    '接近水面的岩体隆起，恰似伏在浅滩的水龟。',
    [191, 24, 964],
    [129, 19, 903],
    2,
  ],
  [
    'mushroom',
    '蘑菇石',
    '水线附近岩层后退，留下上宽下窄的巨石。',
    [121, 18, 662],
    [38, 29, 626],
    2,
  ],
  [
    'birds',
    '鸬鹚渔排',
    '渔排上放着竹篙和编篓，几只鸬鹚正停在排头。',
    [175.3, 11.32, 421.9],
    [173, 10.51, 420.98],
    2,
    true,
  ],
  ['red', '丹崖入水', '河岸林木渐稀，崖脚沿水线内凹。', eye('red'), [50, 31, 82], 2, true],
  [
    'peach',
    '桃花洲',
    '从东岸的草滩回望岩壁，留意河岸与阁楼的尺度。',
    eye('view'),
    [48, 57, -84],
    3,
    true,
  ],
  [
    'west',
    '仙岩渡口',
    '搭乘接驳竹筏渡往对岸，登上临水栈台。',
    eye('west'),
    [77, 17, -178],
    6,
    true,
  ],
  ['niche', '岩下栈台', '沿江步道在阁后折向崖墓下方。', eye('over'), [59, 40, -48], 6, true],
  [
    'meadow',
    '河洲林带',
    '朝象鼻山方向走去，河滩逐渐变作密林。',
    eye('trees'),
    [493, 31, -519],
    3,
    true,
  ],
  [
    'wood',
    '樟林古道',
    '离开平阔的草滩，石路进入樟林与山谷。',
    eye('wood'),
    along(nose, 'wood', 22),
    4,
    true,
  ],
  [
    'gallery',
    '丹崖栈道',
    '沿坡面转过山腰，往高处寻找象鼻山。',
    eye('wall'),
    along(nose, 'wall', 31),
    4,
    true,
  ],
  [
    'arch',
    '象山观景台',
    '从栈道上仰望象鼻与石壁间的斜长空隙。',
    eye('nose'),
    [1055, 115, -1333],
    4,
    true,
  ],
  [
    'candle',
    '蜡烛峰',
    '一柱丹峰从山坳拔起，岩顶覆盖着低矮林丛。',
    eye('candle'),
    [1212, 155, -1410],
    4,
    true,
  ],
  [
    'sun',
    '丹顶观霞',
    '看远近丹峰由赤入青，暮光时河面泛起余晖。',
    [1317, 253, -1572],
    [541, 47, -474],
    4,
  ],
];
export const views = shots.map(([id, name, desc, eye, target, route = 0, fixed = false]) => ({
  id,
  name,
  desc,
  eye,
  target,
  route,
  fixed,
}));
export function buildLandmarks({ scene, height, sunDir }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  const lights = new T.MeshStandardMaterial({
    name: '灯笼',
    emissive: 0xffb657,
    emissiveIntensity: 0.74,
    color: 0xf4b04d,
  });
  const plants = vegetation(scene, height, g, m, obstacles);
  sculpt(g, m, plants, obstacles, height);
  architecture(g, m, lights);
  const water = river(scene, g, m, sunDir);
  plants.understory();
  return {
    views,
    trails,
    obstacles,
    walk: trails[0].walk,
    walkwayHeight,
    onboard: water.onboard,
    update(t, camera, options) {
      const night = options?.mode === 'night';
      lights.emissiveIntensity = night ? 3.5 + 0.15 * Math.sin(t * 3) : 0.74;
      water.update(t, camera, options);
    },
  };
}
