const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const searches = [
  '("stuck" OR "plot hole" OR "outline help") ("my novel" OR "my draft" OR "my story") -filter:replies lang:en',
  '("looking for" OR "need") ("developmental editor" OR "story editor") -filter:replies lang:en'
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
    const all = [];

    for (const query of searches) {
      const url = `https://x.com/search?q=${encodeURIComponent(query)}&src=typed_query&f=live`;
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(7000);
      const articles = await page.locator('article').evaluateAll(nodes =>
        nodes.map(article => {
          const links = Array.from(article.querySelectorAll('a[href*="/status/"]'))
            .map(link => link.href)
            .filter(link => !link.includes('/analytics'));
          return {
            text: (article.innerText || '').trim().slice(0, 1200),
            statusUrl: links[0] || ''
          };
        }).filter(item => item.statusUrl && item.text)
      );
      all.push(...articles.slice(0, 8).map(item => ({ query, ...item })));
    }

    const unique = [...new Map(all.map(item => [item.statusUrl, item])).values()];
    console.log(JSON.stringify(unique, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
