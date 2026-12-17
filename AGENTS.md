# 徐沟中学校园模拟器维护约定

用户要求每次完成项目更新时同步本地、GitHub 和 Gitee。主仓库 `origin` 为 `https://github.com/hellotian523/Xugou-High-School-Simulator.git`，镜像 `gitee` 为 `https://gitee.com/tian523/xugou-high-school-simulator.git`，仅限本项目。

- 开工时检查工作区和远端地址，获取远端最新提交。工作区干净且可快进时用 `git pull --ff-only` 更新本地。保留未提交的用户改动，遇到冲突不得强推或丢弃更改。
- `main` 根目录只保留最新版。直接更新源码、根目录 `index.html` 和相关说明，不再创建版本副本目录。历史更新用 Git 提交管理，正式发布新版本时创建并推送对应的版本标签，保留已有标签。
- 先验证构建和受影响的功能。提交前检查差异，排除凭据、本机缓存、临时文件及无关改动。演示视频用 Git LFS。
- 每次完成更新都在本地提交。对两个远端分别运行 `git ls-remote <远端> refs/heads/main`，与本地 `git rev-parse HEAD` 比对。落后时用 `git push <远端> main` 补推并复核。新发布的标签也要分别推送和核对。失败时保留本地提交并说明未同步的远端。
- Gitee 镜像共用 GitHub 上的 LFS 视频。新克隆中如需推送到 Gitee，设置 `git config --local remote.gitee.lfsurl https://github.com/hellotian523/Xugou-High-School-Simulator.git/info/lfs`。
