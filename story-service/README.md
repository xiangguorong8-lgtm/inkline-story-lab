# Inkline Story Lab | 墨澜故事工坊

Structural diagnosis for serialized fiction. Inkline Story Lab helps authors
find why readers stop in the first three to five chapters, then turn the
diagnosis into a goal, obstacle, choice, and cost map with priority repairs and
future hooks.

The service focuses on xianxia, wuxia, LitRPG, progression fantasy, Royal Road
serials, and other web-fiction formats. Work is limited to original or clearly
authorized manuscripts. No ranking, traffic, acceptance, or income is promised.

## Public pages

- English offer: https://xiangguorong8-lgtm.github.io/inkline-story-lab/en/
- Free chapter-drop checklist: https://xiangguorong8-lgtm.github.io/inkline-story-lab/story-audit-checklist.html
- Original before-and-after case: https://xiangguorong8-lgtm.github.io/inkline-story-lab/case/night-ledger.html
- Launch pilots: https://xiangguorong8-lgtm.github.io/inkline-story-lab/pilot/
- Active Fiverr listing: https://www.fiverr.com/s/p3l6ppl

## Chinese-language service

面向连载作者的前三至五章读者流失诊断、十章追踪审计和三十章结构重构。

固定入口：

- 中文首页：https://xiangguorong8-lgtm.github.io/inkline-story-lab/
- English landing page: https://xiangguorong8-lgtm.github.io/inkline-story-lab/en/
- Free chapter-drop checklist: https://xiangguorong8-lgtm.github.io/inkline-story-lab/story-audit-checklist.html
- Original diagnosis case: https://xiangguorong8-lgtm.github.io/inkline-story-lab/case/night-ledger.html
- Pilot offer: https://xiangguorong8-lgtm.github.io/inkline-story-lab/pilot/
- Active Fiverr listing: https://www.fiverr.com/s/p3l6ppl

Telegram：https://t.me/InklineStoryBot

## 当前产品

1. **前5章读者流失诊断**：首批99美元 / 499元，之后149美元 / 799元。判断读者为什么在前三至五章停止投入，并给出三处优先修复。
2. **10章追踪审计**：199美元 / 999元。检查第5—10章的节奏、回报点、支线和连续性。
3. **30章结构重构**：499美元 / 2,999元。重建主线、支线、人物目标、信息差和未来钩子。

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
- 7天内：发布5条诊断型X内容，完成10次有上下文的互动，获得1单99美元前5章诊断。
- 14天内：完整走通“咨询—报价—定金—交付—尾款—脱敏案例—复盘”。

不购买粉丝，不群发垃圾广告，不承诺收益，不接盗版续写和无授权同人商用。
