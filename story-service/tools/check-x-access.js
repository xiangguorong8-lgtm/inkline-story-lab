const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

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
    await page.goto('https://x.com/i/graduated-access?graduatedAccessScribeSrc=compose', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(5000);
    const text = await page.locator('body').innerText();
    console.log(JSON.stringify({
      url: page.url(),
      title: await page.title(),
      text: text.slice(0, 5000),
      buttons: await page.getByRole('button').allTextContents(),
      links: await page.getByRole('link').allTextContents()
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
