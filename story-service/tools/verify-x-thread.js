const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const targetUrl =
  process.argv[2] || 'https://x.com/xiangyuanyong19/status/2130013374213984339';
const phrase = process.argv[3] || 'Free worksheet: 20 questions';

(async () => {
  const context = await chromium.launchPersistentContext(
    'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/chrome-x-profile',
    {
      executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      headless: false,
      args: ['--no-first-run', '--no-default-browser-check', '--profile-directory=Default'],
      viewport: { width: 1280, height: 950 },
      timeout: 60000
    }
  );

  try {
    const page = context.pages()[0] || (await context.newPage());
    const jsonResponses = [];
    page.on('response', async response => {
      if (!response.url().includes('TweetDetail')) return;
      try {
        const body = await response.text();
        jsonResponses.push({ status: response.status(), body });
      } catch {}
    });

    await page.goto(targetUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(9000);
    const text = await page.locator('body').innerText();
    const statusLinks = await page.locator('a[href*="/status/"]').evaluateAll(nodes =>
      [...new Set(nodes.map(node => node.href).filter(link => !link.includes('/analytics')))]
    );

    console.log(JSON.stringify({
      url: page.url(),
      articleCount: await page.locator('article').count(),
      parentPostVisible: text.includes('Most web novels'),
      replyVisible: text.includes(phrase),
      statusLinks,
      tweetDetailPhraseFound: jsonResponses.some(item =>
        item.body.includes(phrase)
      )
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
