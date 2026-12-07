const { chromium } = require(
  'C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
);

const candidates = ['InklineStoryLab', 'InklineStories', 'InklineStory', 'StoryInkline'];

(async () => {
  const context = await chromium.launchPersistentContext(
    'E:/360MoveData/Users/Administrator/Documents/ChatGPT/天衣居士/chrome-x-profile',
    {
      executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      headless: false,
      args: ['--no-first-run', '--no-default-browser-check', '--profile-directory=Default'],
      timeout: 60000
    }
  );

  try {
    const page = context.pages()[0] || (await context.newPage());
    let requestTemplate = null;
    page.on('request', request => {
      if (!requestTemplate && /UserByScreenName\?variables=/.test(request.url())) {
        requestTemplate = request.url().split('?')[0];
      }
    });
    await page.goto('https://x.com/xiangyuanyong19', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(6000);
    if (!requestTemplate) throw new Error('UserByScreenName request template not captured.');

    const results = await page.evaluate(async ({ endpoint, handles }) => {
      const csrf = document.cookie
        .split('; ')
        .find(item => item.startsWith('ct0='))
        ?.split('=')[1];
      const output = [];
      for (const handle of handles) {
        const variables = JSON.stringify({ screen_name: handle, withGrokTranslatedBio: true });
        const url = `${endpoint}?variables=${encodeURIComponent(variables)}&features=${encodeURIComponent(JSON.stringify({
          hidden_profile_subscriptions_enabled: true,
          profile_label_improvements_pcf_label_in_post_enabled: true,
          responsive_web_profile_redirect_enabled: true,
          rweb_tipjar_consumption_enabled: false,
          verified_phone_label_enabled: false,
          subscriptions_verification_info_is_identity_verified_enabled: true,
          subscriptions_verification_info_verified_since_enabled: true,
          highlights_tweets_tab_ui_enabled: true,
          responsive_web_twitter_article_notes_tab_enabled: true,
          subscriptions_feature_can_gift_premium: false,
          creator_subscriptions_tweet_preview_api_enabled: true,
          responsive_web_graphql_timeline_navigation_enabled: true
        }))}&fieldToggles=${encodeURIComponent(JSON.stringify({
          withPayments: false,
          withAuxiliaryUserLabels: true
        }))}`;
        const response = await fetch(url, {
          credentials: 'include',
          headers: { 'x-csrf-token': csrf || '' }
        });
        const data = await response.json();
        output.push({
          handle,
          status: response.status,
          resultType: data?.data?.user?.result?.__typename || data?.errors?.[0]?.message || 'unknown'
        });
      }
      return output;
    }, { endpoint: requestTemplate, handles: candidates });

    console.log(JSON.stringify(results, null, 2));
  } finally {
    await context.close();
  }
})().catch(error => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
