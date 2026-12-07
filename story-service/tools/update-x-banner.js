const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const bannerPath =
  'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/banner.png';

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

    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 30000 }),
      page.getByRole('button', { name: 'Add banner photo' }).click()
    ]);
    await chooser.setFiles(bannerPath);

    const applyButton = page.locator('[data-testid="applyButton"]');
    await applyButton.waitFor({
      state: 'visible',
      timeout: 30000
    });
    await page.waitForTimeout(2000);
    await applyButton.click({ force: true });
    await page.waitForTimeout(5000);

    const saveButton = page.locator('[data-testid="Profile_Save_Button"]');
    await saveButton.waitFor({ state: 'visible', timeout: 30000 });
    await saveButton.click({ force: true });
    await page.waitForTimeout(5000);

    await page.goto('https://x.com/xiangyuanyong19', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(7000);
    const images = await page.locator('img').evaluateAll(nodes =>
      nodes.map(node => node.currentSrc || node.src).filter(Boolean)
    );
    console.log(JSON.stringify({
      url: page.url(),
      title: await page.title(),
      bannerImages: images.filter(url => /profile_banners/i.test(url))
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
