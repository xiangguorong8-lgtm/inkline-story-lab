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
      viewport: { width: 1280, height: 950 },
      timeout: 60000
    }
  );

  try {
    const page = context.pages()[0] || (await context.newPage());
    let userApiJson = null;
    page.on('response', async response => {
      if (!response.url().includes('UserByScreenName')) return;
      try {
        userApiJson = await response.json();
      } catch {}
    });
    await page.goto('https://x.com/xiangyuanyong19', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(7000);
    const text = await page.locator('body').innerText();
    const images = await page.locator('img').evaluateAll(nodes =>
      nodes.map(node => node.currentSrc || node.src).filter(Boolean)
    );
    function findBannerUrl(value) {
      if (!value || typeof value !== 'object') return null;
      if (typeof value.profile_banner_url === 'string') return value.profile_banner_url;
      for (const child of Object.values(value)) {
        const found = findBannerUrl(child);
        if (found) return found;
      }
      return null;
    }
    const bannerBackgrounds = await page.locator('body *').evaluateAll(nodes =>
      nodes
        .map(node => getComputedStyle(node).backgroundImage)
        .filter(value => value && value !== 'none' && /banner|profile_banners/i.test(value))
    );
    const profileLinks = await page.locator('a').evaluateAll(nodes =>
      nodes
        .map(node => ({ text: (node.innerText || '').trim(), href: node.href }))
        .filter(node => /github|inkline/i.test(`${node.text} ${node.href}`))
        .slice(0, 10)
    );
    await page.screenshot({
      path: 'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/story-service/x-brand/profile-live.png',
      fullPage: false
    });
    console.log(JSON.stringify({
      title: await page.title(),
      displayName: text.includes('Inkline Story Lab'),
      bio: text.includes('Developmental editor for Chinese'),
      website: text.includes('inkline-story-'),
      websiteLink: await page.locator('a[href*="inkline-story-lab/en"]').count(),
      profileLinks,
      profileBannerUrl: findBannerUrl(userApiJson),
      bannerImages: images.filter(url => /profile_banners/i.test(url)),
      bannerBackgrounds: [...new Set(bannerBackgrounds)].slice(0, 5),
      avatarImages: images.filter(url => /profile_images/i.test(url)).slice(0, 5)
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
