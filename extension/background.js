const DEFAULT_APP = 'https://your-name.github.io/price-hunter-global/';
function normalizeAppUrl(value) {
  let url = String(value || '').trim();
  if (!url) return DEFAULT_APP;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'https://' + url;
  try {
    const parsed = new URL(url);
    parsed.search = ''; parsed.hash = '';
    if (/\/index\.html$/i.test(parsed.pathname)) parsed.pathname = parsed.pathname.replace(/index\.html$/i, '');
    if (!parsed.pathname.endsWith('/')) parsed.pathname += '/';
    return parsed.href;
  } catch { return DEFAULT_APP; }
}
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({id:'hunt-selection',title:'Hunt “%s” cheaper',contexts:['selection']});
    chrome.contextMenus.create({id:'hunt-page',title:'Hunt this product page cheaper',contexts:['page']});
  });
});
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const {appUrl} = await chrome.storage.sync.get({appUrl: DEFAULT_APP});
  const base = normalizeAppUrl(appUrl);
  const q = (info.selectionText || tab?.title || '').trim();
  const url = `${base}?source=extension&q=${encodeURIComponent(q)}&url=${encodeURIComponent(tab?.url || '')}`;
  chrome.tabs.create({url});
});
