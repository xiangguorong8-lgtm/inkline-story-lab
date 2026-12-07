const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const sourceUrl = 'https://x.com/xiangyuanyong19/status/2130013374213984339';
const reply = `Free worksheet: 20 questions to find the chapter where your story loses momentum.

It covers the opening promise, irreversible choices, escalating costs, and a 30-chapter map.

No email required:
https://xiangguorong8-lgtm.github.io/inkline-story-lab/story-audit-checklist.html`;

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
    await page.goto(sourceUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(7000);

    const editors = page.locator('[data-testid="tweetTextarea_0"]');
    const count = await editors.count();
    const editor = count > 1 ? editors.last() : editors.first();
    await editor.waitFor({ state: 'visible', timeout: 30000 });
    await editor.fill(reply);
    await page.waitForTimeout(1000);

    const buttons = page.locator('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]');
    const enabled = [];
    for (let index = 0; index < await buttons.count(); index += 1) {
      const button = buttons.nth(index);
      if (await button.isEnabled()) enabled.push(button);
    }
    if (!enabled.length) throw new Error('No enabled X reply button found.');
    await enabled[enabled.length - 1].evaluate(button => button.click());
    await page.waitForTimeout(7000);

    const text = await page.locator('body').innerText();
    console.log(JSON.stringify({
      url: page.url(),
      replyVisible: text.includes('Free worksheet: 20 questions'),
      bodyLength: text.length
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
