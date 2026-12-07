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
    await page.goto('https://x.com/settings/profile', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(4000);

    const fileInputs = page.locator('input[type="file"][data-testid="fileInput"]');
    await fileInputs.nth(0).setInputFiles(
      'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/banner.png'
    );
    await page.waitForTimeout(3000);

    const buttons = await page.getByRole('button').evaluateAll(nodes =>
      nodes.map(node => ({
        text: (node.innerText || '').trim(),
        ariaLabel: node.getAttribute('aria-label') || '',
        dataTestId: node.getAttribute('data-testid') || ''
      })).filter(item => item.text || item.ariaLabel || item.dataTestId)
    );

    console.log(JSON.stringify({
      fileInputCount: await fileInputs.count(),
      url: page.url(),
      buttons
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
