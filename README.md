# 徐中时光 · 住校生活

用支持 WebGL 2、开启硬件加速的 Chrome 或 Edge 打开 [index.html](index.html)。这是山西省太原市清徐县徐沟中学的非官方 3D 校园模拟。游戏、模型、材质和天空都装在同一个离线网页里。首次打开需要生成模型并编译着色器。

## 从南校门开始

在南校门或下沉广场按 **M**，选「走进学生餐厅」「走进学生公寓」或「走进图书馆」。想看建筑外观就选择地图上的编号地点。进楼后再按 **M**，可以切换室内观察位置，也可以直接选择物品或同学。按 **G** 或点左上角的带路按钮，沿过道走到窗口、书桌或借阅处，然后按 **E** 互动。

| 地点 | 实机截图和玩法 |
| --- | --- |
| 学生餐厅 | [外观](preview/hall-outside.png) · [就餐大厅](preview/hall.png) · [取餐长廊](preview/hall1.png)。到窗口看菜单，找苏禾聊天，或在桌边找陈醋 |
| 学生公寓 | [公寓楼](preview/dorm-outside.png) · [走廊](preview/dorm3.png) · [四人间](preview/dorm2.png) · [六人间](preview/dorm1.png) · [八人间](preview/dorm.png)。沿走廊可以走通三间寝室，八人间有书桌、留言簿和床铺 |
| 图书馆 | [南立面](preview/books-outside.png) · [开架借阅室](preview/books.png) · [书架之间](preview/books1.png)。在书架端头找校史和诗集，去借阅台完成图书配对 |

- **WASD** 走路，**Shift** 加速，拖动转头，点击地面行走。触屏左下拖动移动，右侧拖动转头。
- **Esc** 依次用于关弹窗、结束带路和回到室外。**C** 切换室外第一人称和第三人称。楼内使用第一人称。
- **Q** 直达当前任务，**R** 按任务带路，**B** 打开书包与日记。三天课表保留了原来的报到、上课、百米赛、午餐、社团等 19 项安排。
- **T** 预览晨光、晴昼、夕照、晚自习和夜色，课表时间保持不变。**F** 鸟瞰校园，**P** 保存纪念照。设置里可以切换流畅画面和减少动态效果。

第四版使用独立浏览器存档，不读取或覆盖前三版的进度。换浏览器、移动文件或清除浏览数据后，原进度可能无法读取。

## 复原依据

| 资料 | 用于建模的细节 |
| --- | --- |
| [历年校园环境图集](https://mschool.zhongkao.com/school/sxgl/85734/xxhj/)中的[餐厅照片](https://files.eduuu.com/img/2012/09/18/154944_505827980387c.jpg) | 沿墙的取餐窗口、方柱上的黑色电视、浅色格栅吊顶、黑钢桌架、白色桌板和橙色连体圆凳 |
| [图书馆内景](https://files.eduuu.com/img/2012/09/18/154853_505827654ceaa.jpg)和[花园方向外观](https://files.eduuu.com/img/2012/09/18/153438_5058240e69731.jpg) | 六层白色金属书架、上方分类牌、端头编号、书标、浅色地面。南面为分格窗、浅蓝线脚和圆角楼体 |
| [《美丽徐沟中学》约 1 分 38 秒](https://www.bilibili.com/video/BV1tT4y1M73B/?t=98)和[约 1 分 56 秒](https://www.bilibili.com/video/BV1tT4y1M73B/?t=116) | 图书馆西侧双穹顶、后部凹入连廊，公寓五层独立窗、红色首层与顶层包边、屋面设施，餐厅蓝色坡顶、侧面雨棚与花池 |
| [2024 级报到图](https://www.sohu.com/a/803279307_121123761)及[图示](https://q3.itc.cn/q_70/images03/20240824/230a473e9418437baf2bb41220a28fc1.png) | 核对公寓区 1 至 9 号楼、餐厅与周围场地的相对位置 |
| [申请方的住宿介绍](https://www.applysquare.com/m_i-cn/S3414000640/)（第三方资料，复查时网页返回 403） | 按早期资料模拟四人间共桌、每人一柜，六人间每人有桌柜和书架，八人间共用大桌。未核实学校当前房型 |

照片和影像来自不同年份。部分内景照片为 2012 年资料，[后续改造报道](https://www.sohu.com/a/1007823741_121124017)也不能证明当前布置。未作现场测绘。宿舍缺少可核验的室内照片，三种房型相邻、房号、上下铺摆放和配色均为演示设计。图书馆西侧入口依航拍推断。餐厅桌数、窗口菜单、图书馆阅览区和借阅台布置、内外尺寸与楼层为游戏近似。仅开放本页列出的场景及原版教学楼部分区域。照片和视频用于观察，未打包进游戏。人物、班级、剧情和课表均为虚构。

## 复测与构建

使用 Node.js 24、npm、Chrome 和根目录下的 assets。构建器拒绝覆盖同名文件，重建时换一个新文件名。

```powershell
npm install
node make.cjs candidate.html
node check-world.cjs
node test.cjs candidate.html
```

`npm test` 检查已发布的 index.html。场景检查覆盖三处新室内的 12 个视角到 10 个交互点的共 40 条路线、144 条校园路线和原有的楼梯及广场碰撞。浏览器测试涵盖三天剧情、支线、存档、地图、室内带路、全景拍照、多个视口和模拟触控。可用 `CHROME` 指定浏览器路径，`CAMPUS_SCREENSHOTS` 指定测试截图目录。

渲染使用 [Three.js](https://github.com/mrdoob/three.js)（MIT）。树叶来自 Daniel Greenheck 的 [EZ Tree](https://github.com/dgreenheck/ez-tree)（[MIT](./assets/EZ-Tree-LICENSE.txt)）。天空与材质来自 [Poly Haven](https://polyhaven.com/)（CC0）。[Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 地理数据为公有领域。授权随离线文件内嵌。教学楼和下沉广场资料见[第三版说明](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v3/README.md)，材质来源见[第二版清单](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v2/README.md)。
