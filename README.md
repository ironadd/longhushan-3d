# 龙虎山 · 鹰潭 ｜ Mount Longhu

**[在线游览 · Live tour ↗](https://ironadd.github.io/longhushan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/longhushan-3d/releases/latest/download/longhushan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

乘竹筏沿泸溪河看仙水岩崖墓，登象鼻山栈道。<br>
[Ride a bamboo raft](https://ironadd.github.io/longhushan-3d/#raft/walk/3/0) past the cliffs of the Luxi River. At Taohuazhou, look up to find rows of ancient tombs cut into the rock.

[![从桃花洲看仙水岩崖墓](docs/preview.jpg)](https://ironadd.github.io/longhushan-3d/)

[版本记录](https://github.com/ironadd/longhushan-3d/releases)

从正一观前走下码头，搭上[竹筏](https://ironadd.github.io/longhushan-3d/#raft/walk/3/0)，跟着泸溪河绕过蘑菇石和鸬鹚渔排。到桃花洲再抬头，能看见丹崖上的一排排[古越崖墓](https://ironadd.github.io/longhushan-3d/#burials)。在这里可以横渡到临江阁，也可以继续往北，登上[象鼻山栈道](https://ironadd.github.io/longhushan-3d/#arch)。

场景用 Three.js 实时生成，提供 27 个机位和 8 条虚拟游线。浏览器即可游览。模型包供本地编辑与渲染，网页运行时无需加载。

## 游线与操作

| 游线 | 场景内里程 | 看点 |
| --- | ---: | --- |
| 正一观至象鼻山 | 6.47 km | 穿过正一观，乘筏下行，从桃花洲上岸，沿高空栈道登山 |
| 正一观 | 0.56 km | 祖师殿、山门、古樟道与码头 |
| 泸溪河 | 3.44 km | 竹筏漂流、云锦峰、蘑菇石、鸬鹚与仙水岩 |
| 桃花洲 | 0.73 km | 观礼台、草滩和环洲林带 |
| 象鼻山 | 1.75 km | 林间石径、山腰栈道、象鼻石拱与蜡烛峰 |
| 无蚊村 | 1.54 km | 从洲上沿河走向村落 |
| 仙水岩 | 0.43 km | 乘筏横渡，沿水上木廊走近壁上的船棺 |
| 码头到桃花洲 | 4.17 km | 漂流接岸上步道，直达象鼻山南门 |

- 点击「巡游」切换镜头，选择「漂流」从正一埠附近自动乘筏出发。选「徒步」再选线路，可随时跳站、拖动高程图或暂停。复制网址可保留选定的机位、游线和里程。
- 桌面上拖动环顾、滚轮缩放，← → 换机位。徒步时用 W / S 前后走、A / D 横移，Shift 加速，Esc 退出。按 H 隐藏界面。
- 手机可单指环顾、双指缩放，徒步时按住屏幕箭头前进或后退。光照菜单可选择日出、晴昼、晚霞或月夜，调整云量、积雪、画质和动画。环境声默认关闭，可手动开启风声、水声和脚步声。

**游览范围**　场景根据公开地形和照片重建，水位固定，建筑、洞龛、船棺的样式、数量和位置经过艺术处理。模型未复原墓葬内部，也不展示升棺表演。虚拟线路把景点串成连续体验，跨河接驳和西岸栈道为示意设计。表中距离按模型三维路径计算。未延伸至上清古镇和天师府。项目仅供观赏，不能作为实地导航、开放情况、文物研究或测绘依据。

## 制作方法

- 原点位于仙水岩崖墓群附近，北纬 28.092914°、东经 116.958929°，Y = 0 对应海拔 45 米。场景中 +X 朝东，+Z 朝南，+Y 朝上。Copernicus GLO-30 经裁切、投影后，生成 1537 × 1537 个采样点，间距 24 米，量化步长 0.25 米，覆盖约 36.9 千米见方。采样步长不代表测量精度。
- 泸溪河以沿河断面插值出河心和两岸。借助同一条河道生成浅滩、水面与漂流轨迹。仙水岩按岩层走向和垂直节理开凿横向洞龛，加入潮痕与植物。象鼻山的弧形石梁沿空间曲线放样，在石壁和长鼻间保留透空的拱洞。
- 高清模式在近水时显示动态反射。手机默认使用轻量波纹。网页另有分块地形、远山阴影、体积云和昼夜光照。GLB 收录约 9.22 千米见方的核心地形、全部镜头、建筑、船棺、林木、停泊竹筏和静态水面。Blender 脚本加入外围山体、日光、天光和大气透视，贴图打包进文件。网页漂流控制与动画仅在网页中运行。

## 构建与导出

建议使用 Node.js 20 或更新版本。无需重新下载高程即可运行。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
```

`npm run build` 会先运行测试，再将网页输出到 `dist/`。测试会检查地形、步级、镜头视线、路线长度和飞行净空。程序沿主线、无蚊村及西岸支线每隔 0.28 米在 5 个横向位置检测真实三角面，沿陆路每隔 0.27 米对路中和两侧做垂直落脚测试。

导出命令生成 `exports/longhushan-3d.glb`，也可在命令末尾指定文件名。题字使用系统字体，建议安装支持中文的楷体或思源宋体。在装有 Blender 5.3 的系统上运行下列命令可生成打包的 `.blend` 和 `.jpg`，加上 `--preview-only` 仅保存预览。

```sh
blender -b --factory-startup -P tools/blender_scene.py -- --width 1600 --samples 32
```

若要重建高程和纹理，请安装 Python 3、NumPy、SciPy 和 Pillow。第一步下载公开的 GLO-30 瓦片，可在命令尾部指定已有缓存目录。后两步分别烘焙三种太阳方向的地形阴影和程序化岩石纹理。

```sh
python tools/terrain.py
python tools/shade.py
python tools/stone.py
```

## 资料与照片

- 地貌与文化背景参考联合国教科文组织的[龙虎山世界地质公园](https://www.unesco.org/en/iggp/longhushan-unesco-global-geopark)和[中国丹霞](https://whc.unesco.org/en/list/1335/)。洞龛与船棺参考[文化和旅游部的崖墓介绍](https://www.mct.gov.cn/whzx/whyw/201111/t20111130_706870.htm)，坐标参考[仙水岩崖墓群条目](https://zh.wikipedia.org/wiki/仙水岩崖墓群)。
- 竹筏、桃花洲和象鼻山游览次序参考[生态中国网游线介绍](https://www.eco.gov.cn/news_info/49749.html)及[国家地质公园科普资料](https://dkj.gxzf.gov.cn/cxzt/dxkp/W020200326156202720796.pdf#page=2)。
- Wikimedia Commons 实景照片用于对照[崖壁、洞龛与阁楼](https://commons.wikimedia.org/wiki/File:Longhushan_9263.jpg)、[象鼻石梁](https://commons.wikimedia.org/wiki/File:20240206_Longhushan_(093122).jpg)、[岩隙](https://commons.wikimedia.org/wiki/File:20240206_Longhushan_(090415).jpg)和[渔排上的鸬鹚及竹编鱼篓](https://commons.wikimedia.org/wiki/File:20240206_Cormorant_fishing_in_Longhushan.jpg)。项目没有嵌入这些图片或将其制作成贴图。

## 许可

项目由 AI 辅助编程与建模，原创代码、程序纹理和原创几何采用 [MIT](LICENSE)。[Three.js](public/THREE-LICENSE.txt) 保留原许可。高程及相关衍生成果单独适用 [Copernicus 数据条款、署名及免责说明](public/DATA.txt)，再分发相关地形和模型时须一并保留。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/wuyishan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/wuyishan.webp" alt="武夷山 · Wuyi Mountains"><br><strong>武夷山</strong><br><sub>Wuyi Mountains</sub></a><br><a href="https://github.com/ironadd/wuyishan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/danxiashan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/danxiashan.webp" alt="丹霞山 · Mount Danxia"><br><strong>丹霞山</strong><br><sub>Mount Danxia</sub></a><br><a href="https://github.com/ironadd/danxiashan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/qiyunshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/qiyunshan.webp" alt="齐云山 · Mount Qiyun"><br><strong>齐云山</strong><br><sub>Mount Qiyun</sub></a><br><a href="https://github.com/ironadd/qiyunshan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
