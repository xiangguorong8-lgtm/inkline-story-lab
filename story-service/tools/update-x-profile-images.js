const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const avatarPath =
  'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/avatar.png';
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

    let fileInputs = page.locator('input[type="file"][data-testid="fileInput"]');
    await fileInputs.nth(0).setInputFiles(bannerPath);
    await page.locator('[data-testid="applyButton"]').waitFor({
      state: 'visible',
      timeout: 30000
    });
    await page.locator('[data-testid="applyButton"]').evaluate(button => button.click());
    await page.waitForTimeout(2500);

    fileInputs = page.locator('input[type="file"][data-testid="fileInput"]');
    await fileInputs.nth(1).setInputFiles(avatarPath);
    await page.locator('[data-testid="applyButton"]').waitFor({
      state: 'visible',
      timeout: 30000
    });
    await page.locator('[data-testid="applyButton"]').evaluate(button => button.click());
    await page.waitForTimeout(2500);

    await page.locator('[data-testid="Profile_Save_Button"]').evaluate(button => button.click());
    await page.waitForTimeout(5000);

    await page.goto('https://x.com/xiangyuanyong19', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(6000);

    const profileImages = await page.locator('img').evaluateAll(images =>
      images
        .map(image => ({
          src: image.currentSrc || image.src,
          width: image.naturalWidth,
          height: image.naturalHeight,
          alt: image.alt || ''
        }))
        .filter(image => image.width >= 150 || image.height >= 150)
        .slice(0, 10)
    );

    console.log(JSON.stringify({
      url: page.url(),
      title: await page.title(),
      bannerVisible: (await page.locator('[data-testid="profileBanner"]').count()) > 0,
      avatarImageCount: await page.locator('[data-testid="UserAvatar-Container-xiangyuanyong19"] img').count(),
      profileImages
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
