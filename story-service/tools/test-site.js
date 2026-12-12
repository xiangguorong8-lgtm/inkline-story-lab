const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

(async () => {
  const targetUrl = process.argv[2] || 'http://127.0.0.1:8080';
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

    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 60000 });

    await page.fill('input[name="name"]', '演示作者');
    await page.fill('input[name="contact"]', '@demo_writer');
    await page.selectOption('select[name="service"]', { label: '前5章读者流失诊断' });
    await page.fill('input[name="genre"]', '女性向仙侠权谋');
    await page.fill('input[name="words"]', '38000');
    await page.fill('input[name="deadline"]', '2026-12-20');
    await page.fill(
      'textarea[name="pain"]',
      '前十章设定过多；第20章后主线发散；章尾缺少行动选择。'
    );
    await page.click('button[type="submit"]');
    const brief = await page.locator('#brief-text').inputValue();
    const telegramHref = await page.locator('#telegram-link').getAttribute('href');
    const caseLinks = await page.locator('a[href="./case/night-ledger.html"]').count();

    const desktopMetrics = await page.evaluate(() => ({
      width: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      title: document.title,
      headings: Array.from(document.querySelectorAll('h1, h2')).map(node => node.textContent.trim())
    }));
    await page.screenshot({
      path: 'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/qa/preview-desktop.png',
      fullPage: true
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'networkidle' });
    const mobileMetrics = await page.evaluate(() => ({
      width: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));
    await page.screenshot({
      path: 'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/qa/preview-mobile.png',
      fullPage: true
    });

    console.log(JSON.stringify({
      desktopMetrics,
      mobileMetrics,
      briefGenerated: brief.includes('【网文服务咨询】') && brief.includes('前5章读者流失诊断'),
      briefLength: brief.length,
      telegramHref,
      caseLinks,
      errors
    }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
