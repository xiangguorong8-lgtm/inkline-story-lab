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
      { text: '首章急救 ¥199', callback_data: 'offer:first' },
      { text: '30章抢救 ¥899', callback_data: 'offer:rescue' }
    ],
    [
      { text: '出海试读 ¥1999', callback_data: 'offer:global' },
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
      { text: 'First chapter · ¥199', callback_data: 'offer:first' },
      { text: '30-chapter rescue · ¥899', callback_data: 'offer:rescue' }
    ],
    [
      { text: 'English sample · ¥1999', callback_data: 'offer:global' },
      { text: 'How it works', callback_data: 'process' }
    ],
    [
      { text: 'Free story audit', callback_data: 'audit' }
    ]
  ]
};

const offers = {
  first: `首章急救 · ¥199

适合：第一章留不住人、主角目标模糊、章尾没有追读钩子。

交付：一页诊断、3个开篇改法、1个改写示范、5个章尾钩子。48小时内交付。

请直接发送：
1. 作品题材；
2. 当前字数；
3. 目标平台；
4. 你认为第一章最严重的两个问题。`,
  rescue: `30章抢救包 · ¥899

适合：前3万字有数据，但主线散、人物动机反复、更新越写越吃力。

交付：30章结构重构、人物目标与秘密清单、连续性台账、3处关键节点改写、15个章尾钩子。

请提供前三章或一万字样章、现有大纲，以及最困扰你的三个问题。`,
  global: `出海试读包 · ¥1999

适合：原创仙侠、权谋、悬疑项目测试英文读者反馈。

交付：8个英文书名、3版英文简介、20个平台标签、3000词英文试读、文化名词处理说明。

只接原创或有明确授权的作品。`
};

const offersEn = {
  first: `First-Chapter Triage · ¥199

For openings that explain the world before creating a reason to keep reading.

You receive a one-page diagnosis, three opening strategies, one 300–500 word rewrite sample, and five chapter-end hooks.

Send:
1. genre;
2. current word count;
3. target platform;
4. the two biggest problems in chapter 1.`,
  rescue: `30-Chapter Rescue · ¥899

For drafts with potential but a scattered middle, unstable motives, or update fatigue.

You receive a 30-chapter structural map, character motive and secret sheet, continuity ledger, three pivotal scene rewrites, and 15 hooks.

Send the first three chapters or a 10,000-word sample, plus a current outline and your three biggest problems.`,
  global: `English Sample Pack · ¥1,999

For original Chinese fantasy, political, or mystery fiction testing an English readership.

You receive eight title directions, three blurbs, 20 platform tags, a 3,000-word English sample, and cultural terminology notes.

Original or authorized work only.`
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

1. Send a sample chapter and your main problems.
2. I reply within 48 hours on fit.
3. A 50% deposit reserves the slot.
4. Review staged work; receive final files after the balance is paid.

No promises of acceptance, ranking, traffic, or income. Pirated and unauthorized work is rejected.` : `流程：

1. 提交样章与问题；
2. 48小时内回复是否适合接单；
3. 确认范围后支付50%定金；
4. 阶段交付，尾款结清后交付源文件。

不承诺签约、榜单、流量或收益，也不接盗版续写和无授权商用项目。`,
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

    const offerKey = String(query.data).replace('offer:', '');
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

We diagnose where serialized fiction loses momentum, rebuild 30-chapter arcs, and prepare English sample chapters.

Send:
— genre and target platform
— current word count
— your three biggest problems
— desired delivery date

Never send passwords, identity documents, payment details, or platform credentials.` : `欢迎来到墨澜故事工坊。

先选一个最接近你的问题。也可以直接发送项目概况：

— 题材与目标平台
— 当前字数
— 最严重的三个问题
— 期望完成时间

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
