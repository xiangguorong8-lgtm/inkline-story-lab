# 墨澜故事工坊 · Inkline Story Lab

面向网文作者、短剧团队和小型内容机构的诊断、续写与出海包装服务。

固定页面：https://xiangguorong8-lgtm.github.io/inkline-story-lab/

Telegram：https://t.me/InklineStoryBot

## 当前产品

1. **首章急救**：199元。适合已有梗概但开篇留不住人的作者。
2. **30章抢救包**：899元。适合中段崩线、人物失焦或章尾无钩子的作品。
3. **连载推进**：4999元/6万字。按章纲、连续性台账和指定文风交付。
4. **出海试读包**：1999元。含英文试读、书名、简介、标签和文化改写说明。

所有报价均为首批验证价。正式接单前确认字数、版权归属、交付时间和修改次数。

## 立即运行

需要 Node.js 20 或更高版本。

```powershell
cd story-service
node tools/serve.js
```

浏览器打开 `http://127.0.0.1:8080`。

需要临时公网预览时，在页面服务保持运行的情况下另开终端：

```powershell
.\tools\cloudflared.exe tunnel --url http://127.0.0.1:8080 --protocol http2 --no-autoupdate
```

命令会输出一个 `trycloudflare.com` 临时网址。正式固定页面已经使用 GitHub Pages，不依赖本机开机状态。

## 接通 Telegram

1. 在 Telegram 中打开 `@BotFather`，发送 `/newbot`。
2. 按提示设置机器人名称和用户名。
3. 复制 `story-service/.env.example` 为 `story-service/.env`，填入机器人 Token。
4. 运行 `node tools/telegram-intake.js`。
5. 在落地页 `site/index.html` 的 `data-telegram` 中填写公开客服账号。

机器人会把客户提交的咨询写入 `story-service/leads/leads.jsonl`，不会自动收款或承诺交付。

## 首批验证目标

- 3天内：完成1套报价页、3份原创展示样稿、2套平台文案。
- 7天内：发布10条X内容，进入5个允许交流的创作社群，获得10份有效咨询。
- 14天内：成交1单199元试用或899元诊断包，完整走通“咨询—报价—定金—交付—尾款—复盘”。

不购买粉丝，不群发垃圾广告，不承诺收益，不接盗版续写和无授权同人商用。
