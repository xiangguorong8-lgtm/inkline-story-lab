# 上线状态

页面已发布：

https://xiangguorong8-lgtm.github.io/inkline-story-lab/

仓库：

https://github.com/xiangguorong8-lgtm/inkline-story-lab

## 后续更新

修改 `story-service/site` 后，先把 `main` 推送到 GitHub，再运行：

```powershell
.\story-service\tools\deploy-pages.ps1
```

脚本会把 `story-service/site` 提取成 `gh-pages` 分支并触发 Pages 构建。当前 GitHub Actions 发生故障时，这条发布路径仍可单独使用。

不要将 `.env`、客户资料、Chrome 登录目录或未公开稿件提交到公开仓库。
