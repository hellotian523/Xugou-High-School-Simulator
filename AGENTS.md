# 徐沟中学校园模拟器维护约定

用户要求每次完成项目更新时同步本地和 GitHub。目标为 `https://github.com/hellotian523/Xugou-High-School-Simulator.git` 的 `main` 分支，仅限本项目。

- 开工时检查工作区和远端地址，获取远端最新提交。工作区干净且可快进时用 `git pull --ff-only` 更新本地。保留未提交的用户改动，遇到冲突不得强推或丢弃更改。
- `main` 根目录只保留最新版。直接更新源码、根目录 `index.html` 和相关说明，不再创建版本副本目录。历史更新用 Git 提交管理，正式发布新版本时创建并推送对应的版本标签，保留已有标签。
- 先验证构建和受影响的功能。提交前检查差异，排除凭据、本机缓存、临时文件及无关改动。演示视频用 Git LFS。
- 每次完成更新都在本地提交。检查 `git ls-remote origin refs/heads/main` 与本地 `git rev-parse HEAD` 是否一致。若本地提交尚未推送，执行普通的 `git push origin main` 再验证。失败时保留本地提交并告知用户原因。
