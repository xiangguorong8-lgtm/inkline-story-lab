const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const handles = [
  'HDemchick',
  'legend_editing',
  'AllieMcCormackK',
  'goblinsearch',
  'hannzys78743',
  'AcpwFox98'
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
    for (const handle of handles) {
      await page.goto(`https://x.com/${handle}`, {
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      await page.waitForTimeout(3500);
      const follow = page.getByRole('button', { name: `Follow @${handle}`, exact: true });
      if (await follow.count()) {
        await follow.click({ force: true });
        await page.waitForTimeout(1200);
        results.push({ handle, status: 'followed' });
      } else {
        results.push({ handle, status: 'already-following-or-unavailable' });
      }
    }
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
