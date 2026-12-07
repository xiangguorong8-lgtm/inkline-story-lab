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
    if (query.data === 'process') {
      await call('answerCallbackQuery', { callback_query_id: query.id });
      await call('sendMessage', {
        chat_id: query.message.chat.id,
        text: `流程：

1. 提交样章与问题；
2. 48小时内回复是否适合接单；
3. 确认范围后支付50%定金；
4. 阶段交付，尾款结清后交付源文件。

不承诺签约、榜单、流量或收益，也不接盗版续写和无授权商用项目。`,
        reply_markup: menu
      });
      return;
    }

    const offerKey = String(query.data).replace('offer:', '');
    await call('answerCallbackQuery', { callback_query_id: query.id });
    await call('sendMessage', {
      chat_id: query.message.chat.id,
      text: offers[offerKey] || '请选择一个服务。',
      reply_markup: menu
    });
    return;
  }

  const message = update.message;
  if (!message?.text) return;
  const text = message.text.trim();

  if (text === '/start' || text === '/services') {
    await call('sendMessage', {
      chat_id: message.chat.id,
      text: `欢迎来到墨澜故事工坊。

先选一个最接近你的问题。也可以直接发送项目概况：

— 题材与目标平台
— 当前字数
— 最严重的三个问题
— 期望完成时间

请勿发送身份证、银行卡、平台密码等敏感信息。`,
      reply_markup: menu
    });
    return;
  }

  if (text === '/privacy') {
    await call('sendMessage', {
      chat_id: message.chat.id,
      text: '你发送的项目信息仅保存在本机 leads.jsonl 中，用于回复本次咨询。请勿提交账号密码、证件或支付信息。'
    });
    return;
  }

  saveLead(message, text);
  await call('sendMessage', {
    chat_id: message.chat.id,
    text: '已收到项目信息。我会先判断作品是否适合该项目，再给出交付范围与报价；正式接单前不会要求支付全款。',
    reply_markup: menu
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
