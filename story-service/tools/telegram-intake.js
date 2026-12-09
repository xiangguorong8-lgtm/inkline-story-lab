const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const envPath = path.join(root, '.env');
const leadsDir = path.join(root, 'leads');
const leadsPath = path.join(leadsDir, 'leads.jsonl');
const lockPath = path.join(root, 'leads', 'bot.pid');
let lockFd = null;

function acquireLock() {
  fs.mkdirSync(leadsDir, { recursive: true });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      lockFd = fs.openSync(lockPath, 'wx');
      fs.writeFileSync(lockFd, String(process.pid), 'utf8');
      return;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const oldPid = Number(fs.readFileSync(lockPath, 'utf8').trim());
      try {
        if (oldPid) process.kill(oldPid, 0);
        console.log(`Telegram intake bot is already running as PID ${oldPid}.`);
        process.exit(0);
      } catch (killError) {
        if (killError.code !== 'ESRCH') throw killError;
        fs.unlinkSync(lockPath);
      }
    }
  }
  throw new Error('Unable to acquire the Telegram bot lock.');
}

function releaseLock() {
  if (lockFd !== null) {
    try {
      fs.closeSync(lockFd);
      fs.unlinkSync(lockPath);
    } catch {
      // Best-effort cleanup during shutdown.
    }
  }
}

function loadEnv() {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();
acquireLock();

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error('缺少 TELEGRAM_BOT_TOKEN。请先创建 .env。');
  releaseLock();
  process.exit(1);
}

process.on('exit', releaseLock);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

const api = `https://api.telegram.org/bot${token}`;
let offset = 0;

const menu = {
  inline_keyboard: [
    [
      { text: '单章试诊 ¥199', callback_data: 'offer:pilotSingle' },
      { text: '三章诊断 ¥899', callback_data: 'offer:pilotThree' }
    ],
    [
      { text: '前5章流失诊断 ¥499', callback_data: 'offer:chapter5' },
      { text: '10章追踪审计 ¥999', callback_data: 'offer:chapter10' }
    ],
    [
      { text: '30章结构重构 ¥2,999', callback_data: 'offer:rebuild' },
      { text: '交付流程', callback_data: 'process' }
    ],
    [
      { text: '免费诊断 / Free audit', callback_data: 'audit' }
    ]
  ]
};

const menuEn = {
  inline_keyboard: [
    [
      { text: 'Opening Pilot · $29', callback_data: 'offer:pilotSingle' },
      { text: '3-Chapter Pilot · $129', callback_data: 'offer:pilotThree' }
    ],
    [
      { text: 'Chapter Drop Audit · $99', callback_data: 'offer:chapter5' },
      { text: '10-chapter Audit · $199', callback_data: 'offer:chapter10' }
    ],
    [
      { text: '30-chapter Rebuild · $499', callback_data: 'offer:rebuild' },
      { text: 'How it works', callback_data: 'process' }
    ],
    [
      { text: 'Free story audit', callback_data: 'audit' }
    ]
  ]
};

const offers = {
  pilotSingle: `单章开篇诊断 · ¥199

适合：第一章有人点开，却不知道读者为什么没有继续。

交付：一章（最多5,000字）的三处最高优先级结构修复、3个后续章尾钩子方向、1页诊断摘要，48–72小时内交付。

只接原创或明确授权作品。这是结构诊断，不包含逐句润色；不承诺签约、榜单、流量、平台审核或收益。

请发送：题材、目标平台、当前字数、第一章，以及三个最具体的问题。`,
  pilotThree: `三章连载诊断 · ¥899

适合：前三章有设定和事件，但追读动力不稳定。

交付：逐章读者流失判断、目标/阻力/选择/代价表、3处优先修复、10个未来钩子方向、1段改写示范，完整资料到齐后72小时内交付。

只接原创或明确授权作品；不包含整本重写，也不承诺签约、榜单、流量、平台审核或收益。

请发送：题材、目标平台、当前字数、前三章，以及三个最具体的问题。`,
  chapter5: `前5章读者流失诊断 · ¥499

首批5单优惠，之后恢复为 ¥799。

适合：前三至五章有人点开却留不住，或你知道“哪里慢了”，却不知道先改哪一处。

交付：逐章流失判断、目标/阻力/选择/代价表、主线承诺检查、3处最高优先级修复、未来10章钩子方向、1段改写示范。72小时内交付。

这是结构诊断，不是逐句润色，也不包含整本代写。

请直接发送：
1. 作品题材；
2. 当前字数；
3. 目标平台；
4. 你认为前三章最严重的三个问题；
5. 作品是否为原创或已获授权。`,
  chapter10: `10章追踪审计 · ¥999

适合：开篇可以，但第5—10章开始重复、支线变多或追读动力下降的连载。

交付：10章主线与支线节奏图、人物目标与秘密表、连续性台账、5/10章回报点检查、15个后续钩子、1次60分钟沟通。

请提供前10章或三万字样章、现有大纲，以及最困扰你的三个问题。`,
  rebuild: `30章结构重构 · ¥2,999

适合：已有前三万字，主线发散、角色动机反复，或需要重新规划下一阶段的连载。

交付：30章主线与支线重构、角色目标与信息差矩阵、连续性台账、3处关键节点改写、20个章尾钩子、1次90分钟沟通。

请提供前三章、当前大纲、目标字数和计划更新时间。只接原创或有明确授权的作品。`
};

const offersEn = {
  pilotSingle: `Opening Diagnosis Pilot · $29

For an opening chapter that feels slow, confusing, or emotionally flat.

You receive three priority structural repairs, three future chapter-hook directions, and a one-page diagnostic summary for one chapter up to 5,000 words or Chinese characters. Delivered within 48–72 hours.

Structural diagnosis only. Original or authorized work only. No promises of rankings, sales, platform acceptance, traffic, or income.

Send the genre, target platform, current word count, first chapter, and three specific problems.`,
  pilotThree: `Three-Chapter Drop Audit Pilot · $129

For an opening arc that introduces a world but does not yet make the next chapter inevitable.

You receive a chapter-by-chapter drop-off diagnosis, goal/obstacle/choice/cost table, three priority repairs, ten future hook directions, and one sample rewrite. Delivered within 72 hours after full intake.

Original or authorized work only. No full-book rewrite and no promises of rankings, sales, platform acceptance, traffic, or income.`,
  chapter5: `Chapter Drop Audit · $99

Founding rate for the first 5 projects; the regular price is $149.

For the first 3–5 chapters that readers open but do not continue, or when you know something is slow but not what to fix first.

You receive a chapter-by-chapter drop-off diagnosis, a goal/obstacle/choice/cost table, main-promise check, three priority repairs, ten future hook directions, and one rewritten sample. Delivered within 72 hours.

This is structural diagnosis, not line editing or a full manuscript rewrite.

Send:
1. genre;
2. current word count;
3. target platform;
4. the three biggest problems in the first three chapters;
5. confirmation that the work is original or authorized.`,
  chapter10: `10-Chapter Arc Audit · $199

For serials that start well but repeat, split into too many subplots, or lose momentum between chapters 5 and 10.

You receive a 10-chapter pace map, character motive and secret sheet, continuity ledger, payoff check at chapters 5 and 10, 15 future hooks, and one 60-minute call.

Send the first 10 chapters or a 30,000-word sample, the current outline, and your three biggest problems.`,
  rebuild: `30-Chapter Story Rebuild · $499

For drafts with 30,000+ words where the main arc scatters, motives keep changing, or the next stage needs a new plan.

You receive a rebuilt 30-chapter main and side arc, character motive and information-gap matrix, continuity ledger, three pivotal scene rewrites, 20 chapter hooks, and one 90-minute call.

Send the first three chapters, current outline, target length, and publishing schedule. Original or authorized work only.`
};

const auditZh = `免费单点诊断

先回答这5个问题：
1. 第一章改变了主角的什么处境？
2. 主角最想得到什么？
3. 她/他若失败，会失去什么？
4. 哪个选择已经无法撤回？
5. 下一章必须解决的新问题是什么？

把第一章和最新章各1000字、题材、目标平台一起发来。
我会指出一个最具体的结构问题，不收费，也不要求先加联系方式。`;

const auditEn = `Free one-point story audit

Answer these five questions:
1. What changes in the protagonist's situation in chapter 1?
2. What does the protagonist want?
3. What is lost if they fail?
4. Which choice is now irreversible?
5. What new question forces the next chapter?

Send the first and latest chapter (about 1,000 words each), genre, and target platform.
I will return one concrete structural problem. No payment or email list required.`;

const offerAliases = {
  first: 'chapter5',
  rescue: 'chapter10',
  global: 'rebuild'
};

async function call(method, body) {
  const response = await fetch(`${api}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!result.ok) throw new Error(`${method}: ${result.description || 'Telegram API error'}`);
  return result.result;
}

function saveLead(message, text) {
  fs.mkdirSync(leadsDir, { recursive: true });
  const lead = {
    receivedAt: new Date().toISOString(),
    telegramUserId: message.from?.id,
    username: message.from?.username || '',
    displayName: [message.from?.first_name, message.from?.last_name].filter(Boolean).join(' '),
    chatId: message.chat?.id,
    text
  };
  fs.appendFileSync(leadsPath, `${JSON.stringify(lead)}\n`, 'utf8');
}

async function handleUpdate(update) {
  if (update.callback_query) {
    const query = update.callback_query;
    const english = !String(query.from?.language_code || '').startsWith('zh');
    if (query.data === 'process') {
      await call('answerCallbackQuery', { callback_query_id: query.id });
      await call('sendMessage', {
        chat_id: query.message.chat.id,
        text: english ? `How it works:

1. Choose the audit tier and send the requested chapters or public links.
2. I confirm fit, scope, and the exact deliverables within 24 hours.
3. A 50% deposit reserves the slot.
4. Review the diagnosis and priority repairs; receive the final files after the balance is paid.

No promises of acceptance, ranking, traffic, or income. Do not send passwords, identity documents, or payment details. Pirated and unauthorized work is rejected.` : `流程：

1. 选择诊断层级，提交所需章节或公开链接；
2. 24小时内确认是否适合、交付范围与文件清单；
3. 确认范围后支付50%定金；
4. 审核诊断与优先修复，尾款结清后交付最终文件。

不承诺签约、榜单、流量或收益。请勿发送身份证、银行卡、平台密码等敏感信息；不接盗版续写和无授权商用项目。`,
        reply_markup: english ? menuEn : menu
      });
      return;
    }

    if (query.data === 'audit') {
      await call('answerCallbackQuery', { callback_query_id: query.id });
      await call('sendMessage', {
        chat_id: query.message.chat.id,
        text: english ? auditEn : auditZh,
        reply_markup: english ? menuEn : menu
      });
      return;
    }

    const rawOfferKey = String(query.data).replace('offer:', '');
    const offerKey = offerAliases[rawOfferKey] || rawOfferKey;
    await call('answerCallbackQuery', { callback_query_id: query.id });
    await call('sendMessage', {
      chat_id: query.message.chat.id,
      text: (english ? offersEn[offerKey] : offers[offerKey]) || (english ? 'Choose a service.' : '请选择一个服务。'),
      reply_markup: english ? menuEn : menu
    });
    return;
  }

  const message = update.message;
  if (!message?.text) return;
  const text = message.text.trim();
  const english = !String(message.from?.language_code || '').startsWith('zh');

  if (text === '/start' || text === '/services') {
    await call('sendMessage', {
      chat_id: message.chat.id,
      text: english ? `Welcome to Inkline Story Lab.

We diagnose why readers leave in the first 3–5 chapters, then show the three fixes most likely to change it.

Start with the $99 Chapter Drop Audit. No full-book rewrite and no ranking, acceptance, traffic, or income guarantees.

Send:
— genre and target platform
— current word count
— your three biggest problems
— whether the work is original or authorized

Never send passwords, identity documents, payment details, or platform credentials.` : `欢迎来到墨澜故事工坊。

我们先判断读者为什么在前三至五章离开，再给出最优先的三处修复。

建议从 ¥499 的前5章读者流失诊断开始。不包含整本代写，也不承诺签约、榜单、流量或收益。

也可以直接发送项目概况：

— 题材与目标平台
— 当前字数
— 最严重的三个问题
— 作品是否为原创或已获授权

请勿发送身份证、银行卡、平台密码等敏感信息。`,
      reply_markup: english ? menuEn : menu
    });
    return;
  }

  if (text === '/audit') {
    await call('sendMessage', {
      chat_id: message.chat.id,
      text: english ? auditEn : auditZh,
      reply_markup: english ? menuEn : menu
    });
    return;
  }

  if (text === '/privacy') {
    await call('sendMessage', {
      chat_id: message.chat.id,
      text: english ? 'Your project information is stored only on the local machine in leads.jsonl and is used to answer this inquiry. Do not submit passwords, identity documents, or payment information.' : '你发送的项目信息仅保存在本机 leads.jsonl 中，用于回复本次咨询。请勿提交账号密码、证件或支付信息。'
    });
    return;
  }

  saveLead(message, text);
  await call('sendMessage', {
    chat_id: message.chat.id,
    text: english ? 'Your project details have been received. I will first assess fit, then send the scope and quote. Full payment is never requested before a written scope is agreed.' : '已收到项目信息。我会先判断作品是否适合该项目，再给出交付范围与报价；正式接单前不会要求支付全款。',
    reply_markup: english ? menuEn : menu
  });
}

async function run() {
  console.log('Telegram intake bot is running.');
  while (true) {
    try {
      const updates = await call('getUpdates', {
        offset,
        timeout: 30,
        allowed_updates: ['message', 'callback_query']
      });
      for (const update of updates) {
        offset = update.update_id + 1;
        await handleUpdate(update);
      }
    } catch (error) {
      console.error(error.stack || String(error));
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}

run();
