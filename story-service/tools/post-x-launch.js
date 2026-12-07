const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const post = `Most web novels don't die at chapter 1. They die around chapter 20—when every chapter explains the stakes, but nobody makes an irreversible choice.

I'm documenting how a passive female lead becomes a character readers must follow.

#WritingCommunity #WebFiction`;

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
    await page.goto('https://x.com/compose/post', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });

    const dialog = page.getByRole('dialog');
    const editor = dialog.locator('[data-testid="tweetTextarea_0"]');
    await editor.waitFor({ state: 'visible', timeout: 60000 });
    await editor.fill(post);

    const remaining = await editor.innerText();
    if (!remaining.includes('irreversible choice')) {
      throw new Error('X post text did not fill correctly.');
    }

    const submit = dialog.locator('[data-testid="tweetButton"]');
    await submit.waitFor({ state: 'visible', timeout: 30000 });
    await submit.evaluate(button => button.click());

    await editor.waitFor({ state: 'detached', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(3000);

    console.log(JSON.stringify({
      url: page.url(),
      editorStillOpen: await editor.isVisible().catch(() => false),
      submitted: !(await editor.isVisible().catch(() => false))
    }, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
