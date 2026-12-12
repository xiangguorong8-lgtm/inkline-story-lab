const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', error => errors.push(error.message));

    await page.goto(
      'file:///E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/site/case/night-ledger.html',
      { waitUntil: 'load' }
    );

    const desktop = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));
    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));

    console.log(JSON.stringify({
      title: await page.title(),
      sections: await page.locator('main section').count(),
      matrixRows: await page.locator('table.matrix tbody tr').count(),
      pilotLinks: await page.locator('a[href="../pilot/"]').count(),
      auditLinks: await page.locator('a[href="../story-audit-checklist.html"]').count(),
      desktop,
      mobile,
      errors
    }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
