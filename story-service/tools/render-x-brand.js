const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });

  try {
    const avatar = await browser.newPage({ viewport: { width: 400, height: 400 } });
    await avatar.goto(
      'file:///E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/avatar.html'
    );
    await avatar.screenshot({
      path: 'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/avatar.png'
    });

    const banner = await browser.newPage({ viewport: { width: 1500, height: 500 } });
    await banner.goto(
      'file:///E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/banner.html'
    );
    await banner.screenshot({
      path: 'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/banner.png'
    });

    console.log(JSON.stringify({
      avatar: await avatar.evaluate(() => ({
        width: document.body.scrollWidth,
        height: document.body.scrollHeight
      })),
      banner: await banner.evaluate(() => ({
        width: document.body.scrollWidth,
        height: document.body.scrollHeight
      }))
    }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
