const path = require('node:path');
const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

async function main() {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 769 } });
    await page.goto(`file:///${path.join(root, 'fiverr', 'gig-assets.html').replace(/\\/g, '/')}`, {
      waitUntil: 'load'
    });

    for (let index = 1; index <= 3; index += 1) {
      await page.locator(`#slide-${index}`).screenshot({
        path: path.join(root, 'fiverr', `gig-image-${index}.png`)
      });
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
