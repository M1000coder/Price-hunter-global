const assert=require('assert');
const fs=require('fs');
const path=require('path');
const PH=require('../core.js');
let n=0; const ok=(name,fn)=>{fn();n++;console.log('ok',name);};
ok('query variants include SKU and Chinese terms',()=>{const v=PH.queryVariants({product:'neck fan',brand:'Example',sku:'NF-2',category:'tech'});assert(v.some(x=>x.query.includes('NF-2')));assert(v.some(x=>/厂家|官方/.test(x.query)));});
ok('search links cover China domestic and Google',()=>{const links=PH.searchLinks({product:'neck fan',destination:'FR'});assert(links.length>=35);assert(links.some(x=>x.id==='1688'));assert(links.some(x=>x.id==='google-shopping'));});
ok('EU low-value landed cost adds VAT 3 duty 2 handling',()=>{const c=PH.landedCost({price:10,shipping:0,currency:'EUR',qty:1,itemTypes:1},{destination:'FR',currency:'EUR'});assert.strictEqual(c.duty,3);assert.strictEqual(c.handling,2);assert.strictEqual(c.vat,2.6);assert.strictEqual(c.total,17.6);});
ok('tax included skips estimated taxes',()=>{const c=PH.landedCost({price:10,shipping:2,currency:'EUR',taxIncluded:true},{destination:'FR',currency:'EUR'});assert.strictEqual(c.total,12);});
ok('EU origin skips import estimate',()=>{const c=PH.landedCost({price:10,shipping:2,currency:'EUR',originEu:true},{destination:'FR',currency:'EUR'});assert.strictEqual(c.total,12);});
ok('above threshold uses duty rate and handling',()=>{const c=PH.landedCost({price:200,shipping:0,currency:'EUR',dutyRate:5},{destination:'FR',currency:'EUR'});assert.strictEqual(c.duty,10);assert.strictEqual(c.handling,2);assert.strictEqual(c.vat,42);assert.strictEqual(c.total,254);});
ok('currency conversion',()=>{assert(Math.abs(PH.convert(100,'USD','EUR',{USD:.9})-90)<.001);});
ok('trust rewards exact variant and returns',()=>{const a=PH.trustScore({sellerRating:4.9,reviews:5000,returnDays:30,deliveryDays:5,exactVariant:true,url:'https://example.com'},[10,20,30]);const b=PH.trustScore({sellerRating:3.5,reviews:2,returnDays:0,deliveryDays:40,exactVariant:false},[10,20,30]);assert(a>b+30);});
ok('rank cheapest and alerts headline trap',()=>{const rows=PH.rankOffers([{title:'real',store:'A',price:10,shipping:0,currency:'EUR',taxIncluded:true,exactVariant:true},{title:'replica trap',store:'B',price:1,shipping:20,currency:'EUR',exactVariant:false}],{destination:'FR',currency:'EUR'});assert.strictEqual(rows[0].offer.title,'real');assert(rows[1].alerts.some(x=>/Counterfeit/.test(x)));});
ok('CSV parse and export',()=>{const rows=PH.parseCsv('title,store,price,shipping,currency,taxIncluded,exactVariant\n"Fan, USB",AliExpress,8.4,0,EUR,true,true');assert.strictEqual(rows[0].title,'Fan, USB');assert.strictEqual(rows[0].price,8.4);assert(PH.toCsv(rows).includes('AliExpress'));});

ok('Google setup URLs use destination domain',()=>{const u=PH.googleUrls('neck fan','FR');assert(u.shopping.includes('google.fr/search?tbm=shop'));assert(u.web.includes('q=neck%20fan'));assert.strictEqual(u.lens,'https://lens.google.com/');});
ok('app URL normalization for bookmarklet and keyword',()=>{assert.strictEqual(PH.normalizeAppUrl('example.github.io/price-hunter-global/index.html?x=1'),'https://example.github.io/price-hunter-global/');assert(PH.bookmarkletCode('https://example.com/app').includes('source=bookmarklet'));assert.strictEqual(PH.keywordTemplate('https://example.com/app'),'https://example.com/app/?source=keyword&q=%s');});
ok('shared product text extraction',()=>{const x=PH.parseSharedText('Portable neck fan USB rechargeable | Best price\nhttps://example.com/item');assert.strictEqual(x.product,'Portable neck fan USB rechargeable');assert.strictEqual(x.url,'https://example.com/item');});
ok('Google setup progress is local checklist',()=>{assert.deepStrictEqual(PH.setupProgress({googleTested:true,bookmarklet:true}),{done:2,total:6,percent:33,complete:false});assert.strictEqual(PH.setupProgress(Object.fromEntries(PH.GOOGLE_SETUP_KEYS.map(k=>[k,true]))).complete,true);});
ok('TikTok Chinese-site update adds verified routes and agents',()=>{const links=PH.searchLinks({product:'neck fan',destination:'FR'});['tmall','weidian','pinduoduo','xianyu','yiwugo','tvcmall','romwe','patpat','wish','superbuy','sugargoo'].forEach(id=>assert(links.some(x=>x.id===id),id));assert.strictEqual(links.find(x=>x.id==='superbuy').type,'china-agent');assert.strictEqual(links.find(x=>x.id==='wish').trust,1);assert(links.every(x=>/^https:\/\//.test(x.url)));});
ok('closed or replica-oriented TikTok routes stay excluded',()=>{const ids=PH.STORES.map(x=>x.id);['gearbest','pandabuy','zaful','chicme','yupoo'].forEach(id=>assert(!ids.includes(id),id));});
ok('obscure worldwide update reaches 154 unique sources',()=>{assert.strictEqual(PH.STORES.length,154);assert.strictEqual(new Set(PH.STORES.map(x=>x.id)).size,154);['joybuy','lcsc','buyee','surugaya','indiamart','galaxus','leboncoin','backmarket','veepee','pollin','catawiki','geizhals','dealabs','keepa','colisexpat','upway','autodoc','recyclivre','isthereanydeal'].forEach(id=>assert(PH.STORES.some(x=>x.id===id),id));});
ok('obscure types and risky routes are labelled',()=>{const types=new Set(PH.STORES.map(x=>x.type));['local-marketplace','used','refurbished','outlet','auction','specialist','agent','deals'].forEach(t=>assert(types.has(t),t));assert.strictEqual(PH.STORES.find(x=>x.id==='allegro').direct,false);assert.strictEqual(PH.STORES.find(x=>x.id==='instantgaming').trust,2);assert(PH.searchLinks({product:'x',destination:'FR'}).every(x=>x.risk));});
ok('new closed and grey routes stay excluded',()=>{const ids=PH.STORES.map(x=>x.id);['rakuten','priceminister','wallapop','musinsa','stylevana','tradeindia','kakobuy','cnfans','cssbuy','g2a','kinguin','eneba','wiggle'].forEach(id=>assert(!ids.includes(id),id));});
ok('PWA icons exist and are advertised',()=>{
 const root=path.join(__dirname,'..');
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
 assert(manifest.icons.some(icon=>icon.src==='assets/icon.svg'&&icon.sizes==='any'&&icon.type==='image/svg+xml'));
 for(const icon of manifest.icons)assert(fs.existsSync(path.join(root,icon.src)),icon.src);
 for(const size of [192,512]){
  const png=fs.readFileSync(path.join(root,`assets/icon-${size}.png`));
  assert.strictEqual(png.toString('hex',0,8),'89504e470d0a1a0a');
  assert.strictEqual(png.readUInt32BE(16),size);
  assert.strictEqual(png.readUInt32BE(20),size);
 }
 assert(/rel="icon" href="assets\/icon\.svg"/.test(fs.readFileSync(path.join(root,'index.html'),'utf8')));
 assert(fs.readFileSync(path.join(root,'service-worker.js'),'utf8').includes('./assets/icon.svg'));
});
console.log(`${n}/${n} tests passed`);
