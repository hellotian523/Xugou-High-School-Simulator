# 徐中时光 · 从门厅到书桌

用 Chrome 或 Edge 打开 [离线版](index.html)。所有资源已内嵌，建议开启硬件加速。可先看 [48 秒室内漫游](preview/tour.mp4)。影片使用本版游戏模型演算，含配乐和单独编排的镜头。

## 住校生活

从南校门按 **M**，选择「走进学生餐厅」「走进学生公寓」或「走进图书馆」。选择编号地点先到楼外，按 **G** 可由室外走进门厅，自动找到目标。**E** 互动，**X** 步行出楼，**Esc** 关闭对话、停止带路或回到室外。**WASD** 移动，拖动转头，点击地面行走。在楼内按 **M** 选房间或物品。

- [学生餐厅](preview/hall.png)有南门厅、[取餐走廊](preview/window.png)、[打饭窗口](preview/server.png)和成排餐桌。
- 从[一层门厅](preview/entry.png)登上三层[公寓走廊](preview/corridor.png)，可以参观[四人间](preview/four.png)、[六人间](preview/six.png)和[八人间](preview/dorm.png)。八人间内可写日记、整理床铺。
- 由图书馆西门上到[开架阅览室](preview/books.png)。在[电子检索台](preview/digital.png)选择校史或诗集，角色会走到[相应书架](preview/shelves.png)。视听座位可以试听乐曲。

## 资料与限制

室外与室内的影像资料、年份及素材许可见[第四版说明](https://github.com/hellotian523/Xugou-High-School-Simulator/blob/v4/README.md)。[校园图集](https://mschool.zhongkao.com/school/sxgl/85734/xxhj/)记录了阅览、视听等功能，[报到资料](https://www.sohu.com/a/803279307_121123761)提供分楼及床位编号线索。餐厅窗口数量、楼梯方向、楼层和室内格局为游戏近似。1-302-1 为演示编号。没有实地测绘，人物和故事为虚构。

本版进度使用独立浏览器存档。运行 `node check-world.cjs` 可检查模型和通行，`node test.cjs` 可用本机 Chrome 离线复测。使用上一级 assets 和 package.json 指定的依赖，执行 `node make.cjs candidate.html` 构建新的离线文件。构建器会拒绝覆盖已有文件。
