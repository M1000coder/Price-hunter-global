/* Price Hunter Global core — MIT, no tracking, no scraping, no auto-buying. */
(function (root) {
  'use strict';
  const enc = encodeURIComponent;
  const slug = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const DESTINATIONS = {
    FR:{label:'France',currency:'EUR',vat:20,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.fr',ebay:'ebay.fr',google:'google.fr'},
    DE:{label:'Germany',currency:'EUR',vat:19,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.de',ebay:'ebay.de',google:'google.de'},
    ES:{label:'Spain',currency:'EUR',vat:21,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.es',ebay:'ebay.es',google:'google.es'},
    IT:{label:'Italy',currency:'EUR',vat:22,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.it',ebay:'ebay.it',google:'google.it'},
    BE:{label:'Belgium',currency:'EUR',vat:21,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.com.be',ebay:'ebay.be',google:'google.be'},
    NL:{label:'Netherlands',currency:'EUR',vat:21,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.nl',ebay:'ebay.nl',google:'google.nl'},
    PL:{label:'Poland',currency:'PLN',vat:23,threshold:150,flatDuty:3,handling:2,dutyRate:0,carrierFee:0,eu:true,amazon:'amazon.pl',ebay:'ebay.pl',google:'google.pl'},
    GB:{label:'United Kingdom',currency:'GBP',vat:20,threshold:135,flatDuty:0,handling:0,dutyRate:0,carrierFee:0,eu:false,amazon:'amazon.co.uk',ebay:'ebay.co.uk',google:'google.co.uk'},
    US:{label:'United States',currency:'USD',vat:0,threshold:0,flatDuty:0,handling:0,dutyRate:0,carrierFee:0,eu:false,amazon:'amazon.com',ebay:'ebay.com',google:'google.com'},
    CA:{label:'Canada',currency:'CAD',vat:13,threshold:20,flatDuty:0,handling:0,dutyRate:0,carrierFee:0,eu:false,amazon:'amazon.ca',ebay:'ebay.ca',google:'google.ca'},
    AU:{label:'Australia',currency:'AUD',vat:10,threshold:1000,flatDuty:0,handling:0,dutyRate:0,carrierFee:0,eu:false,amazon:'amazon.com.au',ebay:'ebay.com.au',google:'google.com.au'},
    JP:{label:'Japan',currency:'JPY',vat:10,threshold:10000,flatDuty:0,handling:0,dutyRate:0,carrierFee:0,eu:false,amazon:'amazon.co.jp',ebay:'ebay.com',google:'google.co.jp'},
    CH:{label:'Switzerland',currency:'CHF',vat:8.1,threshold:62,flatDuty:0,handling:0,dutyRate:0,carrierFee:0,eu:false,amazon:'amazon.de',ebay:'ebay.ch',google:'google.ch'}
  };

  // Approximate editable reference rates: value of 1 unit in EUR. Refresh or edit before buying.
  const DEFAULT_RATES_TO_EUR = {EUR:1,USD:0.92,CNY:0.127,GBP:1.17,PLN:0.235,CAD:0.66,AUD:0.60,JPY:0.0061,CHF:1.06,KRW:0.00067,INR:0.011,TRY:0.027,HKD:0.118};

  const STORES = [
    {id:'google-shopping',name:'Google Shopping',country:'Global',type:'comparison',trust:4,categories:['all'],direct:true,note:'Broad seller discovery; sponsored results and feed lag possible.',url:(q,d)=>`https://www.${d.google}/search?tbm=shop&q=${enc(q)}`},
    {id:'google-web',name:'Google Web + exact model',country:'Global',type:'comparison',trust:4,categories:['all'],direct:true,note:'Best for manufacturer name, SKU, manual and official store.',url:(q,d)=>`https://www.${d.google}/search?q=${enc(q)}`},
    {id:'idealo',name:'idealo',country:'Europe',type:'comparison',trust:4,categories:['tech','home','all'],direct:true,note:'European comparison and price history where available.',url:q=>`https://www.idealo.fr/prechcat.html?q=${enc(q)}`},
    {id:'pricerunner',name:'PriceRunner',country:'UK / Nordics',type:'comparison',trust:4,categories:['tech','home','all'],direct:true,note:'Regional comparison, history and alerts where available.',url:q=>`https://www.pricerunner.com/results?q=${enc(q)}`},
    {id:'amazon',name:'Amazon local',country:'Destination',type:'marketplace',trust:4,categories:['all'],direct:true,note:'Check seller, ships-from, returns and price history; marketplace quality varies.',url:(q,d)=>`https://www.${d.amazon}/s?k=${enc(q)}`},
    {id:'ebay',name:'eBay local',country:'Destination',type:'marketplace',trust:3,categories:['all','used'],direct:true,note:'Great for used/open-box; verify seller, condition and import charges.',url:(q,d)=>`https://www.${d.ebay}/sch/i.html?_nkw=${enc(q)}`},
    {id:'aliexpress',name:'AliExpress',country:'China → world',type:'china-direct',trust:3,categories:['all','tech','home','fashion'],direct:true,note:'Closest common export storefront; select exact variant, Choice and seller history.',url:q=>`https://www.aliexpress.com/wholesale?SearchText=${enc(q)}`},
    {id:'temu',name:'Temu',country:'China → world',type:'china-direct',trust:3,categories:['all','home','fashion'],direct:true,note:'Aggressive prices on common goods; quality and safety vary by listing.',url:q=>`https://www.temu.com/search_result.html?search_key=${enc(q)}`},
    {id:'dhgate',name:'DHgate',country:'China → world',type:'china-wholesale',trust:2,categories:['wholesale','fashion','tech'],direct:true,note:'Small wholesale; high counterfeit/IP risk on branded-style goods.',url:q=>`https://www.dhgate.com/wholesale/search.do?act=search&searchkey=${enc(q)}`},
    {id:'banggood',name:'Banggood',country:'China / EU warehouses',type:'china-direct',trust:3,categories:['tech','hobby','tools'],direct:true,note:'Gadgets, RC, tools; verify warehouse, plug, certification and warranty.',url:q=>`https://www.banggood.com/search/${slug(q)}.html`},
    {id:'geekbuying',name:'Geekbuying',country:'China / EU warehouses',type:'china-direct',trust:3,categories:['tech','ebike','home'],direct:true,note:'EU stock can avoid import friction; verify exact warehouse.',url:q=>`https://www.geekbuying.com/search?keyword=${enc(q)}`},
    {id:'tomtop',name:'Tomtop',country:'China / global warehouses',type:'china-direct',trust:3,categories:['tech','home','outdoor'],direct:true,note:'Lesser-known general/tech store; compare returns and warehouse.',url:q=>`https://www.tomtop.com/search/${slug(q)}.html`},
    {id:'cafago',name:'Cafago',country:'China / EU warehouses',type:'china-direct',trust:2,categories:['tech','home','tools'],direct:true,note:'Lesser-known; verify stock location, warranty and return address.',url:q=>`https://www.cafago.com/search/${slug(q)}.html`},
    {id:'lightinthebox',name:'LightInTheBox',country:'China → world',type:'china-direct',trust:2,categories:['fashion','home','wedding'],direct:true,note:'Fashion/lifestyle; sizing, fabric and return costs are key.',url:q=>`https://www.lightinthebox.com/ns/${slug(q)}_v3`},
    {id:'miniinthebox',name:'MiniInTheBox',country:'China → world',type:'china-direct',trust:2,categories:['gadgets','fashion','cosplay'],direct:true,note:'Small gadgets/cosplay; compare exact variant and delivery.',url:q=>`https://www.miniinthebox.com/ns/${slug(q)}_v3`},
    {id:'dresslily',name:'DressLily',country:'China → world',type:'china-direct',trust:2,categories:['fashion'],direct:true,note:'Fashion; measurements in cm beat letter sizes.',url:q=>`https://www.dresslily.com/search/${slug(q)}.html`},
    {id:'shein',name:'SHEIN',country:'China → world',type:'china-direct',trust:2,categories:['fashion','home'],direct:true,note:'Fast fashion; material, sizing, safety and returns need checks.',url:q=>`https://www.shein.com/pdsearch/${enc(q)}/`},
    {id:'joom',name:'Joom',country:'China / Europe',type:'china-direct',trust:2,categories:['all','fashion','home'],direct:true,note:'Smaller marketplace; seller-by-seller verification.',url:q=>`https://www.joom.com/en/search/q.${enc(q)}`},
    {id:'taobao',name:'Taobao (agent usually needed)',country:'China domestic',type:'china-domestic',trust:2,categories:['all','fashion','home'],direct:false,note:'Huge domestic catalogue; Chinese checkout/shipping usually needs an agent.',url:q=>`https://s.taobao.com/search?q=${enc(q)}`},
    {id:'1688',name:'1688 (wholesale, agent usually needed)',country:'China domestic',type:'china-domestic',trust:2,categories:['wholesale','all'],direct:false,note:'Factory/wholesale prices, MOQ and domestic payment; agent + consolidation math required.',url:q=>`https://s.1688.com/selloffer/offer_search.htm?keywords=${enc(q)}`},
    {id:'jd',name:'JD.com (limited overseas)',country:'China domestic',type:'china-domestic',trust:3,categories:['tech','brands'],direct:false,note:'Brand/electronics strength in China; overseas access limited.',url:q=>`https://search.jd.com/Search?keyword=${enc(q)}`},
    {id:'alibaba',name:'Alibaba.com',country:'China → B2B world',type:'b2b',trust:3,categories:['wholesale','custom'],direct:true,note:'Bulk/custom; verify supplier, samples, Trade Assurance terms and freight.',url:q=>`https://www.alibaba.com/trade/search?SearchText=${enc(q)}`},
    {id:'madeinchina',name:'Made-in-China',country:'China → B2B world',type:'b2b',trust:2,categories:['wholesale','industrial'],direct:true,note:'Supplier discovery; verification and samples essential.',url:q=>`https://www.google.com/search?q=${enc('site:made-in-china.com '+q)}`},
    {id:'globalsources',name:'Global Sources',country:'Asia → B2B world',type:'b2b',trust:3,categories:['wholesale','tech'],direct:true,note:'Export-ready suppliers, often higher MOQ.',url:q=>`https://www.google.com/search?q=${enc('site:globalsources.com '+q)}`},
    {id:'tmall',name:'Tmall mainland (agent usually needed)',country:'China domestic',type:'china-domestic',trust:3,categories:['brands','fashion','tech','home'],direct:false,note:'Official-brand B2C stores inside China. Tmall Global is mainly imports into China, not a simple overseas checkout.',route:'Agent normally required for France/EU delivery.',payment:'Domestic Chinese checkout/payment; agent pays locally.',returns:'Domestic seller terms first; international return freight can erase savings.',risk:'Lower counterfeit risk in official stores, but verify the exact storefront and variant.',url:q=>`https://www.google.com/search?q=${enc('site:tmall.com '+q)}`},
    {id:'weidian',name:'Weidian (agent required)',country:'China domestic',type:'china-domestic',trust:2,categories:['fashion','niche','all'],direct:false,note:'Independent Chinese sellers and niche fashion; sellers generally ship only inside China.',route:'Shopping agent required for France/EU.',payment:'Domestic payment through the agent; compare FX and service fees.',returns:'Seller-dependent and often impractical after international shipping.',risk:'High counterfeit risk on branded/streetwear listings; avoid replica sellers.',url:q=>`https://www.google.com/search?q=${enc('site:weidian.com '+q)}`},
    {id:'pinduoduo',name:'Pinduoduo (agent required)',country:'China domestic',type:'china-domestic',trust:2,categories:['all','home','fashion'],direct:false,note:'Very low domestic/group-buying prices. Temu is the separate international platform.',route:'Agent normally required for France/EU.',payment:'Chinese domestic payment/shipping through an agent.',returns:'Domestic terms; returns after export are usually uneconomic.',risk:'Quality, exact variant and counterfeit risk vary sharply by seller.',url:q=>`https://www.google.com/search?q=${enc('site:pinduoduo.com '+q)}`},
    {id:'xianyu',name:'Xianyu / Goofish (used, agent required)',country:'China domestic',type:'china-domestic',trust:2,categories:['used','all','tech','fashion'],direct:false,note:'Alibaba second-hand marketplace for discontinued, used and open-box finds.',route:'Agent required for most France/EU orders.',payment:'Domestic payment through an agent; never pay a seller outside the protected flow.',returns:'Individual sellers; condition disputes and no-return sales are common.',risk:'Condition, authenticity and missing accessories must be checked with QC photos.',url:q=>`https://www.google.com/search?q=${enc('site:goofish.com '+q)}`},
    {id:'yiwugo',name:'Yiwugo (Yiwu wholesale directory)',country:'China wholesale',type:'china-wholesale',trust:3,categories:['wholesale','home','fashion','toys'],direct:false,note:'Official online directory for Yiwu International Trade Market booths and small-commodity suppliers.',route:'Supplier confirmation or a Yiwu agent for export freight.',payment:'Negotiated supplier terms; verify identity before any transfer.',returns:'Usually inspection before shipment, not consumer returns.',risk:'Displayed prices are references; MOQ, packing, inspection and freight decide the real cost.',url:q=>`https://www.google.com/search?q=${enc('site:yiwugo.com '+q)}`},
    {id:'tvcmall',name:'TVC-Mall',country:'China → world',type:'china-wholesale',trust:2,categories:['tech','wholesale','accessories'],direct:true,note:'Shenzhen wholesale accessories/electronics with direct international ordering.',route:'Direct checkout; no shopping agent required.',payment:'Card/PayPal options may be offered; verify at checkout.',returns:'Published DOA/warranty process, but return shipping and handling can be charged.',risk:'Shipping often exceeds the item price; small orders rarely win after VAT/fees.',url:q=>`https://www.google.com/search?q=${enc('site:tvcmall.com '+q)}`},
    {id:'romwe',name:'ROMWE',country:'China → world',type:'china-direct',trust:2,categories:['fashion'],direct:true,note:'Direct international fast-fashion route; compare the same item on SHEIN/AliExpress/Temu.',route:'Direct checkout where the local site serves your country.',payment:'Card/PayPal availability varies by country.',returns:'Published return windows vary by country; label fees and exclusions apply.',risk:'Sizing, fabric, colour and quality are the main risks.',url:q=>`https://www.google.com/search?q=${enc('site:romwe.com '+q)}`},
    {id:'patpat',name:'PatPat',country:'China / EU warehouse → world',type:'china-direct',trust:2,categories:['fashion','kids','family'],direct:true,note:'Kids and family clothing with direct international checkout; useful only for that niche.',route:'Direct checkout; warehouse and delivery estimate vary by item/country.',payment:'Cards/PayPal and regional options may be offered; verify at checkout.',returns:'Published eligible-return window is commonly 30 days after delivery; conditions and label cost vary.',risk:'Sizing, thin fabric, late parcels and headline-price variant traps are recurring complaints.',url:q=>`https://www.google.com/search?q=${enc('site:patpat.com '+q)}`},
    {id:'wish',name:'Wish (low-trust warning)',country:'Global marketplace',type:'china-direct',trust:1,categories:['all','gadgets','fashion'],direct:true,note:'Direct marketplace included only as a last-resort comparison, not a recommendation.',route:'Direct checkout where available.',payment:'Platform payment only; verify buyer-protection wording on the listing.',returns:'Request windows and return-shipping responsibility vary; refunds can be slow.',risk:'Long delivery plus quality, safety and counterfeit history; avoid regulated goods.',url:q=>`https://www.google.com/search?q=${enc('site:wish.com '+q)}`},
    {id:'superbuy',name:'Superbuy (China shopping agent)',country:'China → world agent',type:'china-agent',trust:3,categories:['all','used','wholesale'],direct:false,note:'Agent for Taobao, Tmall, JD, 1688, Weidian and Xianyu with QC photos, storage and consolidation.',route:'Submit the product link; Superbuy buys, warehouses and forwards it.',payment:'International payment/FX plus domestic shipping, any platform fee and freight.',returns:'Domestic return help before export; second-hand quality remains buyer risk.',risk:'“No service fee” does not include freight, tax routes, packing, insurance or FX.',url:q=>`https://www.google.com/search?q=${enc('site:superbuy.com '+q)}`},
    {id:'sugargoo',name:'Sugargoo (China shopping agent)',country:'China → world agent',type:'china-agent',trust:3,categories:['all','fashion','wholesale'],direct:false,note:'Agent for Taobao, Tmall, 1688 and Weidian, with manual routes for some other platforms.',route:'Submit the product link; Sugargoo buys, QC-photographs, consolidates and forwards it.',payment:'Card options may be offered; compare FX, packing, optional services and freight.',returns:'Return/refund assistance before export; seller terms still decide.',risk:'Zero-service-fee claims do not make international shipping or taxes free.',url:q=>`https://www.google.com/search?q=${enc('site:sugargoo.com '+q)}`}
  ];

  const CATEGORY_TERMS = {
    tech:{en:'official specifications warranty',fr:'fiche technique garantie',zh:'官方 参数 保修'},
    fashion:{en:'size chart cm material',fr:'guide tailles cm matière',zh:'尺码表 材质'},
    home:{en:'dimensions material',fr:'dimensions matière',zh:'尺寸 材质'},
    beauty:{en:'ingredients expiry authentic',fr:'ingrédients péremption authentique',zh:'成分 保质期 正品'},
    toys:{en:'age safety certification',fr:'âge sécurité certification',zh:'年龄 安全 认证'},
    tools:{en:'voltage plug certification',fr:'tension prise certification',zh:'电压 插头 认证'},
    wholesale:{en:'factory wholesale MOQ',fr:'usine gros quantité minimum',zh:'工厂 批发 起订量'},
    all:{en:'manufacturer model',fr:'fabricant modèle',zh:'厂家 型号'}
  };

  function queryVariants(input) {
    const product = String(input.product || '').trim();
    const brand = String(input.brand || '').trim();
    const sku = String(input.sku || '').trim();
    const category = CATEGORY_TERMS[input.category] || CATEGORY_TERMS.all;
    const base = [brand, product, sku].filter(Boolean).join(' ').trim();
    const variants = [
      {label:'Exact product',query:base},
      {label:'Manufacturer / SKU',query:[brand,sku,product,'manufacturer model'].filter(Boolean).join(' ')},
      {label:'English specs',query:`${base} ${category.en}`},
      {label:'French specs',query:`${base} ${category.fr}`},
      {label:'Chinese factory terms',query:`${base} ${category.zh}`},
      {label:'No-brand generic',query:`${product} ${category.en} -review -case -cover -replacement`},
      {label:'Used / open-box',query:`${base} used open box refurbished`},
      {label:'Wholesale',query:`${base} factory wholesale supplier`}
    ];
    const seen = new Set();
    return variants.filter(v => v.query && !seen.has(v.query.toLowerCase()) && seen.add(v.query.toLowerCase()));
  }

  function searchLinks(input) {
    const dest = DESTINATIONS[input.destination] || DESTINATIONS.FR;
    const variants = queryVariants(input);
    const q = variants[0] ? variants[0].query : '';
    return STORES.map(store => ({...store,url:store.url(q,dest),query:q}));
  }

  function money(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function convert(amount, from, to, ratesToEur) {
    const rates = {...DEFAULT_RATES_TO_EUR,...(ratesToEur || {})};
    const f = rates[from], t = rates[to];
    if (!f || !t) throw new Error(`Missing exchange rate for ${from} or ${to}`);
    return Number(amount || 0) * f / t;
  }

  function landedCost(offer, settings) {
    const dest = {...(DESTINATIONS[settings.destination] || DESTINATIONS.FR),...(settings.tax || {})};
    const currency = settings.currency || dest.currency;
    const qty = Math.max(1, Number(offer.qty || settings.qty || 1));
    const itemTypes = Math.max(1, Number(offer.itemTypes || 1));
    const conv = v => convert(Number(v || 0), offer.currency || currency, currency, settings.ratesToEur);
    const goods = conv(offer.price) * qty;
    const shipping = conv(offer.shipping);
    const discount = conv(offer.discount);
    const cashback = conv(offer.cashback);
    const subtotal = Math.max(0, goods + shipping - discount);
    const intrinsic = Math.max(0, goods - discount);
    const originEu = offer.originEu === true || offer.origin === 'EU';
    const taxIncluded = offer.taxIncluded === true;
    let duty = 0, handling = 0, vat = 0, carrier = 0;
    if (!originEu && !taxIncluded) {
      if (dest.eu && intrinsic <= dest.threshold) {
        duty = (dest.flatDuty || 0) * itemTypes;
        handling = (dest.handling || 0) * itemTypes;
      } else {
        duty = intrinsic * (Number(offer.dutyRate ?? dest.dutyRate ?? 0) / 100);
        handling = dest.eu ? (dest.handling || 0) * itemTypes : 0;
      }
      vat = Math.max(0, subtotal + duty) * (Number(dest.vat || 0) / 100);
      carrier = Number(dest.carrierFee || 0);
    }
    const fxFee = subtotal * (Number(offer.fxFeePct || 0) / 100);
    const paymentFee = subtotal * (Number(offer.paymentFeePct || 0) / 100);
    const total = subtotal + duty + handling + vat + carrier + fxFee + paymentFee - cashback;
    return {currency,qty,goods:money(goods),shipping:money(shipping),discount:money(discount),cashback:money(cashback),subtotal:money(subtotal),intrinsic:money(intrinsic),duty:money(duty),handling:money(handling),vat:money(vat),carrier:money(carrier),fxFee:money(fxFee),paymentFee:money(paymentFee),total:money(total),unit:money(total/qty),taxIncluded,originEu};
  }

  function trustScore(offer, allTotals) {
    let score = 45;
    const rating = Number(offer.sellerRating || 0);
    const reviews = Number(offer.reviews || 0);
    const returns = Number(offer.returnDays || 0);
    const delivery = Number(offer.deliveryDays || 0);
    if (rating >= 4.8) score += 18; else if (rating >= 4.5) score += 13; else if (rating >= 4.2) score += 7; else if (rating && rating < 4) score -= 15;
    if (reviews >= 10000) score += 12; else if (reviews >= 1000) score += 9; else if (reviews >= 100) score += 5; else if (reviews > 0) score += 2; else score -= 6;
    if (returns >= 30) score += 10; else if (returns >= 15) score += 7; else if (returns > 0) score += 3; else score -= 8;
    if (delivery && delivery <= 7) score += 6; else if (delivery > 30) score -= 6;
    if (offer.exactVariant) score += 6; else score -= 5;
    if (offer.taxIncluded) score += 3;
    if (offer.originEu) score += 4;
    if (offer.url && /^https:\/\//i.test(offer.url)) score += 3; else score -= 5;
    if (Array.isArray(allTotals) && allTotals.length > 2) {
      const sorted = [...allTotals].sort((a,b)=>a-b);
      const median = sorted[Math.floor(sorted.length/2)];
      if (offer._total && offer._total < median * 0.45) score -= 12;
    }
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  function offerAlerts(offer, cost, settings) {
    const alerts = [];
    if (!offer.exactVariant) alerts.push('Exact variant not confirmed — headline price may buy an accessory or smaller model.');
    if (cost.shipping > cost.goods && cost.goods > 0) alerts.push('Shipping costs more than the goods.');
    if (!cost.taxIncluded && !cost.originEu) alerts.push('Taxes/fees estimated separately — verify checkout and carrier fees.');
    if (Number(offer.sellerRating || 0) && Number(offer.sellerRating) < 4.2) alerts.push('Low seller rating.');
    if (!Number(offer.returnDays || 0)) alerts.push('No clear return window entered.');
    if (Number(offer.deliveryDays || 0) > 30) alerts.push('Long delivery time.');
    if (settings.budget && cost.total > Number(settings.budget)) alerts.push('Over budget after landed costs.');
    if (/replica|1:1|aaa quality|super clone/i.test(`${offer.title||''} ${offer.store||''}`)) alerts.push('Counterfeit-risk wording detected — do not buy branded replicas.');
    return alerts;
  }

  function rankOffers(offers, settings) {
    const rows = offers.map(offer => ({offer,cost:landedCost(offer,settings)}));
    const totals = rows.map(r => r.cost.total);
    rows.forEach(r => {
      r.offer._total = r.cost.total;
      r.trust = trustScore(r.offer, totals);
      r.alerts = offerAlerts(r.offer, r.cost, settings);
      r.value = Math.round((r.trust * 1000) / Math.max(1, r.cost.total));
      delete r.offer._total;
    });
    return rows.sort((a,b)=>a.cost.total-b.cost.total);
  }

  function parseCsv(text) {
    const lines = String(text || '').trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return [];
    const split = line => {
      const out=[]; let cur='', quoted=false;
      for (let i=0;i<line.length;i++) {
        const c=line[i];
        if (c==='"' && line[i+1]==='"') {cur+='"';i++;}
        else if (c==='"') quoted=!quoted;
        else if ((c===','||c===';') && !quoted) {out.push(cur.trim());cur='';}
        else cur+=c;
      }
      out.push(cur.trim()); return out;
    };
    const headers = split(lines[0]).map(h=>h.trim());
    return lines.slice(1).map(line => {
      const vals=split(line), obj={};
      headers.forEach((h,i)=>{ obj[h]=vals[i] ?? ''; });
      ['price','shipping','discount','cashback','qty','itemTypes','sellerRating','reviews','returnDays','deliveryDays','fxFeePct','paymentFeePct','dutyRate'].forEach(k=>{ if(obj[k]!==undefined && obj[k]!=='') obj[k]=Number(String(obj[k]).replace(',','.')); });
      ['taxIncluded','originEu','exactVariant'].forEach(k=>{ if(obj[k]!==undefined) obj[k]=/^(true|1|yes|oui)$/i.test(String(obj[k])); });
      return obj;
    });
  }

  function toCsv(rows) {
    const headers=['title','store','url','origin','currency','price','shipping','discount','cashback','qty','sellerRating','reviews','returnDays','deliveryDays','taxIncluded','originEu','exactVariant'];
    const esc=v=>`"${String(v ?? '').replace(/"/g,'""')}"`;
    return [headers.join(','),...rows.map(r=>headers.map(h=>esc(r[h])).join(','))].join('\n');
  }

  const TIPS = [
    {title:'Reverse-image the ad',tag:'source',body:'Screenshot the TikTok/Instagram product, crop tightly, search with Google Lens and the marketplace image search. Compare photos, dimensions and included parts — not just titles.',risk:'Similar is not identical; verify variant and materials.'},
    {title:'Find the manufacturer name',tag:'source',body:'Search brand + model/SKU, manual PDF, FCC/CE label text and distinctive dimensions. No-name listings often hide the factory model.',risk:'Do not buy counterfeit branded goods.'},
    {title:'Select the exact variant first',tag:'price',body:'Headline prices often correspond to a cable, case, memory card or smallest size. Select model, size, quantity and plug before comparing.',risk:'Screenshots without variant are misleading.'},
    {title:'Compare landed cost, not sticker price',tag:'fees',body:'Add shipping, VAT, duty/handling, carrier fee, FX/payment fees and return cost. A local EU warehouse can beat a cheaper China listing.',risk:'Checkout tax wording must be verified.'},
    {title:'Stack official coupons in layers',tag:'coupons',body:'Claim store coupon, platform coupon and eligible coins/points, then compare the final checkout total. Test whether layers really stack.',risk:'Never use stolen/leaked codes or fake accounts.'},
    {title:'Do filler-item math',tag:'coupons',body:'Adding a useful small item to reach a coupon/free-shipping threshold can save money; adding junk cannot. Compare both checkout totals.',risk:'Avoid overbuying to chase a badge.'},
    {title:'Use Choice / local warehouse filters',tag:'shipping',body:'Platform-managed or EU-stock listings can mean faster delivery, clearer returns and fewer import surprises.',risk:'Warehouse claims must match checkout origin.'},
    {title:'Wait for real sale windows',tag:'timing',body:'Prepare carts before Anniversary Sale, 11.11, Black Friday and monthly Choice events; verify with price history because reference prices can be inflated.',risk:'Dates/codes vary by country and account.'},
    {title:'Track price history',tag:'timing',body:'Use idealo/PriceRunner history in Europe and camelcamelcamel/Keepa for Amazon. A “-80%” badge without history proves nothing.',risk:'Free tiers and coverage vary.'},
    {title:'Check seller age and photo reviews',tag:'trust',body:'Prefer established sellers, high ratings, many orders and recent photo reviews of the exact variant. Read 1-star reviews for patterns.',risk:'Reviews can be manipulated; look for specifics.'},
    {title:'Consolidate China-domestic orders',tag:'agent',body:'Taobao/1688 can be cheaper, but agent fee, domestic shipping, QC, international freight, FX spread and taxes decide. Consolidation and repacking often save more than coupons.',risk:'Declare value honestly; no under-declaration.'},
    {title:'Search in Chinese for domestic catalogues',tag:'source',body:'Use translated generic terms plus model/SKU on Taobao/1688. English queries return only a fraction of domestic listings.',risk:'Machine translation can confuse materials and sizes.'},
    {title:'Buy bundles only when unit math wins',tag:'price',body:'Compare unit landed cost for 1, 2, 5 and 10 pieces including shipping thresholds and taxes. Wholesale MOQ is not automatically cheaper.',risk:'Storage, expiry and returns matter.'},
    {title:'Use cashback after the best price',tag:'coupons',body:'Cashback portals/cards can add a final layer, but tracking fails with ad blockers, app switches and some coupons.',risk:'Never let cashback justify a higher base price.'},
    {title:'Pay with low-FX protection',tag:'fees',body:'Compare marketplace conversion with a card offering low foreign-transaction fees and chargeback rights. Keep payment inside the platform.',risk:'Never pay sellers off-platform by transfer.'},
    {title:'Price the return before buying',tag:'returns',body:'Fashion sizing, electronics warranty and bulky goods need a return address and cost. Free returns can be worth more than a small discount.',risk:'“Free return” may exclude category/country.'},
    {title:'Check safety and certification',tag:'safety',body:'For chargers, batteries, toys, cosmetics and children’s products, verify responsible EU operator, warnings, standards and Safety Gate alerts.',risk:'Cheap can be unsafe or illegal to import.'},
    {title:'Avoid dropshipping markup',tag:'source',body:'Long delivery, generic photos and a new no-name store often signal resale from AliExpress/Temu. Search the image and model before paying the markup.',risk:'Local stock, warranty and easy returns can justify some premium.'},
    {title:'Abandon-cart offers: test, do not trust',tag:'coupons',body:'Some stores email a coupon after cart abandonment or newsletter signup. Compare final total and privacy cost; unsubscribe later.',risk:'Do not create fake accounts to farm new-user offers.'},
    {title:'Screenshot the checkout promise',tag:'trust',body:'Save variant, delivery estimate, tax-included wording, return terms and total before paying. It helps disputes.',risk:'Do not confirm delivery before testing the item.'},
    {title:'Price the whole China-agent stack',tag:'agent',body:'For Tmall, Weidian, Pinduoduo, Xianyu, Taobao and 1688, compare item + domestic shipping + agent/platform fee + QC + packing + international freight + FX + VAT/duty. Consolidate only items you truly need.',risk:'A domestic bargain can become the most expensive landed offer.'},
    {title:'Ignore dead TikTok store recommendations',tag:'trust',body:'Old videos still name closed services such as Gearbest and Pandabuy. Check that the official site is alive, who operates it, and whether reviews are current before sending money.',risk:'Lookalike “we are back” sites can be unrelated scams.'}
  ];


  function normalizeAppUrl(url) {
    let value=String(url||'').trim();
    if(!value) return '';
    if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value='https://'+value;
    try {
      const u=new URL(value);
      u.search=''; u.hash='';
      if(/\/index\.html$/i.test(u.pathname)) u.pathname=u.pathname.replace(/index\.html$/i,'');
      if(!u.pathname.endsWith('/')) u.pathname+='/';
      return u.href;
    } catch { return ''; }
  }
  function googleUrls(query,destination='FR') {
    const d=DESTINATIONS[destination]||DESTINATIONS.FR;
    const q=String(query||'').trim()||'product';
    return {
      shopping:`https://www.${d.google}/search?tbm=shop&q=${enc(q)}`,
      web:`https://www.${d.google}/search?q=${enc(q)}`,
      lens:'https://lens.google.com/'
    };
  }
  function bookmarkletCode(appUrl) {
    const base=normalizeAppUrl(appUrl);
    if(!base) return '';
    return `javascript:(()=>{const q=(getSelection().toString()||document.title).trim();location.href=${JSON.stringify(base)}+'?source=bookmarklet&q='+encodeURIComponent(q)+'&url='+encodeURIComponent(location.href);})()`;
  }
  function keywordTemplate(appUrl) {
    const base=normalizeAppUrl(appUrl);
    return base ? `${base}?source=keyword&q=%s` : '';
  }
  function cleanProductTitle(value) {
    return String(value||'')
      .replace(/https?:\/\/\S+/gi,' ')
      .replace(/\b(?:buy|shop|official store|free shipping|best price|pas cher|livraison gratuite)\b/gi,' ')
      .split(/\s[|–—-]\s/)[0]
      .replace(/\s+/g,' ')
      .trim()
      .slice(0,180);
  }
  function parseSharedText(text='',url='',title='') {
    const raw=[title,text].filter(Boolean).join('\n');
    const urls=raw.match(/https?:\/\/[^\s<>"']+/gi)||[];
    const foundUrl=String(url||urls[0]||'').replace(/[),.;]+$/,'');
    const lines=raw.replace(/https?:\/\/\S+/gi,' ').split(/\r?\n/).map(cleanProductTitle).filter(x=>x.length>=3);
    const product=(lines.sort((a,b)=>b.length-a.length)[0]||'').trim();
    return {product,url:foundUrl};
  }
  const GOOGLE_SETUP_KEYS=['googleTested','bookmarklet','keyword','extension','pwa','importTested'];
  function setupProgress(state={}) {
    const done=GOOGLE_SETUP_KEYS.filter(k=>Boolean(state[k])).length;
    return {done,total:GOOGLE_SETUP_KEYS.length,percent:Math.round(done/GOOGLE_SETUP_KEYS.length*100),complete:done===GOOGLE_SETUP_KEYS.length};
  }

  const api = {DESTINATIONS,DEFAULT_RATES_TO_EUR,STORES,CATEGORY_TERMS,TIPS,queryVariants,searchLinks,convert,landedCost,trustScore,offerAlerts,rankOffers,parseCsv,toCsv,slug,normalizeAppUrl,googleUrls,bookmarkletCode,keywordTemplate,cleanProductTitle,parseSharedText,GOOGLE_SETUP_KEYS,setupProgress};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PriceHunter = api;
})(typeof window !== 'undefined' ? window : globalThis);
