'use strict';
const $ = id => document.getElementById(id);
const PH = window.PriceHunter;
let offers = JSON.parse(localStorage.getItem('phg-offers') || '[]');
let rates = {...PH.DEFAULT_RATES_TO_EUR, ...JSON.parse(localStorage.getItem('phg-rates') || '{}')};
let taxOverride = JSON.parse(localStorage.getItem('phg-tax') || 'null');
let currentLinks = [];
let currentVariants = [];
let googleSetup = JSON.parse(localStorage.getItem('phg-google-setup') || '{}');
let deferredInstallPrompt = null;

function esc(s){return String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(n,currency){try{return new Intl.NumberFormat(undefined,{style:'currency',currency}).format(n);}catch{return `${Number(n).toFixed(2)} ${currency}`;}}
function inputData(){return {product:$('product').value,brand:$('brand').value,sku:$('sku').value,destination:$('destination').value,currency:$('currency').value,category:$('category').value,qty:Number($('qty').value||1),budget:Number($('budget').value||0)};}
function settings(){const d=inputData();return {destination:d.destination,currency:d.currency,qty:d.qty,budget:d.budget,ratesToEur:rates,tax:taxOverride || undefined};}

function fillDestinations(){
  $('destination').innerHTML = Object.entries(PH.DESTINATIONS).map(([code,d])=>`<option value="${code}">${esc(d.label)} (${d.currency})</option>`).join('');
  $('destination').value='FR';
}
function syncTaxForm(){
  const d=PH.DESTINATIONS[$('destination').value] || PH.DESTINATIONS.FR;
  const t={...d,...(taxOverride||{})};
  $('currency').value=d.currency;
  $('t-vat').value=t.vat; $('t-threshold').value=t.threshold; $('t-flat').value=t.flatDuty; $('t-handling').value=t.handling; $('t-duty').value=t.dutyRate; $('t-carrier').value=t.carrierFee;
}
function renderRates(){
  $('rates').innerHTML=Object.entries(rates).map(([cur,val])=>`<label>${cur} → EUR<input data-rate="${cur}" type="number" step="0.000001" value="${val}"></label>`).join('');
  document.querySelectorAll('[data-rate]').forEach(el=>el.addEventListener('change',()=>{rates[el.dataset.rate]=Number(el.value);localStorage.setItem('phg-rates',JSON.stringify(rates));renderResults();}));
}
function renderSearch(){
  const data=inputData();
  currentVariants=PH.queryVariants(data);
  currentLinks=PH.searchLinks(data);
  $('variants').innerHTML=currentVariants.map(v=>`<button type="button" data-query="${esc(v.query)}" title="Use this query">${esc(v.label)}: ${esc(v.query)}</button>`).join('');
  document.querySelectorAll('[data-query]').forEach(btn=>btn.addEventListener('click',()=>{$('product').value=btn.dataset.query;$('brand').value='';$('sku').value='';renderSearch();}));
  $('store-links').innerHTML=currentLinks.map(s=>`<article class="card"><div class="meta"><span>${esc(s.country)}</span><span>${esc(s.type)}</span><span>Trust base ${s.trust}/5</span><span>${['china-agent','agent'].includes(s.type)?'Agent service':s.direct?'Direct checkout':'Agent likely'}</span></div><h3>${esc(s.name)}</h3><p>${esc(s.note)}</p><a href="${esc(s.url)}" target="_blank" rel="noopener">Search “${esc(s.query)}” ↗</a></article>`).join('');
  renderDirectory();
  updateGoogleLinks();
}
function renderDirectory(){
  const q=($('store-filter').value||'').toLowerCase(); const type=$('store-type').value;
  const data=inputData(); const links=PH.searchLinks({...data,product:data.product||'product'});
  $('directory').innerHTML=links.filter(s=>(!type||s.type===type)&&(!q||`${s.name} ${s.country} ${s.type} ${s.categories.join(' ')} ${s.note} ${s.route||''} ${s.payment||''} ${s.returns||''} ${s.risk||''}`.toLowerCase().includes(q)))
    .map(s=>`<article class="card"><div class="meta"><span>${esc(s.country)}</span><span>${esc(s.categories.join(', '))}</span><span>${['china-agent','agent'].includes(s.type)?'Agent service':s.direct?'Direct':'Agent likely'}</span><span>Trust base ${s.trust}/5</span></div><h3>${esc(s.name)}</h3><p>${esc(s.note)}</p>${s.route?`<p><strong>Route:</strong> ${esc(s.route)}</p>`:''}${s.payment?`<p><strong>Payment:</strong> ${esc(s.payment)}</p>`:''}${s.returns?`<p><strong>Returns:</strong> ${esc(s.returns)}</p>`:'<p><strong>Shipping/returns:</strong> verify warehouse, delivery estimate, return address and tax wording at checkout.</p>'}${s.risk?`<p><strong>Risk:</strong> ${esc(s.risk)}</p>`:''}<a href="${esc(s.url)}" target="_blank" rel="noopener">Open search ↗</a></article>`).join('');
}
function renderTips(){
  const q=($('tip-filter').value||'').toLowerCase();
  $('tips').innerHTML=PH.TIPS.filter(t=>!q||`${t.title} ${t.tag} ${t.body} ${t.risk}`.toLowerCase().includes(q))
    .map(t=>`<article class="card"><div class="meta"><span>${esc(t.tag)}</span><span>legal</span></div><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p><p><strong>Risk:</strong> ${esc(t.risk)}</p></article>`).join('');
}
function saveOffers(){localStorage.setItem('phg-offers',JSON.stringify(offers));}
function renderResults(){
  const box=$('results');
  if(!offers.length){box.innerHTML='<p class="note">No offers yet. Generate searches, open stores, then add the best listings here — or load samples.</p>';return;}
  let rows;
  try{rows=PH.rankOffers(offers,settings());}catch(e){box.innerHTML=`<p class="risk">${esc(e.message)}</p>`;return;}
  const sort=$('sort').value;
  if(sort==='unit') rows.sort((a,b)=>a.cost.unit-b.cost.unit);
  if(sort==='trust') rows.sort((a,b)=>b.trust-a.trust);
  if(sort==='delivery') rows.sort((a,b)=>(Number(a.offer.deliveryDays)||999)-(Number(b.offer.deliveryDays)||999));
  if(sort==='value') rows.sort((a,b)=>b.value-a.value);
  const cheapest=Math.min(...rows.map(r=>r.cost.total));
  box.innerHTML=rows.map((r,i)=>{
    const o=r.offer,c=r.cost;
    const badges=[c.total===cheapest?'🏆 Cheapest landed':'',r.trust>=80?'🛡️ High trust':'',r.trust<45?'⚠️ Risky':''].filter(Boolean).join(' · ');
    return `<article class="result ${c.total===cheapest?'best':''}"><div>
      <div class="meta"><span>#${i+1}</span><span>${esc(o.store)}</span><span>Ships from ${esc(o.origin||'')}</span><span class="trust">Trust ${r.trust}/100</span></div>
      <h3>${esc(o.title)}</h3>${badges?`<p><strong>${badges}</strong></p>`:''}
      <p class="breakdown">Goods ${fmt(c.goods,c.currency)} + shipping ${fmt(c.shipping,c.currency)} − coupon ${fmt(c.discount,c.currency)} + duty ${fmt(c.duty,c.currency)} + handling ${fmt(c.handling,c.currency)} + VAT/tax ${fmt(c.vat,c.currency)} + carrier ${fmt(c.carrier,c.currency)} + FX/payment ${fmt(c.fxFee+c.paymentFee,c.currency)} − cashback ${fmt(c.cashback,c.currency)}</p>
      <p class="breakdown">Seller ${esc(o.sellerRating||'—')}/5 · reviews ${esc(o.reviews||0)} · returns ${esc(o.returnDays||0)} days · delivery ${esc(o.deliveryDays||'—')} days · taxes ${c.taxIncluded?'included':'estimated'}</p>
      ${r.alerts.length?`<ul class="alerts">${r.alerts.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:''}
      <div class="actions">${o.url?`<a class="button" href="${esc(o.url)}" target="_blank" rel="noopener">Open offer ↗</a>`:''}<button type="button" data-delete="${esc(o.id)}">Delete</button></div>
    </div><div><div class="price">${fmt(c.total,c.currency)}</div><p class="breakdown">${fmt(c.unit,c.currency)} each · qty ${c.qty}</p></div></article>`;
  }).join('');
  document.querySelectorAll('[data-delete]').forEach(btn=>btn.addEventListener('click',()=>{offers=offers.filter(o=>String(o.id)!==btn.dataset.delete);saveOffers();renderResults();}));
}

function currentAppUrl(){
  const typed=$('app-url')?.value?.trim();
  if(typed) return PH.normalizeAppUrl(typed);
  if(location.protocol==='http:'||location.protocol==='https:') return PH.normalizeAppUrl(location.origin+location.pathname);
  return '';
}
function saveGoogleSetup(){localStorage.setItem('phg-google-setup',JSON.stringify(googleSetup));renderGoogleSetup();}
function markGoogleSetup(key){if(!googleSetup[key]){googleSetup[key]=true;saveGoogleSetup();}}
function renderGoogleSetup(){
  const progress=PH.setupProgress(googleSetup);
  $('setup-progress-bar').style.width=`${progress.percent}%`;
  $('setup-progress-text').textContent=`${progress.done}/${progress.total} ready`;
  $('setup-status-title').textContent=progress.complete?'Google setup complete ✓':progress.done?'Google setup in progress':'Not set up yet';
  $('setup-status-text').textContent=progress.complete?'Search, bookmarklet, keyword, extension, app and import are ready in this browser.':'Local setup status only — not a Google account connection.';
  document.querySelectorAll('[data-setup-check]').forEach(el=>{
    const done=Boolean(googleSetup[el.dataset.setupCheck]);
    el.classList.toggle('done',done);
    el.textContent=done?'✓ Ready':'○ Not done yet';
  });
}
function updateGoogleLinks(){
  const data=inputData();
  const query=[data.brand,data.sku,data.product].filter(Boolean).join(' ').trim()||'product';
  const urls=PH.googleUrls(query,data.destination);
  $('test-google-shopping').href=urls.shopping;
  $('test-google-web').href=urls.web;
  $('test-google-lens').href=urls.lens;
}
function refreshGoogleSetupTools(){
  const appUrl=currentAppUrl();
  const note=$('app-url-note');
  if(appUrl){
    if(document.activeElement!==$('app-url')) $('app-url').value=appUrl;
    note.textContent=location.protocol==='file:'?'Local file detected: deploy on GitHub Pages (HTTPS) before using the bookmarklet, keyword or extension.':'This address is used by the bookmarklet, Chrome keyword and extension.';
  }else{
    note.textContent='Paste your deployed HTTPS address (GitHub Pages) to generate the bookmarklet and Chrome keyword.';
  }
  const code=PH.bookmarkletCode(appUrl);
  $('bookmarklet-slot').innerHTML=code?`<a class="button primary" id="bookmarklet-link" draggable="true" href="${esc(code)}">Drag: Hunt cheaper</a>`:'<span class="note">Add your HTTPS app address first.</span>';
  const link=$('bookmarklet-link');
  if(link){
    link.addEventListener('dragstart',()=>markGoogleSetup('bookmarklet'));
    link.addEventListener('click',e=>{e.preventDefault();alert('Drag this button to your bookmarks bar. Do not click it here.');});
  }
  $('keyword-template').value=PH.keywordTemplate(appUrl);
  updateGoogleLinks();
}
async function copyText(text,success){
  if(!text){alert('Add your deployed HTTPS app address first.');return false;}
  try{await navigator.clipboard.writeText(text);}
  catch{
    const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();
  }
  if(success) alert(success);
  return true;
}
function importSharedProduct(text,url='',title=''){
  const parsed=PH.parseSharedText(text,url,title);
  if(parsed.product) $('product').value=parsed.product;
  if(parsed.url){$('o-url').value=parsed.url;$('o-title').value=parsed.product||'';}
  renderSearch();
  markGoogleSetup('importTested');
  document.getElementById('search-panel').scrollIntoView({behavior:'smooth'});
  return parsed;
}

function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}

fillDestinations(); syncTaxForm(); renderRates(); renderTips();
const params=new URLSearchParams(location.search);
const shared=PH.parseSharedText(params.get('text')||'',params.get('url')||'',params.get('title')||'');
if(params.get('q')) $('product').value=params.get('q');
else if(shared.product) $('product').value=shared.product;
if(shared.url){$('o-url').value=shared.url;$('o-title').value=$('product').value||shared.product||'';}
if(!$('product').value) $('product').value='portable neck fan USB rechargeable';
const incomingSource=params.get('source')||params.get('connected')||'';
if(incomingSource==='bookmarklet') googleSetup.bookmarklet=true;
if(incomingSource==='keyword') googleSetup.keyword=true;
if(incomingSource==='extension') googleSetup.extension=true;
if(incomingSource==='share') googleSetup.importTested=true;
if(matchMedia('(display-mode: standalone)').matches) googleSetup.pwa=true;
localStorage.setItem('phg-google-setup',JSON.stringify(googleSetup));
if(location.protocol==='http:'||location.protocol==='https:') $('app-url').value=PH.normalizeAppUrl(location.origin+location.pathname);
renderSearch(); renderResults(); renderGoogleSetup(); refreshGoogleSetupTools();

$('search-form').addEventListener('submit',e=>{e.preventDefault();renderSearch();document.getElementById('store-links').scrollIntoView({behavior:'smooth'});});
['product','brand','sku','destination','currency','category','qty','budget'].forEach(id=>$(id).addEventListener('change',()=>{if(id==='destination'){taxOverride=null;localStorage.removeItem('phg-tax');syncTaxForm();}renderSearch();renderResults();}));
$('open-top').addEventListener('click',()=>{currentLinks.slice(0,6).forEach(s=>window.open(s.url,'_blank','noopener'));});
$('copy-queries').addEventListener('click',async()=>{await navigator.clipboard.writeText(currentVariants.map(v=>`${v.label}: ${v.query}`).join('\n'));alert('Queries copied');});
$('store-filter').addEventListener('input',renderDirectory); $('store-type').addEventListener('change',renderDirectory); $('tip-filter').addEventListener('input',renderTips);
$('offer-form').addEventListener('submit',e=>{
  e.preventDefault();
  offers.push({id:Date.now(),title:$('o-title').value,store:$('o-store').value,url:$('o-url').value,origin:$('o-origin').value,originEu:$('o-origin').value==='EU',currency:$('o-currency').value,price:Number($('o-price').value),shipping:Number($('o-shipping').value||0),discount:Number($('o-discount').value||0),cashback:Number($('o-cashback').value||0),sellerRating:Number($('o-rating').value||0),reviews:Number($('o-reviews').value||0),returnDays:Number($('o-returns').value||0),deliveryDays:Number($('o-delivery').value||0),itemTypes:Number($('o-types').value||1),fxFeePct:Number($('o-fx').value||0),taxIncluded:$('o-tax').checked,exactVariant:$('o-exact').checked});
  saveOffers(); renderResults(); e.target.reset(); $('o-shipping').value=0;$('o-discount').value=0;$('o-cashback').value=0;$('o-types').value=1;$('o-fx').value=0;
});
$('sample').addEventListener('click',()=>{
  offers=[
    {id:1,title:'Portable neck fan — exact USB model',store:'AliExpress Choice',url:'https://www.aliexpress.com/',origin:'CN',currency:'EUR',price:8.40,shipping:0,discount:1,cashback:0,sellerRating:4.8,reviews:5200,returnDays:15,deliveryDays:9,itemTypes:1,taxIncluded:true,exactVariant:true},
    {id:2,title:'Portable neck fan — marketplace listing',store:'Temu',url:'https://www.temu.com/',origin:'CN',currency:'EUR',price:7.90,shipping:2.99,discount:0,cashback:0,sellerRating:4.5,reviews:900,returnDays:30,deliveryDays:12,itemTypes:1,taxIncluded:false,exactVariant:true},
    {id:3,title:'Portable neck fan — EU warehouse',store:'Geekbuying EU',url:'https://www.geekbuying.com/',origin:'EU',originEu:true,currency:'EUR',price:13.99,shipping:0,discount:0,cashback:0,sellerRating:4.7,reviews:300,returnDays:30,deliveryDays:4,itemTypes:1,taxIncluded:true,exactVariant:true},
    {id:4,title:'Neck fan accessory only — headline trap',store:'Unknown seller',url:'https://example.com/',origin:'CN',currency:'USD',price:1.20,shipping:4.50,discount:0,cashback:0,sellerRating:3.8,reviews:12,returnDays:0,deliveryDays:35,itemTypes:1,taxIncluded:false,exactVariant:false}
  ];saveOffers();renderResults();
});
$('clear').addEventListener('click',()=>{if(confirm('Clear all offers?')){offers=[];saveOffers();renderResults();}});
$('sort').addEventListener('change',renderResults);
$('export-json').addEventListener('click',()=>download('price-hunter-offers.json',JSON.stringify(offers,null,2),'application/json'));
$('export-csv').addEventListener('click',()=>download('price-hunter-offers.csv',PH.toCsv(offers),'text/csv'));
$('import-file').addEventListener('change',async e=>{
  const file=e.target.files[0]; if(!file)return; const text=await file.text();
  offers=file.name.endsWith('.json')?JSON.parse(text):PH.parseCsv(text);
  offers=offers.map((o,i)=>({id:o.id||Date.now()+i,...o}));saveOffers();renderResults();
});
$('tax-form').addEventListener('submit',e=>{
  e.preventDefault();
  taxOverride={vat:Number($('t-vat').value),threshold:Number($('t-threshold').value),flatDuty:Number($('t-flat').value),handling:Number($('t-handling').value),dutyRate:Number($('t-duty').value),carrierFee:Number($('t-carrier').value)};
  localStorage.setItem('phg-tax',JSON.stringify(taxOverride));renderResults();
});
$('refresh-rates').addEventListener('click',async()=>{
  $('fx-status').textContent='Refreshing free reference rates…';
  try{
    const quotes=Object.keys(rates).filter(c=>c!=='EUR').join(',');
    const res=await fetch(`https://api.frankfurter.dev/v2/rates?base=EUR&quotes=${quotes}`);
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data=await res.json();
    const obj=Array.isArray(data)?Object.fromEntries(data.map(x=>[x.quote||x.currency,x.rate])):(data.rates||data);
    Object.entries(obj).forEach(([cur,rate])=>{if(rates[cur] && Number(rate)>0) rates[cur]=1/Number(rate);});
    localStorage.setItem('phg-rates',JSON.stringify(rates));renderRates();renderResults();
    $('fx-status').textContent='FX reference rates refreshed from Frankfurter. Card/marketplace conversion may differ.';
  }catch(err){$('fx-status').textContent=`FX refresh failed (${err.message}). Editable reference rates kept.`;}
});

['test-google-shopping','test-google-web','test-google-lens'].forEach(id=>$(id).addEventListener('click',()=>markGoogleSetup('googleTested')));
$('app-url').addEventListener('input',refreshGoogleSetupTools);
$('app-url').addEventListener('change',()=>{const normalized=currentAppUrl();if(normalized)$('app-url').value=normalized;refreshGoogleSetupTools();});
$('copy-app-url').addEventListener('click',()=>copyText(currentAppUrl(),'App address copied'));
$('copy-app-url-2').addEventListener('click',()=>copyText(currentAppUrl(),'App address copied — paste it in the extension popup'));
$('copy-bookmarklet').addEventListener('click',async()=>{if(await copyText(PH.bookmarkletCode(currentAppUrl()),'Bookmarklet copied'))markGoogleSetup('bookmarklet');});
$('copy-keyword').addEventListener('click',async()=>{if(await copyText(PH.keywordTemplate(currentAppUrl()),'Chrome keyword URL copied'))markGoogleSetup('keyword');});
$('test-extension').addEventListener('click',()=>{
  const appUrl=currentAppUrl();
  if(!appUrl){alert('Add your deployed HTTPS app address first.');return;}
  window.open(`${appUrl}?source=extension&q=${encodeURIComponent($('product').value||'neck fan')}`,'_blank','noopener');
});
$('import-shared').addEventListener('click',()=>{
  const parsed=importSharedProduct($('shared-text').value);
  if(!parsed.product && !parsed.url) alert('Paste a product name or product link first.');
});
$('reset-google-setup').addEventListener('click',()=>{googleSetup={};saveGoogleSetup();});
['product','brand','sku'].forEach(id=>$(id).addEventListener('input',updateGoogleLinks));
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstallPrompt=e;$('pwa-help').textContent='Ready: click Install app.';});
window.addEventListener('appinstalled',()=>{deferredInstallPrompt=null;markGoogleSetup('pwa');});
$('install-pwa').addEventListener('click',async()=>{
  if(deferredInstallPrompt){
    deferredInstallPrompt.prompt();
    const choice=await deferredInstallPrompt.userChoice;
    if(choice.outcome==='accepted') markGoogleSetup('pwa');
    deferredInstallPrompt=null;
  }else{
    alert('Use Chrome/Edge install icon in the address bar, or iPhone Safari → Share → Add to Home Screen. Open the deployed HTTPS app first.');
  }
});
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost')){
  navigator.serviceWorker.register('service-worker.js').catch(()=>{});
}
