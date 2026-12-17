# 徐中时光 · 走进教学楼

双击 [index.html](index.html)，用开启硬件加速、支持 WebGL 2 的 Chrome 或 Edge 打开。游戏、材质、天空和地图都在这个文件里，断网也能玩。第一次打开需要生成校园模型和编译着色器。

[观看 48 秒校园漫游短片](preview/tour.mp4)（1080p，含配乐）。短片用同一套模型和渲染器另行编排镜头。第 8 秒看广场全貌，第 12 秒看北侧雕塑，第 17 秒看旗台，第 24 秒开始上楼。短片与实机截图均可单独查看，不影响游戏运行。

## 先看这三处

1. 在南校门按 **M**，选「看教学楼与国旗台」。从下沉广场中央望向南侧，能看见弧形台阶、旗台和教学楼。按 **C** 可切换第一人称看全景。
2. 再按 **M** 选「看北侧雕塑」。转身可以看到广场两端的关系。按 **F** 升空，点「正俯视」，用滚轮放大中心铺装和两侧绿篱。按 **H** 隐藏地名，按 **P** 保存无界面的全景，按 **Esc** 返回。
3. 在南门或广场按 **M** 选「走进教学楼」。按 **G** 沿楼梯上二层，走过外廊，从后门进教室。途中可按 **Esc** 取消导览。楼内按 **M** 可选一楼门厅、二层外廊、六班后排或地理教室。按 **T** 切换到晚自习，看看窗外和教室灯光。

[南门](preview/gate.png) · [操作界面](preview/play.png) · [下沉广场](preview/plaza.png) · [南侧旗台](preview/flag.png) · [北侧雕塑](preview/spire.png) · [广场俯视](preview/plan.png) · [中楼](preview/middle.png)

[楼梯](preview/stairs.png) · [二层外廊](preview/hall.png) · [六班后排](preview/class.png) · [地理教室](preview/geo.png) · [晚自习](preview/study.png) · [夜幕下的广场](preview/night.png)

## 自由漫游和三天课表

| 想做什么 | 操作 |
| --- | --- |
| 移动和转头 | WASD 行走，Shift 加速，拖动转头。也可点击地面行走。触屏左下拖动移动，右侧拖动转头 |
| 切换镜头 | 室外按 C 切换第三人称跟随和第一人称，进入室内或比赛自动使用第一人称 |
| 开始报到 | 在南门按 G 走到分班榜，按 E 互动，领取校园卡 |
| 跟随任务 | R 步行带路，Q 直达当前任务。按 M 查看 16 个地点和附近的人物、物品 |
| 进门或离开 | 靠近入口按 E，按 Esc 关闭窗口、停止带路或回到室外 |
| 俯瞰校园 | F 进入或退出鸟瞰。拖动旋转，双指或滚轮缩放，点击地面聚焦，点地名落地，Home 复位 |
| 光照和拍照 | T 轮换晨光、晴昼、夕照、晚自习、夜色，预览不改变课表。P 拍照，地面可选明信片或无边框原图 |
| 书包和设置 | B 查看书包、日记和课表，V 开关声音。右上角设置可调整画质、减少场景动画和切换全屏 |

三天共有 19 项安排，包括上课、午餐、百米赛、图书配对、海报设计和社团展演。课余可寻找水壶、书签或广场上的小橘。结局后能继续漫游。教学楼开放一层楼梯入口、二层部分外廊和两间教室，另有图书馆借阅室、餐厅窗口和寝室可以进入。

桌面高画质下，日间室外会计算近处行人的动态投影。触屏、软件渲染或不支持相关图形功能的设备自动使用较轻的画面。遇到卡顿可在设置里选「切换流畅画面」。

存档仅保存在当前浏览器，第三版使用独立存档，不读取或覆盖前两版的进度。移动文件、换浏览器或清除浏览数据可能导致存档不可见。「重新入学」需要再次确认，清除的只有本版当前游戏进度。

## 复原依据与取舍

| 部位 | 依据和处理 |
| --- | --- |
| 两端地标 | 根据体验者指正将旗台移至靠教学楼的南侧，分班榜设在旁边。[2024 级新生报到通知及路线图](https://www.sohu.com/a/803279307_121123761)用于核对校内相对位置和报到场景 |
| 下沉广场 | 参照[《美丽徐沟中学》航拍约 1 分 33 秒](https://www.bilibili.com/video/BV1tT4y1M73B/?t=93)，重建圆形下沉区、分段绿篱、同心圆扇形铺装和南侧反弧。结合航拍侧视，将北侧大型装饰物建为金属尖塔、拼色基座和红绿斜花坛 |
| 教学楼内 | 参考[校园环境实拍](https://mschool.zhongkao.com/school/sxgl/85734/xxhj/)及[历年校园风貌](https://m.zhongkao.com/ty/e/20120918/50582955dba61.shtml)中的室内色彩、窗帘、风扇与地理实验室设备，制作教室、走廊和窗外庭院。地球仪和挂图轮廓使用 [Natural Earth 1:110m 陆地数据](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) |
| 其他建筑 | 沿用[第二版的校园参考资料](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v2/README.md)，包括报到图、[清徐融媒校园照片](https://www.sohu.com/a/902370325_121430044)和历年活动影像 |

这是山西省太原市清徐县徐沟中学的非官方校园模拟。资料跨越多个年份，未进行现场测绘。台阶数和高度、雕塑杆件及花坛图案、地面八字校训、教室楼层与位置、48 个课桌座位等均为推定设计。班级、人物、服装、课表和剧情属于游戏创作。公开照片和视频只用于建模参考，未打包进游戏。

## 开发与验证

仅修改源码时需要 Node.js、npm、Chrome 和上一级的 assets 目录。使用 Node.js 24 在本目录运行下列命令。构建器拒绝覆盖已有文件，再次构建请换新的输出文件名。

```powershell
npm install
node make.cjs candidate.html
node check-world.cjs
node test.cjs candidate.html
```

用 `npm test` 直接检查随附的 index.html。世界测试覆盖广场高差、旗台和雕塑方位、室内通行、人物落脚、相机碰撞与 144 条校园引导路线。浏览器测试覆盖三天剧情、支线、存读档、下载、四处室内、步行导览、视角切换、鸟瞰、多个视口和模拟触控。可用环境变量 `CHROME` 指定浏览器路径，`CAMPUS_SCREENSHOTS` 指向已有的空目录以保存测试截图。

渲染使用 [Three.js](https://github.com/mrdoob/three.js)（MIT）。树叶来自 Daniel Greenheck 的 [EZ Tree](https://github.com/dgreenheck/ez-tree)（[MIT](./assets/EZ-Tree-LICENSE.txt)）。天空与材质使用 [Poly Haven](https://polyhaven.com/)（CC0），具体资源见[第二版清单](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v2/README.md)。[Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 数据为公有领域。授权文本和来源说明随离线文件内嵌。
