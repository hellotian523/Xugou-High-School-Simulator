# 徐中时光 · 徐沟中学 3D 校园模拟器

## 最新版 V7

**[下载 V7 离线游戏](https://raw.githubusercontent.com/hellotian523/Xugou-High-School-Simulator/main/v7/index.html)** · [操作与建模说明](v7/README.md) · [艺术馆路口](v7/preview/art-crossing.png) · [金河中学红楼](v7/preview/south.png)

将文件保存为 `index.html`，用支持 WebGL 2 的 Chrome 或 Edge 打开。也可以下载整个仓库，解压后打开 `v7/index.html`。各版存档独立，继续原进度时请沿用原来的浏览器和文件路径。

![徐沟中学教学楼与国旗台](v7/preview/teaching.png)

根目录保留初版，`v2` 至 `v7` 分别保存后续版本。各版本共用 `assets` 目录。V3 和 V5 的演示视频使用 Git LFS，游戏本身无需下载视频。

## 初版说明

双击 [index.html](index.html)，用开启硬件加速、支持 WebGL 2 的 Chrome 或 Edge 打开。天空、材质、模型生成代码和声音都在这个文件里。游玩无需安装软件包、启动服务器或联网。初次打开会生成校园并准备光影。

你是高一（6）班的新同学。面向教学楼，走到国旗下的分班榜领取校园卡。也可以点左下角任务，直接前往。想从校门步行入校时，按 `M` 选择“双钟楼校门”，再向前走。

实机画面　[下沉广场](preview/campus.png) · [双钟楼校门](preview/gate.png) · [教室](preview/classroom.png) · [田径场](preview/track.png) · [傍晚灯光](preview/evening.png)

## 操作

| 操作 | 电脑 | 触屏 |
| --- | --- | --- |
| 行走和转头 | WASD 移动，Shift 加速，拖动鼠标或用左右方向键转头 | 左下区域拖动行走，右侧拖动转头 |
| 自动走近 | 点击地面、人物或门口 | 点按地面、人物或门口 |
| 互动和进入房间 | 靠近后按 E | 点击金色互动按钮 |
| 前往当前任务 | Q | 点击左下角任务或方向标 |
| 地图、书包、拍照、声音 | M、B、P、V | 点击右上角对应图标 |
| 关闭面板或回到室外 | Esc | 点击关闭或“回到室外” |
| 体育课和运动会 | 黄线进入绿色区域时按空格，累计五次 | 点“迈步”，也可以选慢跑 |

游戏按完成活动推进时间。三天共 19 个安排，包含课堂答题、选午饭、节奏跑、图书配对、社团海报和校园展演。课余可以找小橘、帮同学归还书签和水壶。完成三天后，打开左下角的纪念册，可切换时段继续漫游。

进度保存在当前浏览器的本地存储里。移动 HTML 文件、更换浏览器或清理浏览数据可能让原存档不可用。设置里的“重新入学”需再次确认，清空游戏存档后无法撤销。拍摄的明信片可另存到本机。声音默认关闭，设置里还可以减少场景动画。

## 校园参考与创作范围

这是以山西省太原市清徐县徐沟中学为灵感的非官方创作。校门、教学楼、雕塑和报到场景参考了[新生报到资料](https://www.sohu.com/a/803279307_121123761)和[校园报道](https://www.sohu.com/a/902370325_121430044)。校史题目参考了[学校简介](https://www.jiaoyubao.cn/school/s238696/about.html)及[校史与校训资料](https://bkso.baidu.com/item/%E6%B8%85%E5%BE%90%E5%8E%BF%E5%BE%90%E6%B2%9F%E4%B8%AD%E5%AD%A6/7533138?fromModule=lemma_inlink)。

建筑尺度、校园布局和室内陈设按游戏体验设计，未做实地测绘。校服人物均为原创简化模型，角色、班级、课程和故事均为虚构。地图仅供游戏内定位。

## 构建与检查

仅修改源码时需要 Node.js 和 npm。在本目录执行以下命令。构建程序拒绝覆盖已有文件，再次构建请使用新的输出名。

```powershell
npm install
node make.cjs preview.html
node test.cjs preview.html
```

检查脚本使用本机 Chrome。浏览器安装位置不同时，可通过环境变量 `CHROME` 指定可执行文件。设置 `CAMPUS_SCREENSHOTS` 为一个已有的空目录可记录检查画面。直接运行 `npm test` 会检查随附的 `index.html`。

实时渲染使用 [Three.js](https://github.com/mrdoob/three.js)（MIT）。枝叶贴图来自 Daniel Greenheck 的 [EZ Tree](https://github.com/dgreenheck/ez-tree)（[MIT 许可证](assets/EZ-Tree-LICENSE.txt)）。[白天天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)、[黄昏天空](https://polyhaven.com/a/qwantani_dusk_2_puresky)、[广场石砖](https://polyhaven.com/a/square_concrete_pavers)、[红砖](https://polyhaven.com/a/red_brick_03)、[灰泥](https://polyhaven.com/a/plastered_wall_02)、[树皮](https://polyhaven.com/a/bark_brown_02)、[草地](https://polyhaven.com/a/aerial_grass_rock)及[木材](https://polyhaven.com/a/wood_table_001)来自 Poly Haven（CC0）。许可证随离线文件一同打包。
