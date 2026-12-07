# 永久上线路径

页面目前可通过临时 Cloudflare Tunnel 预览。长期获客建议使用 GitHub Pages：

1. 安装 GitHub CLI：`winget install --id GitHub.cli -e`。
2. 登录：`gh auth login`，选择 GitHub.com 和浏览器登录。
3. 在当前项目根目录创建公开仓库。
4. 推送 `main` 分支。
5. 仓库 Settings → Pages → Source 选择 `GitHub Actions`。
6. 工作流会发布 `story-service/site` 目录。

不要将 `.env`、客户资料、Chrome 登录目录或未公开稿件提交到公开仓库。
