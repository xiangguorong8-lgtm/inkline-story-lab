const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const profile = {
  displayName: 'Inkline Story Lab',
  description:
    'Developmental editor for Chinese & English web fiction. I diagnose where readers leave, rebuild 30-chapter arcs, and package bilingual samples.',
  location: 'Remote · EN / 中文',
  url: 'https://xiangguorong8-lgtm.github.io/inkline-story-lab/en/'
};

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

    await page.locator('input[name="displayName"]').waitFor({ state: 'visible', timeout: 60000 });
    await page.locator('input[name="displayName"]').fill(profile.displayName);
    await page.locator('textarea[name="description"]').fill(profile.description);
    await page.locator('input[name="location"]').fill(profile.location);
    await page.locator('input[name="url"]').fill(profile.url);

    await page.locator('[data-testid="Profile_Save_Button"]').evaluate(button => button.click());
    await page.waitForTimeout(5000);

    await page.goto('https://x.com/xiangyuanyong19', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(6000);
    const text = await page.locator('body').innerText();

    console.log(JSON.stringify({
      url: page.url(),
      title: await page.title(),
      displayNameUpdated: text.includes(profile.displayName),
      bioUpdated: text.includes('Developmental editor for Chinese'),
      locationUpdated: text.includes('Remote'),
      websiteVisible: text.includes('inkline-story-lab'),
      text: text.slice(0, 1800)
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
