const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const replies = [
  {
    handle: 'goblinsearch',
    statusUrl: 'https://x.com/goblinsearch/status/2128960763855294736',
    text: 'The tagline gets stronger when it names a contradiction, not the plot. Readers need one sentence that creates a question they cannot resolve from the genre label alone.'
  },
  {
    handle: 'AllieMcCormackK',
    statusUrl: 'https://x.com/AllieMcCormackK/status/2128982589985718652',
    text: 'This is a useful division. AI is good at finding repeated scenes and dropped threads; human readers are better at answering “do I still trust this character?” The questions matter more than the tool.'
  },
  {
    handle: 'legend_editing',
    statusUrl: 'https://x.com/legend_editing/status/2122511167763456121',
    text: 'A stalled 15k draft often needs proof that the current plan cannot work. Give the protagonist one choice that closes a previously open escape route, and the remaining chapters start generating themselves.'
  }
];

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
    const results = [];

    for (const item of replies) {
      await page.goto(item.statusUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      await page.waitForTimeout(5000);

      const editors = page.locator('[data-testid="tweetTextarea_0"]');
      if (!(await editors.count())) {
        results.push({ handle: item.handle, status: 'reply-box-unavailable' });
        continue;
      }
      const editor = editors.last();
      await editor.fill(item.text);
      const buttons = page.locator('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]');
      let clicked = false;
      for (let index = 0; index < await buttons.count(); index += 1) {
        const button = buttons.nth(index);
        if (await button.isEnabled()) {
          await button.evaluate(node => node.click());
          clicked = true;
          break;
        }
      }
      results.push({
        handle: item.handle,
        status: clicked ? 'submitted' : 'submit-disabled'
      });
      await page.waitForTimeout(6000);
    }

    console.log(JSON.stringify(results, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
