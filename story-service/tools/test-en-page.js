const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
    await page.goto(
      'file:///E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/site/en/index.html',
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
      serviceCards: await page.locator('.offer-card').count(),
      telegramLinks: await page.locator('a[href="https://t.me/InklineStoryBot"]').count(),
      auditLinks: await page.locator('a[href="../story-audit-checklist.html"]').count(),
      fiverrLinks: await page.locator('a[href="https://www.fiverr.com/s/p3l6ppl"]').count(),
      caseLinks: await page.locator('a[href="../case/night-ledger.html"]').count(),
      desktop,
      mobile
    }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
