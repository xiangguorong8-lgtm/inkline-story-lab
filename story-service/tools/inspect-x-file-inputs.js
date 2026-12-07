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

    const inputs = await page.locator('input[type="file"]').evaluateAll(nodes =>
      nodes.map((node, index) => {
        const section = node.closest('[data-testid]');
        const parent = node.parentElement;
        return {
          index,
          outerHTML: node.outerHTML,
          parentText: (parent?.innerText || '').slice(0, 300),
          parentHTML: (parent?.outerHTML || '').slice(0, 1000),
          sectionTestId: section?.getAttribute('data-testid') || ''
        };
      })
    );

    const nearby = await page.getByRole('button').evaluateAll(nodes =>
      nodes
        .map(node => ({
          aria: node.getAttribute('aria-label') || '',
          text: (node.innerText || '').trim(),
          testid: node.getAttribute('data-testid') || ''
        }))
        .filter(node => /banner|avatar|photo|apply|save/i.test(`${node.aria} ${node.text} ${node.testid}`))
    );

    console.log(JSON.stringify({ inputs, nearby }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
