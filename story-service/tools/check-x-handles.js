const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const candidates = [
  'InklineStoryLab',
  'InklineStories',
  'InklineStory'
];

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
    const results = [];
    for (const handle of candidates) {
      await page.goto(`https://x.com/${handle}`, {
        waitUntil: 'networkidle',
        timeout: 60000
      });
      await page.waitForTimeout(4000);
      const text = await page.locator('body').innerText();
      results.push({
        handle,
        title: await page.title(),
        available: /This account doesn.t exist|Try searching for another/i.test(text),
        text: text.slice(0, 500),
        url: page.url()
      });
    }
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
