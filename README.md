# 徐中时光 · 徐沟中学 3D 校园模拟器

> **中楼内部候选版**　请下载[本分支的离线入口](https://github.com/hellotian523/Xugou-High-School-Simulator/raw/refs/heads/candidate/teaching-interior-r41/index.html)核对四层布局。见[班位、梯口和门窗依据](TEACHING-INTERIOR-AUDIT.md)及[实走记录](HANDOFF.md)。下方在线版、镜像和 V11.1 历史截图仍对应原有版本。

[![从徐沟中学南校门进入游戏 · 点击在线游玩](preview/remodel-gate.jpg)](https://hellotian523.github.io/Xugou-High-School-Simulator/)

**[在线游玩](https://hellotian523.github.io/Xugou-High-School-Simulator/)**　·　[下载离线版](https://github.com/hellotian523/Xugou-High-School-Simulator/raw/refs/heads/main/index.html)　·　[Gitee 国内镜像](https://gitee.com/tian523/xugou-high-school-simulator)　·　[校园漫游](#校园漫游)　·　[操作指南](#操作指南)　·　[历史版本](https://github.com/hellotian523/Xugou-High-School-Simulator/tags)

> 点击校门图片即可在线游玩，单文件约 17 MB。推荐使用支持 WebGL 2 的 Chrome 或 Edge。网页版和本地离线版的存档相互独立。
>
> 离线游玩只需保存一个 `index.html` 文件。若下载时出现一页代码，按 **Ctrl + S** 另存为 `index.html`，确认文件名末尾没有 `.txt`，双击打开即可。

九月一日，早上 7 点 20 分。你站在西大街上，隔着马路看见校门上「徐沟中学」四个红字。穿过双钟塔下的通廊，一直走到国旗下。第三张分班榜上，有你的名字。

《徐中时光》是一款以山西省太原市清徐县徐沟中学为原型的非官方校园模拟游戏。你可以跟着高一（6）班的课表度过开学前三天，也可以打开地图，走一遍记忆里的上学路。

## V11.1 · 核心建筑群重绘

[查看更新前后的四组同机位实机对比](preview/remodel-core-before-after.jpg)

本轮重画南校门、双钟塔办公楼、中楼两翼、北楼实验楼、高三区、田径场、主路、庭院与金河红楼，并同步重做这些建筑原有的可进入空间。对照图左列是更新前，右列是重绘版，均为本地 1280 × 800 画面。

| 对照图 | 内容 |
| --- | --- |
| [校园主景](preview/remodel-core-before-after.jpg) | 南门、双钟楼、中楼 2421 班、田径场和金河中庭 |
| [可进入空间](preview/remodel-core-interiors-before-after.jpg) | 办公楼沙盘、中楼外廊、地理教室、北楼教室与实验室、金河红楼 |
| [建筑与道路](preview/remodel-core-details-before-after.jpg) | 校训石、北楼、主路、红楼南立面、主席台与升旗台 |
| [庭院与范围核对](preview/remodel-grounds-before-after.jpg) | 梅兰竹菊、小花园、廊桥和下沉广场 |

`preview/remodel-cameras.json` 保存 25 个固定机位。重新生成机位画面可运行 `node test-views.cjs`。

| 叶小满的校服与书包 | 林荫路上的秋色 |
| --- | --- |
| [![叶小满的刘海、校徽与背带](preview/v11-1-friend.jpg)](preview/v11-1-friend.jpg) | [![南门附近的金色树冠和绿篱](preview/v11-1-alley.jpg)](preview/v11-1-alley.jpg) |
| **主楼的玻璃幕墙** | **中楼西翼门廊** |
| [![教师办公楼的分格玻璃和檐口](preview/v11-1-school.jpg)](preview/v11-1-school.jpg) | [![树荫下的中楼西翼入口和窗框](preview/v11-1-entry.jpg)](preview/v11-1-entry.jpg) |

靠近[小橘](preview/v11-1-kitten.jpg)，它会抬头看你。完成好友邀约，收下留言时，主角和同学会挥手或比耶。横竖屏合照都保留完整手势。已经存在纪念册里的照片会保留原样。

## 课后时光与校园沙盒

按 **J** 或点击右上方的 **玩法中心**。想接着上课，点「继续校园生活」再按 **Q**。课余活动随时开放，三天结束后也能回来补齐收藏。

### 七项课余玩法

| 去哪里 | 可以做什么 |
| --- | --- |
| 体育馆 · 篮球投篮 | 自由练习或挑战 30 秒纪录。黄线进入绿区时按空格或点「投篮」。第一次出手开始计时，单轮投进三球可获「神投手」。 |
| 田径场 · 接力训练 | 自由练习、100 米计时，或归还水壶后与高远约战。成绩从起跑算到第五次迈步，每次失误加 1.5 秒。约战在 8.50 秒内踩准至少四次可获「疾风少年」。 |
| 天文馆 · 寻星之旅 | 在球幕厅认星，按 **E** 前往寻星镜。分别找到摇光和牛郎星，收集两幅星图。 |
| 摄影社 · 取景委托 | 选好取景地，对准目标按 **P** 或点相机，在照片下点「交付」。拍齐南门、穹顶、舞台三张明信片。 |
| 校园彩蛋 · 小橘的线索 | 从树下的小橘、宿舍附近的旧照片和石桥上的暗记，拼出一段校园往事。 |
| 同学录 · 好友邀约 | 认识叶小满、陈默、苏禾、高远和程雨，赴约并收下留言。即使约战输给高远，赛后也可以读他的故事。 |
| [成长与纪念册](preview/v11-album.jpg) | 查看六个称号的解锁条件、个人纪录、三张作品和五张合照。点合照能重读留言。第三晚的主结局会保留当时的成绩，后续收集不会改写它。 |

| 体育馆 · 限时投篮 | 同学录 · 苏禾的留言 |
| --- | --- |
| [![篮球飞向篮筐，下方显示节奏条与剩余时间](preview/v11-basketball.jpg)](preview/v11-basketball.jpg) | [![同学合照和故事「最后一球」](preview/v11-classmate.jpg)](preview/v11-classmate.jpg) |

### 破坏模式 · 无人校园副本

**自由破坏** 有 32 处可互动建筑，共 134 个分段。点击楼体，看选中的一段倒塌，观察烟尘散开后留下的缺口。进度自动保存，点「复原」并确认即可重建。退出后回到校园生活中的原位置，人物、建筑和课表照旧。

**挑战模式** 每局从完整副本开始，只保留个人纪录、星级、称号和配色。

| 挑战 | 规则 |
| --- | --- |
| 限时积分赛 | 60 秒内击碎尽可能多的分段。2.6 秒内接上下一次命中就能连击，每段从 100 分起，最高 300 分。 |
| 目标关卡 | 三关分别用 6、8、9 次机会清除 3、5、7 个橙色标记。击中未标记的分段也会消耗机会。过关得一星，每剩一次机会多一星，最高三星。 |
| 成就挑战 | 单局打出四连击、点亮四处建筑、击碎十二段。已获得的称号会保留，可在「烟火收藏册」切换晚霞、[极光](preview/v11-aurora.jpg)和星云配色。 |
| 无尽模式 | 首轮 30 秒、两个随机目标。通过后逐步增加目标、缩短时限，最多六个目标、最短 13 秒。每轮超时记一次失误，成功不会清零，累计第三次失误结算。 |

| 限时积分赛 · 四连击 | 目标关卡 · 星火满园 |
| --- | --- |
| [![四个分段先后出现火光、碎块和烟尘](preview/v11-streak.jpg)](preview/v11-streak.jpg) | [![鸟瞰视角下的七个橙色标记](preview/v11-targets.jpg)](preview/v11-targets.jpg) |

**副本操作**　按 **F** 在鸟瞰和第一人称之间切换。**G** 聚焦下一处，**E** 或空格触发中心准星，**Esc** 暂停。鸟瞰时拖动旋转，滚轮或双指缩放，**Home** 回到全景。第一人称用 **WASD** 或左下区域移动，拖动转头。触屏也可以直接点楼体或橙色标记。想跳过倒塌和粒子动画，可在校园设置中开启「减少场景动画」。

## 图书馆穹顶下的星空

按 **M** 选择 **走进图书馆**，再按 **M** 选 **球幕厅** 或 **天文观测室**，可以直接到达。想自己走上去，可以沿书架西端往北走，从写着「天文天象馆」的门进去。

1. 在二楼 **电子检索台** 选「步行去球幕厅」，沿北楼梯上两层，穿过玻璃连廊。
2. 走近中央的天象仪按 **E**，抬头看北斗七星，转身找夏季大三角。两幅星图是教学示意，不随日期和时间变化。
3. 在天象仪菜单选「步行去观测室」。再上一层，在折射望远镜旁按 **E** 看寻星镜。按 **G** 返回借阅处，按 **X** 一路走出西门。

| 球幕厅 · 北斗七星 | 观测室 · 折射望远镜 |
| --- | --- |
| [![环形灯带、后倾座椅和天象仪](preview/planetarium.jpg)](preview/planetarium.jpg) | [![穹顶下的望远镜与寻星镜](preview/observatory.jpg)](preview/observatory.jpg) |

## 在中楼找自己的班

按 **M**，选择 **走进中楼西翼**。进门按 **E** 查看楼层索引，选「步行去四层 · 2402 班黑板」。沿南侧外廊往东走，到中廊转向 2424 班西侧的主楼梯，折返上四楼后向西走。2420 班东侧的楼梯只通一、二层。

按 **G** 的目的地取决于入楼口。从西翼南门进入会走到一层 2421 班的剧情讲台，从东翼南门或中廊进入会走到一层 2424 班黑板。按 **X** 可步行出楼。

两翼共有 **24 间按 2024 级报到图编号的教室**。在地图里选好东翼或西翼，进楼后再次按 **M**，可以直接按班号找教室。下表每行从西向东排列。

| 楼层 | 西翼开放区域 | 东翼班号 |
| --- | --- | --- |
| 四层 | 2401、2402 | 2403、2404、2405、2406、2407 |
| 三层 | 2414、2413 | 2412、2411、2410、2409、2408 |
| 二层 | 外廊，分间与用途待核 | 2415、2416、2417、2418、2419 |
| 一层 | 南门厅、楼层索引，其余分间待核 | 2424、2423、2422、2421、2420 |

一层中廊可从北侧和南侧进入。西墙有校友画面中的女厕门，内部没有足够的资料，暂未开放。高一（6）班是剧情班级，借用一层 2421 班场景。

地图的「室内漫游」分别列出中楼东翼和西翼。两处南门厅和中廊南北口都可以步行进出。点下方实机截图可以看大图。

查看 [中楼四层平面与实走示意](preview/teaching-plan.svg)。斜纹区域表示分间仍待核实。

| 一层 · 东翼南门、2421 班和东梯 | 二层 · 2417 班。室内陈设未知，保留空房占位 |
| --- | --- |
| [![一层从东翼南门进入，经外廊和 2421 班到东梯](preview/teaching-1f.jpg)](preview/teaching-1f.jpg) | [![二层 2417 班门窗与空室占位，家具和讲台方向没有图证](preview/teaching-2f.jpg)](preview/teaching-2f.jpg) |
| 三层 · 2413 班。室内陈设未知，保留空房占位 | 四层 · 2403 班。室内陈设未知，保留空房占位 |
| [![三层 2413 班门窗与空室占位，家具和讲台方向没有图证](preview/teaching-3f.jpg)](preview/teaching-3f.jpg) | [![四层 2403 班门窗与空室占位，家具和讲台方向没有图证](preview/teaching-4f.jpg)](preview/teaching-4f.jpg) |

| 西翼三层 · 2414 班 | 西翼四层 · 傍晚的外廊 |
| --- | --- |
| [![阳光照在值日表上，黑板上画着正弦曲线](preview/west-2414.jpg)](preview/west-2414.jpg) | [![从楼梯口向西看，依次是 2402 班和 2401 班](preview/west-gallery.jpg)](preview/west-gallery.jpg) |
| **高三教室 · 早自习** | **中楼东翼 · 2407 班** |
| [![蓝窗帘、课桌上的练习册和讲台上方的屏幕](preview/senior.jpg)](preview/senior.jpg) | [![从后门看中楼四层教室](preview/east.jpg)](preview/east.jpg) |
| **实验楼 · 化学实验室** | **游泳馆 · 出发台** |
| [![深绿色实验台上的水槽、龙头和排风罩](preview/chemistry.jpg)](preview/chemistry.jpg) | [![从出发台看泳道与转身旗](preview/pool.jpg)](preview/pool.jpg) |
| **学生餐厅 · 就餐大厅** | **学生公寓 · 六人间** |
| [![立柱上的电视与橙色圆凳](preview/dining.jpg)](preview/dining.jpg) | [![靠窗的书桌、书架与两侧上下铺](preview/dorm-six.jpg)](preview/dorm-six.jpg) |

<details>
<summary>再逛逛艺术馆</summary>

按 **M** 选择 **11 艺术馆**，从下沉广场一侧看[艺术馆西门](preview/arts-west.png)。沿斑马线走进玻璃门，正前方的台阶通向影剧院。按 **G** 跟随导览穿过观众席，从侧边登台，按 **E** 彩排《放学铃》。

| 从后排看舞台 | 从舞台回望观众席 |
| --- | --- |
| [![红色幕布、钢琴与舞台灯](preview/auditorium.png)](preview/auditorium.png) | [![三片座区与白色编号椅套](preview/stage.png)](preview/stage.png) |

</details>

## 开学三天

第一次进校，在南校门按 **G**，跟随导览走到国旗下。靠近分班榜按 **E**，找到班级，领走你的校园卡。

| 日程 | 这一天会发生什么 |
| --- | --- |
| 9 月 1 日 · 初到徐中 | 走到中楼东翼一层 2421 班讲台前上课，去餐厅选午饭，下午跑一场 100 米，晚自习后回到 302 室。 |
| 9 月 2 日 · 社团招新 | 和叶小满晨读，上完科学课，去图书馆画一张社团海报，傍晚亲手送出去。 |
| 9 月 3 日 · 秋日运动会 | 领号码布，参加 4 × 100 米接力，筹备校园广播，19 点在艺术馆登台演奏。 |

课间可以去找小橘，或留意跑道边的蓝色水壶。把水壶还给高远，他会教你接力赛的节奏。三天结束后，翻开纪念册，还可以留在校园里自由探索。

## 校园漫游

按 **M** 打开地图。「室外地点」的 16 个编号可以带你去看建筑全貌。进楼后再打开地图，最上方会列出当前楼内的房间与互动点。

- **从校门到教室**　在南校门下抬头看[立体校名](preview/lettering.png)，穿过双钟塔办公楼，去[办公室](preview/office.jpg)看看老师的备课桌。从中楼一层中廊进入，沿外廊向东经过 2424、2423、2422 班，就到 2421 班了。
- **从中楼到北楼**　站在中楼东翼的外廊向南看，下面是竹苑。回到教室，北窗对面是北楼。走进北楼东侧的实验楼，沿北廊从西向东依次是仪器陈列室、[通用技术教室](preview/workshop.jpg)、化学实验室和生物实验室。
- **从篮球场到泳池**　体育中心东门厅北侧通往健身房，楼上是乒乓球区。沿光荣榜走入篮球主馆，西北角通往训练馆，也能从操场一侧的红框门进出。主馆南侧通羽毛球馆，从东门出馆向南到游泳馆。泳池目前只开放池畔步道。健身房在东翼的位置仍待实景核对。
- **从公寓到餐厅**　从 1 号公寓南门进楼，看看四人间、八人间和六人间的书桌与床位，出楼逛逛[医务室观察室](preview/clinic.jpg)。从餐厅南门中间那组玻璃门进去，沿取餐窗口走到大厅找一张空桌。
- **从下沉广场到艺术馆**　往东走，穿过[艺术馆西侧的路](preview/art-crossing.png)。进门右转，找导览牌，沿南廊依次逛[舞蹈练功房](preview/dance.png)、琴房、[乐队演奏室](preview/ensemble.png)和[画室](preview/atelier.png)。试奏、试听和画练习稿都不会推进课表。在地图上选 **走进艺术馆** 也可直达门厅。
- **从图书馆到东花园**　从图书馆西门上二楼，逛完[开架书库](preview/library.jpg)和[电子阅览室](preview/digital.jpg)，到假山水池边走走。按 **T** 换到傍晚，站在彩绘长廊旁按 **P**，把这时的光线留在明信片上。
- **从小操场到红楼**　选择地图上的 **14 金河中学 · 红楼**。从[南门](preview/south.png)走进[采光中庭](preview/atrium.png)，看完[书法展柜](preview/exhibition.jpg)再上东楼梯。二层可以[临写「永」字](preview/ink.png)，三层有[显微镜](preview/biology.png)，四层[计算机教室](preview/it.png)的南窗正对小操场。

## 操作指南

| 想做什么 | 键鼠操作 |
| --- | --- |
| 走动和转头 | **WASD** 移动，按住 **Shift** 加速，拖动鼠标转头。也可以点击地面自动走近。 |
| 互动和带路 | **E** 互动，**G** 跟随导览，**R** 步行去任务点，**Q** 直达。 |
| 课余活动与破坏模式 | **J** 打开玩法中心，选择课余活动、自由破坏、挑战模式或烟火收藏册。 |
| 查看地图和物品 | **M** 打开地图，**B** 查看书包、日记和纪念品。 |
| 看风景 | **C** 切换室外视角，**F** 鸟瞰，**T** 切换光照，**P** 拍照，**V** 开关声音。 |
| 离开房间 | **X** 沿路线走向出口。按 **Esc** 可停止带路，停止后再按可直接离开。 |

**触屏**　左下方拖动行走，右侧滑动转头，靠近人物或物品后点互动按钮。

**存档**　V11.1 沿用 V7 至 V11 的校园存档。旧存档若落在新增的墙壁或家具里，游戏会把你移回入口附近，保留课表进度、日记和物品。请用原来的浏览器打开同一网址或同一路径下的文件。换浏览器、移动文件或清理网站数据可能导致原进度无法读取。

校园生活和纪念册、自由破坏、挑战纪录分开保存在本机浏览器中。「重新入学」会清空校园生活及纪念册，「复原」只清空自由破坏进度，两者都会保留挑战纪录。相册内保存缩略图，想保留原图请在拍照时下载。浏览器拒绝写入存档时，刷新或关页会丢失本次未保存的进度。

## 关于这座校园

封面取自游戏中的南校门。门后带两座钟塔的是教师办公楼，大家熟悉的「红楼」是小操场北侧的金河中学教学楼。

校园布局和南校门参考了 [2024 级新生报到资料](https://www.sohu.com/a/803279307_121123761)和玩家反馈。双钟塔前的[石座与金属雕塑](preview/monument.png)参考了[校园照片](https://www.sohu.com/a/902370325_121430044)。红楼的围合外形、拱形采光顶、临操场的红墙和屋顶校名参考了[《美丽徐沟中学》中的航拍画面](https://www.bilibili.com/video/BV1tT4y1M73B/?t=147)。

报到图标出了中楼东翼 20 个班和西翼 4 个班的楼层与相对位置。两翼按[校友版的中廊、外廊和两处梯口](TEACHING-INTERIOR-AUDIT.md)连通，西翼未标区域保留空白。校友版对隔间、楼梯位置和级数有估计成分。高三教室的蓝色窗帘、格栅吊灯、黑板中央的屏幕、墙钟和讲台参考了[山东大学文学院 2026 年 8 月在徐中的活动照片](https://www.lit.sdu.edu.cn/info/1054/5985.htm)。

[校园环境图集](https://mschool.zhongkao.com/school/sxgl/85734/xxhj/)里能看到地理教室的两幅地图、化学实验台、通用技术教室、图书馆书架、餐厅的挂式电视和健身房器械。宿舍三种房型与桌柜分配参考了[申请方的住宿介绍](https://www.applysquare.com/m_i-cn/S3414000640/)。

图集里可以看到屋顶的大小穹顶。[学校设施介绍](https://bkso.baidu.com/item/%E6%B8%85%E5%BE%90%E5%8E%BF%E5%BE%90%E6%B2%9F%E4%B8%AD%E5%AD%A6/7533138?fromModule=lemma_inlink)提到天文天象馆。暂未找到馆内平面图或设备实拍。游戏按既有楼体比例在大穹顶放置球幕厅、小穹顶放置观测室，楼梯、连廊、20 个座位和仪器外形均为推定。星图参照 NASA 的[北斗七星](https://science.nasa.gov/image-article/apod-2011-june-24-the-big-dipper/)与[夏季大三角](https://science.nasa.gov/solar-system/skywatching/night-sky-network/summer-triangle-corner-altair/)资料绘制。

艺术馆主入口朝向由玩家指正。建筑高低关系参考了[校园航拍约 1 分 41 秒处](https://www.bilibili.com/video/BV1tT4y1M73B/?t=101)。影剧院的幕布、台口、灯具、白色编号椅套和后墙参考了[徐沟中学、金河中学 2018 年表彰大会现场照片](https://www.sohu.com/a/257705076_689456)。[学校设施介绍](https://mschool.zhongkao.com/school/sxgl/85734/xxhj/)列出了影剧院和四类专业教室。

公开资料来自不同年份，缺少完整室内平面图。游戏选取了有代表性的楼层和房间。医务室内部、泳池尺寸与泳道数、实验楼和艺术馆的房间次序、家具间距及座位数量按画面比例与通行需要推定。剧院的 20 排、760 个座位仅供场景表现。课件、展演横幅、人物与故事为游戏创作。

## 版本与开发

V11.1 在 Three.js 里生成和组装新增细节，沿用现有 Blender 部件。人物的站姿与合照手势分开控制，参考了 [Three.js 的角色动作示例](https://github.com/mrdoob/three.js/blob/r180/examples/webgl_animation_skinning_morph.html)。树木借鉴 [EZ-Tree 的多级细节方案](https://github.com/dgreenheck/ez-tree#levels-of-detail-lods)，按距离减少枝叶。窗格明暗用画布纹理绘制，参考 [THREEx.ProceduralCity](https://github.com/jeromeetienne/threex.proceduralcity/blob/master/threex.proceduralcity.js)。这些改动不增加运行时下载。

[GitHub 主仓库](https://github.com/hellotian523/Xugou-High-School-Simulator)和 [Gitee 镜像](https://gitee.com/tian523/xugou-high-school-simulator)的 `main` 根目录维护最新版。也可以从 Gitee 克隆最新版，进入项目目录双击 `index.html`。

```sh
git clone --depth 1 https://gitee.com/tian523/xugou-high-school-simulator.git
```

要体验旧版，在 [Git 标签](https://github.com/hellotian523/Xugou-High-School-Simulator/tags)中选择对应版本，下载该版本根目录的 `index.html`。V3 和 V5 的导览视频由 GitHub LFS 托管，Gitee 只保存视频指针。通过 Gitee 克隆后切换到这两个标签时，可用 `git -c lfs.url=https://github.com/hellotian523/Xugou-High-School-Simulator.git/info/lfs switch --detach v3`，将 `v3` 换为所需标签。运行游戏无需视频。

<details>
<summary>从源码构建并运行测试</summary>

准备 Node.js 24 和 Chrome，在仓库根目录运行以下命令。构建器会拒绝覆盖已有文件，再次构建时请换一个输出文件名。

```powershell
npm install
npm run check
node make.cjs candidate.html
node test-play.cjs candidate.html
node test.cjs candidate.html
```

场景检查覆盖 613 条室内路线和 288 条室外路线，核对双穹顶位置、北楼梯和连廊净空、两翼 24 个班号、折返楼梯的踏步高度、讲台和艺术馆舞台的实际网格，也检查道路、主席台、泳池边界及 134 个分段的选取、碰撞和复原。模型检查包括近景与鸟瞰的树木数量、人物顶点和法线、鞋底高度、合照后手臂复位及小橘抬头。规则测试检查计时、连击、星级、无尽失误、奖励、投篮轨迹和存档读取。

浏览器脚本在断网环境测试三天剧情、13 处室内、进出楼、旧存档恢复、球幕星图、试奏、截图、书法交互、横竖屏和模拟触控。`test-play.cjs` 另测七项课余玩法、四种挑战、暂停、重开、跨模式存档隔离和通关后收集。可用环境变量 `CHROME` 指定浏览器路径。运行 `npm test` 会对根目录的 `index.html` 和当前源码执行上述检查。

</details>

<details>
<summary>校园、红楼、艺术馆与室内设施的 Blender 源模型、导出和检查</summary>

- [校园模型](modeling/campus.blend)包含南校门、伸缩门、校名与校训立体字、校训石、窗框、空调外机、两种路灯、花盆和植株、长椅、课桌椅和书包。游戏按名称读取[导出的部件](modeling/campus.glb)，以米为单位放到场景里。中楼首层 2424 班按五排布置，其余四班按七排布置。2421 班每排三组三座，共 63 套桌凳。楼上桌列借用同开间布置，实际座次与讲台方向待核。
- [红楼模型](modeling/jinhe-r19.blend)含主体结构、楼板、窗洞、门厅、楼梯、栏杆和拱形顶。游戏加载[导出的 GLB](modeling/jinhe-r19.glb)，在 [jinhe.js](jinhe.js) 中应用材质与校名，在 [jinhe-interior.js](jinhe-interior.js) 中布置室内家具和碰撞范围。原有 jinhe.blend 和 jinhe.glb 保留供复核。
- [艺术馆模型](modeling/arts.blend)包含门柱、立体馆名、剧院座椅、幕布、舞台灯、钢琴、大提琴、画架等 18 个部件。[GLB](modeling/arts.glb) 导入后分别由 [arts.js](arts.js)、[auditorium.js](auditorium.js) 和 [art-interior.js](art-interior.js) 组装外立面、剧场和教学空间。座椅与扶手共用网格，编号共用一张贴图。
- [室内设施模型](modeling/fixtures.blend)包含实验台、制图桌、吊灯、风扇、绿框圆钟、健身单车、转椅、书挡、笔筒和叠被等 19 个部件。[导出的 GLB](modeling/fixtures.glb) 共 12,320 个三角面。教室与实验楼共用门窗构件，室内设施随首次进入各楼加载。
- [天文天象馆模型](modeling/astronomy.blend)包含天象仪、折射望远镜和后倾座椅。[导出的 GLB](modeling/astronomy.glb) 共 14,396 个三角面。座椅复用同一套网格，球幕、穹顶和通道由 [astronomy.js](astronomy.js) 组装。
- 项目内的 [blender-skills](https://github.com/EL4CTEO/blender-skills/tree/164b01d081a3a45920402b527c0dddb4b02a3b14) 采用 MIT 许可，位置为 `.agents/skills`。本次选用 blender-core、blender-environment-kits 和 blender-asset-qa。许可见[项目副本](.agents/blender-skills-LICENSE.txt)。
- 只构建游戏无需安装 Blender。重建模型使用 Python 3.13 和 `bpy==5.3.1`，立体字使用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 与 [Iansui](https://github.com/google/fonts/tree/main/ofl/iansui)（[SIL OFL 1.1](https://github.com/google/fonts/blob/main/ofl/mashanzheng/OFL.txt)）。把两种字体下载到下列命令指定的位置。每次生成请使用新目录。

```powershell
python modeling/campus.py MaShanZheng-Regular.ttf candidate-model/campus
python modeling/jinhe.py candidate-model/jinhe
python modeling/arts.py MaShanZheng-Regular.ttf candidate-model/arts
python modeling/fixtures.py candidate-model/fixtures
python modeling/astronomy.py candidate-model/astronomy
python modeling/check.py candidate-model/campus/campus.blend candidate-model/jinhe/jinhe-r19.blend candidate-model/arts/arts.blend candidate-model/fixtures/fixtures.blend candidate-model/astronomy/astronomy.blend
```

运行 `python modeling/check.py` 可直接检查仓库内的五套源模型，其中三套是本轮核心重绘，再将对应的 GLB 导回空场景核对。纹理坐标按材质的实际铺贴尺寸重复使用，相接构件保留独立顶点和隐蔽面。另做光照贴图烘焙时需展开独立的 UV。

</details>

Three.js、[fflate](https://github.com/101arrowz/fflate/blob/v0.8.2/LICENSE) 和 [EZ Tree](assets/EZ-Tree-LICENSE.txt) 使用 MIT 许可。Poly Haven 天空与材质采用 CC0，Natural Earth 地理数据属于公有领域。详见[素材来源](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v4/README.md)。
