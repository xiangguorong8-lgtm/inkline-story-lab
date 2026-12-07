const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const phrase = 'Most web novels';

(async () => {
  const context = await chromium.launchPersistentContext(
    'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/chrome-x-profile',
    {
      executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      headless: false,
      args: ['--no-first-run', '--no-default-browser-check', '--profile-directory=Default'],
      viewport: { width: 1280, height: 900 },
      timeout: 60000
    }
  );

  try {
    const page = context.pages()[0] || (await context.newPage());
    const captured = [];
    page.on('response', async response => {
      const url = response.url();
      if (!/UserTweets|UserByScreenName|TweetDetail/i.test(url)) return;
      try {
        const body = await response.text();
        captured.push({
          url,
          status: response.status(),
          phraseFound: body.includes(phrase),
          bodyLength: body.length,
          snippet: body.includes(phrase)
            ? body.slice(Math.max(0, body.indexOf(phrase) - 300), body.indexOf(phrase) + 800)
            : ''
        });
      } catch {}
    });

    await page.goto('https://x.com/xiangyuanyong19', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(10000);
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(5000);

    console.log(JSON.stringify({
      url: page.url(),
      title: await page.title(),
      articleCount: await page.locator('article').count(),
      postFoundInDom: (await page.locator('body').innerText()).includes(phrase),
      statusLinks: await page.locator('a[href*="/status/"]').evaluateAll(
        links => [...new Set(links.map(link => link.href))]
      ),
      captured
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
