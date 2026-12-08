const form = document.querySelector('#brief-form');
const status = document.querySelector('#form-status');
const output = document.querySelector('#brief-output');
const briefText = document.querySelector('#brief-text');
const copyButton = document.querySelector('#copy-brief');
const telegramLink = document.querySelector('#telegram-link');
const config = window.STORY_LAB_CONFIG || {};

document.querySelector('#year').textContent = new Date().getFullYear();

document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    const select = form.elements.service;
    if (select) select.value = link.dataset.service;
  });
});

function value(name) {
  return String(form.elements[name]?.value || '').trim();
}

function createBrief() {
  return [
    '【网文服务咨询】',
    `称呼：${value('name')}`,
    `联系账号：${value('contact')}`,
    `服务方向：${value('service')}`,
    `作品题材：${value('genre') || '待补充'}`,
    `当前字数：${value('words') || '待补充'}`,
    `期望完成时间：${value('deadline') || '待沟通'}`,
    '',
    '最具体的三个问题：',
    value('pain'),
    '',
    '补充说明：我只提交原创或已获授权的作品；理解服务不承诺签约、榜单、流量或收益。'
  ].join('\n');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const brief = createBrief();
  briefText.value = brief;
  output.hidden = false;
  status.textContent = '咨询单已生成。请复制后发送至 Telegram。';

  const shareText = encodeURIComponent(`${brief}\n\n来源：墨澜故事工坊`);
  telegramLink.href = config.telegramUsername
    ? `https://t.me/${encodeURIComponent(config.telegramUsername)}`
    : `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${shareText}`;
  telegramLink.textContent = config.telegramUsername
    ? `打开 ${config.contactLabel || 'Telegram'}`
    : '打开 Telegram 分享页';
  output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(briefText.value);
    status.textContent = '已复制，可以直接发送。';
  } catch {
    briefText.focus();
    briefText.select();
    document.execCommand('copy');
    status.textContent = '已选中并复制。';
  }
});
