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
    await page.waitForTimeout(6000);

    const fields = await page.locator('input, textarea, button, [role="button"]').evaluateAll(nodes =>
      nodes.map(node => ({
        tag: node.tagName,
        type: node.type || '',
        name: node.name || '',
        id: node.id || '',
        value: node.value || '',
        text: (node.innerText || '').slice(0, 100),
        ariaLabel: node.getAttribute('aria-label') || '',
        dataTestId: node.getAttribute('data-testid') || ''
      })).filter(item =>
        item.value ||
        item.text ||
        item.name ||
        item.ariaLabel ||
        item.dataTestId
      )
    );

    console.log(JSON.stringify({
      url: page.url(),
      title: await page.title(),
      fields
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
