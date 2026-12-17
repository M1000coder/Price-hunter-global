const input=document.getElementById('url');
const status=document.getElementById('status');
const DEFAULT_APP='https://your-name.github.io/price-hunter-global/';
function normalizeAppUrl(value){
  let url=String(value||'').trim();
  if(!url) return '';
  if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url='https://'+url;
  try{
    const parsed=new URL(url); parsed.search=''; parsed.hash='';
    if(/\/index\.html$/i.test(parsed.pathname)) parsed.pathname=parsed.pathname.replace(/index\.html$/i,'');
    if(!parsed.pathname.endsWith('/')) parsed.pathname+='/';
    return parsed.href;
  }catch{return '';}
}
chrome.storage.sync.get({appUrl:DEFAULT_APP},v=>{input.value=v.appUrl;});
document.getElementById('current').addEventListener('click',async()=>{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  const normalized=normalizeAppUrl(tab?.url||'');
  if(!normalized || normalized.includes('your-name.github.io')){status.textContent='Open your deployed Price Hunter tab first, then try again.';return;}
  input.value=normalized;
  status.textContent='Current tab detected. Now click Save & test.';
});
document.getElementById('save').addEventListener('click',async()=>{
  const appUrl=normalizeAppUrl(input.value);
  if(!appUrl || appUrl.includes('your-name.github.io')){status.textContent='Paste your real HTTPS Price Hunter address first.';return;}
  input.value=appUrl;
  await chrome.storage.sync.set({appUrl});
  status.textContent='Saved ✓ Opening a test…';
  chrome.tabs.create({url:`${appUrl}?source=extension&q=${encodeURIComponent('portable neck fan')}`});
});
document.getElementById('google').addEventListener('click',()=>{
  chrome.tabs.create({url:'https://www.google.com/search?tbm=shop&q='+encodeURIComponent('portable neck fan')});
});
