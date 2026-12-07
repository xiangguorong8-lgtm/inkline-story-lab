const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

(async () => {
  const context = await chromium.launchPersistentContext(
    'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/chrome-x-profile',
    {
      executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      headless: true,
      args: ['--no-first-run', '--no-default-browser-check', '--profile-directory=Default'],
      timeout: 60000
    }
  );

  try {
    const page = context.pages()[0] || (await context.newPage());
    const response = await page.goto('https://x.com/home', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(3000);
    const text = await page.locator('body').innerText();
    console.log(JSON.stringify({
      status: response ? response.status() : null,
      url: page.url(),
      title: await page.title(),
      loggedIn: !page.url().includes('/i/flow/login') && !text.includes('Sign in to X'),
      text: text.slice(0, 2500)
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
