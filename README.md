# 徐中时光 · 徐沟中学 3D 校园模拟器

**[下载最新版离线游戏](https://github.com/hellotian523/Xugou-High-School-Simulator/raw/refs/heads/main/index.html)** · [历史版本](https://github.com/hellotian523/Xugou-High-School-Simulator/tags) · [艺术馆路口](preview/art-crossing.png)

下载单个 `index.html`，或解压仓库后打开根目录的 [index.html](index.html)。使用支持 WebGL 2 的 Chrome 或 Edge，建议开启硬件加速。游戏可离线运行，无需安装 Blender。进度保存在本地浏览器中，换浏览器或移动网页后可能读不到原存档。

![徐沟中学教学楼与国旗台](preview/teaching.png)

`main` 根目录只维护最新版。需要旧版时，在 GitHub 的 Tags 页面选择对应标签，下载该版本根目录的 `index.html`。V3 和 V5 的导览视频使用 Git LFS，游玩无需下载视频。

## V7 · 金河中学红楼

[小操场看红楼](preview/south.png) · [空中俯瞰](preview/roof.png) · [采光中庭](preview/atrium.png) · [二层教室](preview/class.png) · [四层南窗](preview/field.png)

## 从小操场走进红楼

按 **M** 选 **14 金河中学 · 红楼**。从小操场朝楼顶的「金河中学」四个字走，穿过两侧有竖牌的南门。也可以按 **G** 跟随导览，或在地图上选「走进红楼」直接进入一层门厅。**07 教师办公楼** 是南校门对面的双钟塔楼，**08 中楼** 保留了徐中教学区的课程和教室。

进入红楼后，向左看楼层索引，靠近后按 **E** 可选一条带路路线。穿过门厅，面向中庭右转能找到东楼梯。每上半层都需要在平台折返。**M** 可选择楼内视角或互动点，**X** 沿楼梯走回南门，**Esc** 先停止带路，再按可直接离开。

| 楼层 | 开放空间与互动 |
| --- | --- |
| 一层 | [门厅](preview/lobby.png)、中庭、[阅览室](preview/west.png)和普通教室。门厅导览牌可带你走到楼上的房间。 |
| 二层 | [回廊](preview/corridor.png)、普通教室、[书法教室](preview/ink.png)。到黑板前试做几何题，在临帖台用鼠标或触屏写「永」字。 |
| 三层 | 普通教室和[生物教室](preview/biology.png)。在讲台观察显微镜，计算放大倍数。 |
| 四层 | 普通教室和[计算机教室](preview/it.png)。在教师机上看绘图题，走到南窗按 **E** 取景拍照。 |

**WASD** 行走，拖动转头。触屏左下方拖动行走，右侧拖动转头。**F** 鸟瞰，**T** 预览光照，**P** 拍照，**C** 切换室外视角。**R** 步行去任务点，**Q** 直达任务，**B** 查看书包和日记。

## 还原依据和范围

根据玩家对「红楼」的说明和[2024 级新生报到图](https://www.sohu.com/a/803279307_121123761)，金河教学楼位于游泳馆以南、金河小操场以北。[《美丽徐沟中学》约 2 分 27 秒](https://www.bilibili.com/video/BV1tT4y1M73B/?t=147)展示了围合楼体、平屋面和拱形采光顶。[约 2 分 30 秒](https://www.bilibili.com/video/BV1tT4y1M73B/?t=150)可以看到临操场的红墙、成组窗户、浅色框架、屋顶校名和旗台。

尺寸按影像估算。没有取得该楼实测平面图。门厅、楼梯位置、教室用途和陈设按游戏需要设计，开放区域包括四层回廊、八间房间和相关公共空间，部分门仅作布景。照片与航拍反映拍摄时的校园。人物、课程和剧情为虚构。

## 建模与复测

- [Blender 源模型](modeling/jinhe.blend)含主体结构、楼板、窗洞、门厅、楼梯、栏杆和拱形顶。游戏加载[导出的 GLB](modeling/jinhe.glb)，在 [jinhe.js](jinhe.js) 中应用材质与校名，在 [jinhe-interior.js](jinhe-interior.js) 中布置室内家具和碰撞范围。
- 项目内的 [blender-skills](https://github.com/EL4CTEO/blender-skills/tree/164b01d081a3a45920402b527c0dddb4b02a3b14) 采用 MIT 许可，位置为 `.agents/skills`。本次选用 blender-core、blender-environment-kits 和 blender-asset-qa。许可见[项目副本](.agents/blender-skills-LICENSE.txt)。
- 使用带有 bpy 5.3.1 的 Python 3.13 环境。执行 `python modeling/jinhe.py candidate-model` 将模型写入全新的目录，执行 `python modeling/check.py` 可核对当前 modeling 目录中的源文件和导出文件。纹理坐标按材质的实际铺贴尺寸重复使用，相接构件保留独立顶点和隐蔽面。另做光照贴图烘焙时需展开独立的 UV。
- 使用 Node.js 24、Chrome 和根目录下的 assets。在项目根目录运行以下命令。构建器会拒绝覆盖同名文件。

```powershell
npm install
node check-world.cjs
node make.cjs candidate.html
node test.cjs candidate.html
```

场景检查覆盖 181 条室内路线、176 条室外路线、楼梯中途恢复、道路和主席台。浏览器脚本在断网环境测试三天剧情、六处室内、门口通行、存档、截图、书法交互、视口和模拟触控。可用环境变量 CHROME 指定浏览器路径。

Three.js 和 EZ Tree 使用 MIT 许可，Poly Haven 天空与材质使用 CC0，Natural Earth 数据属于公有领域。[素材说明](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v4/README.md)中列出了来源。
