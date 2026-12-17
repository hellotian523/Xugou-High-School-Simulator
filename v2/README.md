# 徐中时光 · 徐沟中学 3D 校园重建版

双击本目录的 [index.html](index.html)，用支持 WebGL 2 和硬件加速的 Chrome 或 Edge 打开。一个文件包含完整游戏、模型、材质和天空，可离线运行。首次进入时浏览器要生成模型并编译着色器。若运行不流畅，在右上角设置中选择「切换流畅画面」或「减少场景动画」。

## 从南门进校

1. 按 **G**，从南门外沿校训石旁的小路走进办公楼门洞，经过中楼、北楼，到下沉广场国旗台附近。途中按移动键或 Esc 随时接手。走近分班榜按 **E**，开始第一天。
2. 按 **F** 升空。点「正俯视」与[报到路线图](https://www.sohu.com/a/803279307_121123761)对照，点北针回到北向全景。拖动旋转和俯仰，滚轮或双指缩放，点地面重新居中，点地名落到街景。缩放或屏幕较小时会隐藏相互遮挡的地名，按 Esc 回到地面后可按 M 查看全部 16 处地点。
3. 到东花园，走过拱桥看假山与长廊。按 **T** 循环看晨光、晴昼、夕照、晚自习和夜色。地面光照预览不改变课表进度，完成活动后会恢复按课表变化。

[南门](preview/gate.png) · [鸟瞰](preview/campus.png) · [地名](preview/map.png) · [俯视](preview/plan.png) · [办公楼](preview/office.png) · [中楼](preview/middle.png) · [下沉广场](preview/plaza.png) · [东花园](preview/garden.png) · [田径场](preview/track.png) · [晚自习](preview/evening.png) · [游戏界面](preview/play.png)

## 操作

| 要做的事 | 操作 |
| --- | --- |
| 行走和看向四周 | WASD 移动，Shift 加速，拖动画面或用方向键转头。触屏左下拖动行走，右侧拖动转头 |
| 进入、交谈、拾取 | 靠近后按 E 或点击互动提示，Esc 关窗口或离开室内 |
| 跟着课表走 | R 从当前位置步行至目标，Q 直接前往，M 打开地点与附近互动列表 |
| 鸟瞰 | F 进入或退出，H 隐藏或显示地名，Home 复位，WASD 平移，方向键旋转和俯仰，+ 和 - 缩放 |
| 带走一张照片 | 地面按 P 选择明信片或无边框原图，鸟瞰按 P 直接导出无界面的 PNG |
| 查看书包、调节声音 | B 打开书包、日记和课表，V 开关声音 |

三天共有 19 项安排。上课答题、去餐厅选午饭、跑百米、给图书配对、做海报或参加展演。课余可以寻找书签和水壶，也可以去广场看看小橘。班级教室、图书馆借阅室、餐厅窗口和寝室各有一处可进入的室内场景。完成三天后可以继续漫游。

进度存储在当前浏览器的本地存储中。旧版与重建版使用不同的存档。移动文件、更换浏览器或清理浏览数据可能导致原存档不可见。设置中选择「重新入学」并再次确认才会清空新版游戏进度。

## 哪些地方有公开依据

| 复原对象 | 参考与采用方式 |
| --- | --- |
| 校园方向与分区 | 用[2024 级报到路线图](https://q3.itc.cn/q_70/images03/20240824/230a473e9418437baf2bb41220a28fc1.png)辨认南北门、各楼与运动生活区，用 [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) 交叉核对建筑轮廓与间距 |
| 入校和分班 | [徐沟中学、金河中学 2024 级新生报到通知](https://www.sohu.com/a/803279307_121123761)注明在教学楼北侧的下沉广场国旗下查看分班，游戏根据这条线索布置报到点 |
| 南门与办公楼 | 参照[南门正面](https://q4.itc.cn/q_70/images03/20240824/3fef4c5380fc4d31bc5bcd01e2eff949.png)、[办公楼照片](https://q0.itc.cn/q_70/images03/20250607/cfb5c951d0bf4211ad46b85537c765de.jpeg)和[清徐融媒报道](https://www.sohu.com/a/902370325_121430044)，调整弧形门架、圆柱、校名、两翼钟塔、主立面与石上雕塑的比例 |
| 操场、看台与园景 | 参照[2024 年校园活动照片](https://www.sohu.com/a/805917420_121123761)和[历年校园风貌图集](https://m.zhongkao.com/ty/e/20120918/50582955dba61.shtml)设计跑道、看台、假山水池、拱桥和彩绘长廊 |

这是山西省太原市清徐县徐沟中学的非官方模拟。资料跨越多个年份，未做现场测绘。位置、建筑尺寸和高度为估算，宿舍等未拍全的立面、部分屋顶、北门细节、校外街区和室内陈设按场景需要补全。人物、班级、故事和活动时间均为虚构。地图只用于游戏内漫游。实拍和卫星影像用作建模参考，未作为游戏贴图打包。

## 复现构建和检查

只有修改源码时才需要 Node.js、npm、本机 Chrome 和上一级的 assets 目录。用较新的 Node.js 在本目录运行下列命令。构建器会拒绝覆盖已有文件，再次生成时请换一个新文件名。

```powershell
npm install
node make.cjs candidate.html
node check-world.cjs
node test.cjs candidate.html
```

直接执行 `npm test` 检查随附的 index.html。世界检查包括步行通行性、16 个地点和 9 个任务点之间的 144 条路线、桥面与广场、入校导览。浏览器检查包括离线加载、三天剧情、存读档、室内、鸟瞰、导览、照片下载及触屏模拟。可用环境变量 `CHROME` 指定本机 Chrome 路径，用 `CAMPUS_SCREENSHOTS` 指向已有的空目录保存检查截图。

实时渲染使用 [Three.js](https://github.com/mrdoob/three.js)（MIT）。树叶来自 Daniel Greenheck 的 [EZ Tree](https://github.com/dgreenheck/ez-tree)（[MIT](../assets/EZ-Tree-LICENSE.txt)）。[白天天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)、[暮色天空](https://polyhaven.com/a/qwantani_dusk_2_puresky)、[广场石砖](https://polyhaven.com/a/square_concrete_pavers)、[红砖](https://polyhaven.com/a/red_brick_03)、[灰泥](https://polyhaven.com/a/plastered_wall_02)、[树皮](https://polyhaven.com/a/bark_brown_02)、[草地](https://polyhaven.com/a/aerial_grass_rock)与[木材](https://polyhaven.com/a/wood_table_001)来自 Poly Haven（CC0）。许可证随离线文件打包。
