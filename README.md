# 徐中时光 · 教学楼与红楼

在支持 WebGL 2 的 Chrome 或 Edge 中打开 [index.html](index.html)，建议开启硬件加速。模型、贴图、声音和程序都在这个离线网页中。第六版使用独立的浏览器存档，原版至第五版的文件与进度保留。不同浏览器或不同文件路径的存档可能不互通。

[室内实机预览](preview/inside.jpg) · [教学楼楼梯](preview/teaching.png) · [红楼门厅](preview/red-stair.png) · [晚自习](preview/night.png)

## 进楼探索

按 **M**，选择「走进教学楼」或「走进红楼」可从门厅开始。想亲自从室外走进去，就在地图选编号地点，按 **WASD** 移动，拖动转头。也可以在楼外按 **G** 自动带路，中途按 **Esc** 停下。楼内按 **M** 选房间或物品，走近后按 **E** 互动。按 **X** 沿楼梯走回入口，按 **Esc** 直接回到室外。

| 地点 | 入口与路线 |
| --- | --- |
| 07 红楼 · 教师办公楼 | 从南门朝双钟塔走，进中央通廊后右转。可逛[一层校史展廊](preview/history.png)，上楼到[荣誉廊](preview/gallery.png)，进入[教师办公室](preview/office.png)或[教研室](preview/meeting.png)。在陈列柜前按 E 可选路线。 |
| 08 中楼 | 从西翼南面进门，上到[二层外廊](preview/corridor.png)。面向庭院时，左边依次是[高一六班](preview/class.png)、[地理教室](preview/geo.png)和[物理教室](preview/physics.png)，右边是[美术教室](preview/art.png)。可观察单摆，试做海报。保存练习稿不会改课表或书包里的正式作品。 |
| 11 艺术馆 | 按 M 选「艺术馆西路口」检查[西侧道路](preview/road.png)。路面接到横路，北段由餐厅西侧另一处路口继续向北。灯杆、花池和长椅已移出车道。 |
| 02 田径场 | [主席台](preview/stand.png)设在远离学生公寓的西侧，朝向场内。再按 M 选「从球门后看主席台」，从[南球门后向北](preview/field.png)看，左边是红顶主席台，右边是蓝棚看台。 |

餐厅、公寓和图书馆也可以由室外步行入内，详见[住校生活说明](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v5/README.md)。**Q** 直达当前任务，**R** 自动走到任务点，**B** 看书包和日记，**C** 切换室外视角，**T** 预览光照，**F** 鸟瞰，**P** 拍照。触屏左下方拖动行走，右侧拖动转头。进楼后也可以点击左侧带路按钮和地图中的「沿过道步行出楼」。

## 模拟范围

「红楼」按南门对面的红色双钟塔办公楼理解，未核实校内俗称。主席台方向根据用户反馈调整。建筑外观与大致位置参考[双钟塔资料](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v2/README.md)、[教学区与广场资料](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v3/README.md)、[校园图集和航拍](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v4/README.md)。这些资料来自不同年份，未用于实地尺寸测绘。开放的是中楼西翼和红楼东侧的部分空间。入口、室内格局、器材、荣誉柜展品和练习为游戏设计。人物、课程和剧情为虚构。

## 复测与重建

使用 Node.js 24、本机 Chrome 和根目录下的 assets。构建器会拒绝覆盖同名文件。

```powershell
npm install
node check-world.cjs
node make.cjs candidate.html
node test.cjs candidate.html
```

`check-world.cjs` 检查场地、道路接缝、主席台位置、门口对齐、楼梯高度、家具碰撞、127 组室内路线及 160 条校园路线。`test.cjs` 使用离线 Chrome 检查剧情、存档、拍照、进出楼、交互、视口和模拟触控。设置 `CHROME` 可指定浏览器路径，设置 `CAMPUS_SCREENSHOTS` 可保存测试截图。已发布版本可用 `npm test` 复测。

授权由构建器写入单文件。Three.js 和 EZ Tree 使用 MIT 许可，Poly Haven 天空与材质使用 CC0，Natural Earth 地理数据属于公有领域。来源和许可链接见[第四版说明](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v4/README.md)。
