/* Price Hunter Global core — MIT, no tracking, no scraping, no auto-buying. */
(function (root) {
  'use strict';
  const enc = encodeURIComponent;
  const slug = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const siteSearch = domain => q => `https://www.google.com/search?q=${enc('site:' + domain + ' ' + q)}`;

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
    {id:'sugargoo',name:'Sugargoo (China shopping agent)',country:'China → world agent',type:'china-agent',trust:3,categories:['all','fashion','wholesale'],direct:false,note:'Agent for Taobao, Tmall, 1688 and Weidian, with manual routes for some other platforms.',route:'Submit the product link; Sugargoo buys, QC-photographs, consolidates and forwards it.',payment:'Card options may be offered; compare FX, packing, optional services and freight.',returns:'Return/refund assistance before export; seller terms still decide.',risk:'Zero-service-fee claims do not make international shipping or taxes free.',url:q=>`https://www.google.com/search?q=${enc('site:sugargoo.com '+q)}`},
    {id:"joybuy",name:"Joybuy (JD Europe)",country:"France / EU",type:"local-marketplace",trust:4,categories:["all", "tech", "home"],direct:true,note:"JD European storefront with EU warehouses; catalogue differs from JD China.",risk:"Verify seller, warehouse and return terms.",url:siteSearch("joybuy.fr")},
    {id:"tradingshenzhen",name:"TradingShenzhen",country:"China \u2192 Europe",type:"specialist",trust:3,categories:["tech"],direct:true,note:"Chinese phones/tablets, sometimes EU stock.",risk:"ROM, bands, warranty and return freight decide.",url:siteSearch("tradingshenzhen.com")},
    {id:"giztop",name:"Giztop",country:"Hong Kong \u2192 world",type:"specialist",trust:2,categories:["tech"],direct:true,note:"Hong Kong gadgets/phones direct.",risk:"Returns outside DOA can be buyer-paid.",url:siteSearch("giztop.com")},
    {id:"lcsc",name:"LCSC",country:"China \u2192 world",type:"specialist",trust:4,categories:["tech", "components", "wholesale"],direct:true,note:"Huge electronic-components catalogue, quantity pricing.",risk:"Shipping/tax can erase small-basket savings; exact part suffix matters.",url:siteSearch("lcsc.com")},
    {id:"jlcpcb",name:"JLCPCB",country:"China \u2192 world",type:"specialist",trust:3,categories:["tech", "components", "custom"],direct:true,note:"PCB fabrication/assembly quotes.",risk:"Freight, VAT and production delay are part of cost.",url:siteSearch("jlcpcb.com")},
    {id:"pandahall",name:"PandaHall",country:"China \u2192 world",type:"specialist",trust:3,categories:["craft", "fashion", "wholesale"],direct:true,note:"Beads, jewellery DIY and craft wholesale.",risk:"Material quality varies; avoid uncertified precious-metal claims.",url:siteSearch("pandahall.com")},
    {id:"yesstyle",name:"YesStyle",country:"Hong Kong \u2192 France",type:"specialist",trust:4,categories:["beauty", "fashion"],direct:true,note:"K-beauty and Asian fashion direct to France.",risk:"Sourcing delays, Asian sizing, opened beauty returns limited.",url:siteSearch("yesstyle.com")},
    {id:"oliveyoung",name:"Olive Young Global",country:"Korea \u2192 France",type:"specialist",trust:4,categories:["beauty"],direct:true,note:"Official Korean beauty store shipping to France.",risk:"Returns mainly defect/error; verify tax at checkout.",url:siteSearch("global.oliveyoung.com")},
    {id:"gmarket",name:"Gmarket Global",country:"Korea \u2192 world",type:"marketplace",trust:3,categories:["all", "fashion", "beauty"],direct:true,note:"Korean marketplace; only some sellers ship internationally.",risk:"Seller, EMS/DHL cost and returns vary.",url:siteSearch("global.gmarket.co.kr")},
    {id:"chinagoods",name:"Chinagoods (Yiwu)",country:"China wholesale",type:"china-wholesale",trust:2,categories:["wholesale", "home", "toys"],direct:false,note:"Yiwu small-commodity wholesale discovery.",risk:"Agent, MOQ, inspection and freight decide real cost.",url:siteSearch("chinagoods.com")},
    {id:"buyee",name:"Buyee (Japan proxy)",country:"Japan \u2192 world agent",type:"agent",trust:3,categories:["used", "all", "fashion", "tech"],direct:false,note:"Proxy for Mercari, Yahoo Auctions and Rakuten Japan.",risk:"Commission, freight, VAT and used condition.",url:siteSearch("buyee.jp")},
    {id:"zenmarket",name:"ZenMarket (Japan proxy)",country:"Japan \u2192 world agent",type:"agent",trust:3,categories:["used", "all", "fashion"],direct:false,note:"Japan proxy with consolidation; some EU tax routes.",risk:"Per-item fees and used condition; verify tax route.",url:siteSearch("zenmarket.jp")},
    {id:"neokyo",name:"Neokyo (Japan proxy)",country:"Japan \u2192 world agent",type:"agent",trust:3,categories:["used", "all", "fashion"],direct:false,note:"Japan proxy for auctions and stores.",risk:"Commission, packing, freight and VAT.",url:siteSearch("neokyo.com")},
    {id:"fromjapan",name:"FROM JAPAN (proxy)",country:"Japan \u2192 world agent",type:"agent",trust:3,categories:["used", "all"],direct:false,note:"Japan shopping proxy and consolidation.",risk:"Taxes usually at arrival unless proven otherwise.",url:siteSearch("fromjapan.co.jp")},
    {id:"surugaya",name:"Suruga-ya Global",country:"Japan \u2192 world",type:"used",trust:3,categories:["games", "collectibles", "used"],direct:true,note:"Japanese used games, figures and cards via global site.",risk:"Unique stock, condition grade, freight/VAT; avoid lookalike sites.",url:siteSearch("suruga-ya.com")},
    {id:"mandarake",name:"Mandarake",country:"Japan \u2192 world",type:"used",trust:3,categories:["collectibles", "fashion", "used"],direct:true,note:"Used manga, figures and collectibles direct international.",risk:"Condition, rarity pricing, freight/VAT.",url:siteSearch("mandarake.co.jp")},
    {id:"amiami",name:"AmiAmi",country:"Japan \u2192 world",type:"specialist",trust:3,categories:["collectibles", "toys"],direct:true,note:"Figures and hobby goods direct from Japan.",risk:"Preorder shipping unknown until release; cancellations limited.",url:siteSearch("amiami.com")},
    {id:"hlj",name:"HobbyLink Japan",country:"Japan \u2192 world",type:"specialist",trust:3,categories:["collectibles", "toys", "hobby"],direct:true,note:"Gunpla, kits and hobby goods direct international.",risk:"Freight/VAT and preorder timing.",url:siteSearch("hlj.com")},
    {id:"deliveredkorea",name:"Delivered Korea",country:"Korea \u2192 world agent",type:"agent",trust:3,categories:["all", "beauty", "fashion"],direct:false,note:"Korean address/assisted buying and consolidation.",risk:"Freight can exceed savings on small items.",url:siteSearch("delivered.co.kr")},
    {id:"paysable",name:"Paysable (Korea proxy)",country:"Korea \u2192 world agent",type:"agent",trust:3,categories:["all", "beauty", "fashion"],direct:false,note:"Manual Korean shopping proxy and warehouse.",risk:"Transaction/FX/freight stack must be quoted.",url:siteSearch("paysable.com")},
    {id:"indiamart",name:"IndiaMART (B2B discovery)",country:"India B2B",type:"b2b",trust:2,categories:["wholesale", "textile", "industrial"],direct:false,note:"Indian supplier discovery for textile, craft and industry.",risk:"Foreign buyers lack payment protection; sample/inspection essential.",url:siteSearch("indiamart.com")},
    {id:"ec21",name:"EC21 (B2B discovery)",country:"Korea / global B2B",type:"b2b",trust:2,categories:["wholesale", "industrial"],direct:false,note:"B2B directory/RFQ, strong Korea links.",risk:"No general escrow; verify supplier before payment.",url:siteSearch("ec21.com")},
    {id:"shopee-tw",name:"Shopee Taiwan (agent)",country:"Taiwan domestic",type:"marketplace",trust:2,categories:["all", "fashion", "home"],direct:false,note:"Taiwan marketplace discovery; local agent usually required.",risk:"Local ID/payment, counterfeit seller risk, agent freight.",url:siteSearch("shopee.tw")},
    {id:"ruten",name:"Ruten Taiwan (agent)",country:"Taiwan domestic",type:"used",trust:2,categories:["used", "all"],direct:false,note:"Taiwan auction/used marketplace discovery.",risk:"Agent required; condition and authenticity checks.",url:siteSearch("ruten.com.tw")},
    {id:"shopee-sea",name:"Shopee Southeast Asia (agent)",country:"SE Asia domestic",type:"marketplace",trust:2,categories:["all", "home", "fashion"],direct:false,note:"Domestic SE Asia listings for price discovery.",risk:"No standard direct France shipping; agent quote required.",url:siteSearch("shopee.co.th")},
    {id:"tokopedia",name:"Tokopedia (agent)",country:"Indonesia domestic",type:"marketplace",trust:2,categories:["all", "home", "fashion"],direct:false,note:"Indonesian marketplace discovery.",risk:"Domestic payment/shipping; agent and freight decide.",url:siteSearch("tokopedia.com")},
    {id:"cdiscount",name:"Cdiscount",country:"France",type:"local-marketplace",trust:3,categories:["all", "tech", "home"],direct:true,note:"French marketplace with new, used and refurbished offers.",risk:"Third-party seller and refurbished grade vary.",url:siteSearch("cdiscount.com")},
    {id:"kaufland",name:"Kaufland.fr",country:"France / EU sellers",type:"local-marketplace",trust:3,categories:["all", "home", "tech"],direct:true,note:"Marketplace with many cross-border EU sellers.",risk:"Check ships-from, delay and return address.",url:siteSearch("kaufland.fr")},
    {id:"allegro",name:"Allegro (benchmark / seller-dependent)",country:"Poland / Central Europe",type:"local-marketplace",trust:2,categories:["all", "tech", "home"],direct:false,note:"Huge Polish marketplace; France delivery only if seller enables it.",risk:"PLN, Polish interface, international returns by agreement.",url:siteSearch("allegro.pl")},
    {id:"galaxus",name:"Galaxus.fr",country:"Germany \u2192 France",type:"local-marketplace",trust:4,categories:["tech", "home", "all"],direct:true,note:"EU generalist shipping to mainland France.",risk:"Distinguish Galaxus stock from partner sellers.",url:siteSearch("galaxus.fr")},
    {id:"manomano",name:"ManoMano",country:"France / Europe",type:"specialist",trust:3,categories:["home", "tools", "garden"],direct:true,note:"DIY, garden and home marketplace.",risk:"Seller shipping/returns vary; compare seller direct.",url:siteSearch("manomano.fr")},
    {id:"rueducommerce",name:"Rue du Commerce",country:"France",type:"local-marketplace",trust:3,categories:["tech", "home", "all"],direct:true,note:"French generalist/marketplace.",risk:"Verify seller, warranty and returns.",url:siteSearch("rueducommerce.fr")},
    {id:"onbuy",name:"OnBuy",country:"UK / Europe",type:"local-marketplace",trust:2,categories:["all", "tech", "home"],direct:true,note:"Cross-border professional-seller marketplace.",risk:"Long delays and cross-border returns possible.",url:siteSearch("onbuy.com")},
    {id:"fruugo",name:"Fruugo (opt-in warning)",country:"Cross-border",type:"local-marketplace",trust:2,categories:["all", "fashion", "home"],direct:true,note:"Cross-border marketplace delivering to France.",risk:"Slow delivery, foreign returns, seller quality varies.",url:siteSearch("fruugo.fr")},
    {id:"leboncoin",name:"Leboncoin",country:"France",type:"used",trust:3,categories:["used", "all", "home", "tech"],direct:true,note:"French local/shipped second-hand; strong for bulky and local finds.",risk:"No withdrawal between individuals; pay only in platform.",url:siteSearch("leboncoin.fr")},
    {id:"vinted",name:"Vinted",country:"France / Europe",type:"used",trust:3,categories:["used", "fashion", "home"],direct:true,note:"Second-hand fashion plus home/electronics categories.",risk:"No change-of-mind return; counterfeit risk on brands.",url:siteSearch("vinted.fr")},
    {id:"vestiaire",name:"Vestiaire Collective",country:"Europe",type:"used",trust:3,categories:["used", "fashion", "luxury"],direct:true,note:"Pre-owned fashion/luxury with authentication options.",risk:"Direct shipping is riskier; fees and contest window matter.",url:siteSearch("vestiairecollective.com")},
    {id:"chrono24",name:"Chrono24",country:"Global",type:"used",trust:3,categories:["used", "watches", "luxury"],direct:true,note:"New/used watches with escrow on eligible deals.",risk:"Authenticity, condition and non-EU duty.",url:siteSearch("chrono24.fr")},
    {id:"backmarket",name:"Back Market",country:"France / Europe",type:"refurbished",trust:3,categories:["refurbished", "tech"],direct:true,note:"Refurbished marketplace with warranty/returns floor.",risk:"Refurbisher, battery and parts quality vary.",url:siteSearch("backmarket.fr")},
    {id:"refurbed",name:"refurbed",country:"Europe",type:"refurbished",trust:3,categories:["refurbished", "tech"],direct:true,note:"European refurbished marketplace.",risk:"Seller carries warranty; check grade/battery.",url:siteSearch("refurbed.fr")},
    {id:"recommerce",name:"Recommerce",country:"France / Europe",type:"refurbished",trust:4,categories:["refurbished", "tech"],direct:true,note:"Refurbished phones from European workshops.",risk:"Check grade, battery and warranty length.",url:siteSearch("recommerce.com")},
    {id:"certideal",name:"CertiDeal",country:"France",type:"refurbished",trust:4,categories:["refurbished", "tech"],direct:true,note:"French refurbished phones with long warranty claims.",risk:"Verify battery coverage and exact grade.",url:siteSearch("certideal.com")},
    {id:"swappie",name:"Swappie",country:"Europe",type:"refurbished",trust:3,categories:["refurbished", "tech"],direct:true,note:"Refurbished iPhones.",risk:"Shorter return window; battery threshold matters.",url:siteSearch("swappie.com")},
    {id:"rebuy",name:"rebuy",country:"Germany / France",type:"refurbished",trust:3,categories:["refurbished", "tech", "media"],direct:true,note:"Used/refurbished electronics and media.",risk:"Category warranty and condition vary.",url:siteSearch("rebuy.fr")},
    {id:"fnac2",name:"Fnac 2nde Vie",country:"France",type:"refurbished",trust:4,categories:["refurbished", "tech", "home"],direct:true,note:"Customer returns, display and refurbished stock.",risk:"Limited stock; read condition precisely.",url:siteSearch("fnac.com")},
    {id:"darty2",name:"Darty 2nde Vie",country:"France",type:"refurbished",trust:4,categories:["refurbished", "home", "tech"],direct:true,note:"Returns/refurbished appliances and tech.",risk:"Limited stock, delivery/installation terms vary.",url:siteSearch("darty.com")},
    {id:"murfy",name:"Murfy",country:"France",type:"refurbished",trust:3,categories:["refurbished", "home"],direct:true,note:"Refurbished household appliances in France.",risk:"Delivery/recovery zone and warranty scope.",url:siteSearch("murfy.fr")},
    {id:"momox",name:"momox-shop",country:"France / Germany",type:"used",trust:3,categories:["used", "books", "media", "games"],direct:true,note:"Used books, media and games.",risk:"Condition grade and shipping threshold.",url:siteSearch("momox-shop.fr")},
    {id:"veepee",name:"Veepee",country:"France / Europe",type:"outlet",trust:3,categories:["outlet", "fashion", "home", "tech"],direct:true,note:"Flash sales and outlet stock.",risk:"Slow delivery, limited stock, crossed prices need history check.",url:siteSearch("veepee.fr")},
    {id:"showroomprive",name:"Showroompriv\u00e9",country:"France",type:"outlet",trust:3,categories:["outlet", "fashion", "home"],direct:true,note:"Private sales, outlet and marketplace.",risk:"Paid returns/delays and third-party sellers possible.",url:siteSearch("showroomprive.com")},
    {id:"zalandoprive",name:"Zalando Priv\u00e9",country:"France",type:"outlet",trust:3,categories:["outlet", "fashion"],direct:true,note:"Fashion outlet flash sales.",risk:"Limited sizes/stock; membership and sale windows.",url:siteSearch("zalando-prive.fr")},
    {id:"privatesportshop",name:"Private Sport Shop",country:"France",type:"outlet",trust:3,categories:["outlet", "sport", "outdoor"],direct:true,note:"Sport/outdoor clearance sales.",risk:"Delivery delay can be long; check before urgent buys.",url:siteSearch("privatesportshop.com")},
    {id:"bestsecret",name:"BestSecret",country:"Europe",type:"outlet",trust:2,categories:["outlet", "fashion", "luxury"],direct:true,note:"Invitation outlet premium brands.",risk:"Closed access, minimum order/fees, short returns.",url:siteSearch("bestsecret.com")},
    {id:"otrium",name:"Otrium",country:"Europe",type:"outlet",trust:2,categories:["outlet", "fashion"],direct:true,note:"Brand outlet marketplace.",risk:"Verify France delivery and seller at checkout.",url:siteSearch("otrium.fr")},
    {id:"conrad",name:"Conrad.fr",country:"France",type:"specialist",trust:4,categories:["tech", "components", "tools"],direct:true,note:"Electronics, components, measurement and modelling.",risk:"Return shipping usually buyer-paid unless defect/error.",url:siteSearch("conrad.fr")},
    {id:"reichelt",name:"Reichelt",country:"Germany / EU",type:"specialist",trust:3,categories:["tech", "components"],direct:true,note:"Deep German electronics/components catalogue.",risk:"France shipping and German returns.",url:siteSearch("reichelt.de")},
    {id:"pollin",name:"Pollin Electronic",country:"Germany",type:"specialist",trust:2,categories:["tech", "components", "surplus"],direct:true,note:"Components and surplus/rest stock.",risk:"German descriptions, limited stock, cross-border returns.",url:siteSearch("pollin.de")},
    {id:"varusteleka",name:"Varusteleka",country:"Finland / EU",type:"specialist",trust:3,categories:["outdoor", "surplus", "sport"],direct:true,note:"Military surplus and outdoor equipment, EU shipping.",risk:"Restrictions on some items; condition of surplus.",url:siteSearch("varusteleka.com")},
    {id:"tme",name:"TME",country:"Poland / EU",type:"specialist",trust:4,categories:["tech", "components"],direct:true,note:"EU electronic components distributor.",risk:"Return conditions and exact part suffix.",url:siteSearch("tme.eu")},
    {id:"catawiki",name:"Catawiki",country:"Europe auctions",type:"auction",trust:2,categories:["auction", "collectibles", "tech"],direct:true,note:"Curated auctions for special objects.",risk:"Buyer fee, shipping, tax and withdrawal limits.",url:siteSearch("catawiki.com")},
    {id:"agorastore",name:"Agorastore",country:"France auctions",type:"auction",trust:2,categories:["auction", "used", "industrial"],direct:true,note:"Public-sector/company used equipment auctions.",risk:"Fees, as-is condition, pickup logistics.",url:siteSearch("agorastore.fr")},
    {id:"domaine",name:"Ench\u00e8res du Domaine",country:"France state auctions",type:"auction",trust:2,categories:["auction", "used", "vehicles", "tech"],direct:true,note:"French state sales: vehicles, IT, furniture, seizures.",risk:"Domain tax, no warranty, organise pickup.",url:siteSearch("encheres-domaine.gouv.fr")},
    {id:"surplex",name:"Surplex",country:"Europe industrial auctions",type:"auction",trust:2,categories:["auction", "industrial", "wholesale"],direct:true,note:"Industrial machinery/surplus auctions.",risk:"Buyer fees, VAT, dismantling/transport.",url:siteSearch("surplex.com")},
    {id:"troostwijk",name:"Troostwijk Auctions",country:"Europe industrial auctions",type:"auction",trust:2,categories:["auction", "industrial", "wholesale"],direct:true,note:"Bankruptcy and industrial surplus auctions.",risk:"As-is, fees/VAT, pickup cost.",url:siteSearch("troostwijkauctions.com")},
    {id:"auctelia",name:"Auctelia",country:"Belgium / Europe auctions",type:"auction",trust:2,categories:["auction", "industrial", "used"],direct:true,note:"Industrial and company asset auctions.",risk:"Commission, VAT and logistics.",url:siteSearch("auctelia.com")},
    {id:"geizhals",name:"Geizhals",country:"Germany / Austria",type:"comparison",trust:4,categories:["tech", "home", "components"],direct:true,note:"Fine filters, price history and merchant ratings for DE/AT.",risk:"Merchant may not ship to France.",url:siteSearch("geizhals.de")},
    {id:"kelkoo",name:"Kelkoo",country:"France / Europe",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"French comparison panel.",risk:"Affiliate ranking possible; verify merchant total.",url:siteSearch("kelkoo.fr")},
    {id:"leguide",name:"LeGuide",country:"France",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"French comparison, same group as Kelkoo.",risk:"Panel overlap; verify stock/shipping.",url:siteSearch("leguide.com")},
    {id:"ledenicheur",name:"leD\u00e9nicheur",country:"France",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"French comparison with history/shipping where shown.",risk:"Merchant page decides final total.",url:siteSearch("ledenicheur.fr")},
    {id:"billiger",name:"billiger.de",country:"Germany",type:"comparison",trust:3,categories:["tech", "home"],direct:true,note:"German price benchmark.",risk:"France delivery merchant-dependent.",url:siteSearch("billiger.de")},
    {id:"tweakers",name:"Tweakers Pricewatch",country:"Netherlands",type:"comparison",trust:4,categories:["tech", "components"],direct:true,note:"Dutch tech pricewatch reference.",risk:"NL/BE merchants; France shipping varies.",url:siteSearch("tweakers.net")},
    {id:"kieskeurig",name:"Kieskeurig",country:"Netherlands",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"Dutch comparison.",risk:"Shipping to France merchant-dependent.",url:siteSearch("kieskeurig.nl")},
    {id:"beslist",name:"Beslist",country:"Netherlands",type:"comparison",trust:3,categories:["all", "fashion", "home"],direct:true,note:"Dutch general comparison.",risk:"Shipping/returns merchant-dependent.",url:siteSearch("beslist.nl")},
    {id:"ceneo",name:"Ceneo",country:"Poland",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"Large Polish comparison; low price floor.",risk:"Many sellers do not ship to France.",url:siteSearch("ceneo.pl")},
    {id:"heureka",name:"Heureka",country:"Czechia / Slovakia",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"Czech/Slovak comparison benchmark.",risk:"Cross-border returns can be costly.",url:siteSearch("heureka.cz")},
    {id:"skroutz",name:"Skroutz",country:"Greece",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"Greek comparison/marketplace benchmark.",risk:"Direct France purchase rarely clear.",url:siteSearch("skroutz.gr")},
    {id:"trovaprezzi",name:"Trovaprezzi",country:"Italy",type:"comparison",trust:3,categories:["all", "tech", "home"],direct:true,note:"Italian comparison.",risk:"Confirm EU shipping per merchant.",url:siteSearch("trovaprezzi.it")},
    {id:"prisjakt",name:"Prisjakt / PriceSpy",country:"Nordics / UK",type:"comparison",trust:3,categories:["tech", "home"],direct:true,note:"Nordic comparison, history and alerts.",risk:"UK tax and Nordic shipping can erase gaps.",url:siteSearch("prisjakt.nu")},
    {id:"toppreise",name:"Toppreise",country:"Switzerland",type:"comparison",trust:3,categories:["tech", "home"],direct:true,note:"Swiss price benchmark.",risk:"Non-EU VAT/duty both ways; benchmark mainly.",url:siteSearch("toppreise.ch")},
    {id:"dealabs",name:"Dealabs",country:"France deals",type:"deals",trust:4,categories:["deals", "all", "tech"],direct:true,note:"French deal community with votes/comments.",risk:"Expired deals and inflated reference prices.",url:siteSearch("dealabs.com")},
    {id:"mydealz",name:"mydealz",country:"Germany deals",type:"deals",trust:3,categories:["deals", "all", "tech"],direct:true,note:"German deal community; early EU promos.",risk:"Verify France delivery and final basket.",url:siteSearch("mydealz.de")},
    {id:"chollometro",name:"Chollometro",country:"Spain deals",type:"deals",trust:3,categories:["deals", "all", "tech"],direct:true,note:"Spanish deal community.",risk:"Verify France delivery and expiry.",url:siteSearch("chollometro.com")},
    {id:"hotukdeals",name:"HotUKDeals",country:"UK deals",type:"deals",trust:2,categories:["deals", "all", "tech"],direct:true,note:"UK deal community.",risk:"Post-Brexit VAT/duty/returns can erase savings.",url:siteSearch("hotukdeals.com")},
    {id:"camel",name:"camelcamelcamel",country:"Amazon history",type:"deals",trust:4,categories:["deals", "tech", "all"],direct:true,note:"Free Amazon price history and alerts.",risk:"History only; seller/condition still matter.",url:siteSearch("camelcamelcamel.com")},
    {id:"keepa",name:"Keepa (free)",country:"Amazon history",type:"deals",trust:4,categories:["deals", "tech", "all"],direct:true,note:"Amazon price graphs/alerts; free tier enough for checks.",risk:"Extension privacy; website is enough.",url:siteSearch("keepa.com")},
    {id:"isthereanydeal",name:"IsThereAnyDeal",country:"PC games",type:"deals",trust:4,categories:["games", "deals"],direct:true,note:"Authorised PC game stores, history and alerts.",risk:"Region/platform and refund-after-reveal limits.",url:siteSearch("isthereanydeal.com")},
    {id:"ggdeals",name:"GG.deals (official tab)",country:"PC games",type:"deals",trust:3,categories:["games", "deals"],direct:true,note:"Game deals separating official stores and keyshops.",risk:"Use official stores by default; keyshop risk.",url:siteSearch("gg.deals")},
    {id:"dekudeals",name:"Deku Deals",country:"Console games",type:"deals",trust:3,categories:["games", "deals"],direct:true,note:"Switch/PlayStation/Xbox deal tracking.",risk:"Account region/currency.",url:siteSearch("dekudeals.com")},
    {id:"steamdb",name:"SteamDB",country:"Steam history",type:"deals",trust:4,categories:["games", "deals"],direct:true,note:"Steam price history, not affiliated with Valve.",risk:"Steam only, no cross-store comparison.",url:siteSearch("steamdb.info")},
    {id:"stackry",name:"Stackry (US forwarder)",country:"USA \u2192 world agent",type:"agent",trust:3,categories:["all", "fashion", "tech"],direct:false,note:"US receiving/consolidation, New Hampshire address.",risk:"US\u2192FR freight plus French VAT is the real cost.",url:siteSearch("stackry.com")},
    {id:"forward2me",name:"forward2me",country:"US/UK/DE/Japan agent",type:"agent",trust:3,categories:["all", "fashion", "tech"],direct:false,note:"Multi-country forwarding addresses and consolidation.",risk:"UK is non-EU; service/freight fees.",url:siteSearch("forward2me.com")},
    {id:"shipito",name:"Shipito (warning)",country:"US/EU/Japan agent",type:"agent",trust:2,categories:["all"],direct:false,note:"Forwarding with limited free storage.",risk:"Tax-free Oregon address is Premium; California taxed.",url:siteSearch("shipito.com")},
    {id:"myus",name:"MyUS (warning)",country:"USA \u2192 world agent",type:"agent",trust:2,categories:["all"],direct:false,note:"Historic US forwarder.",risk:"Premium/storage and Florida tax often lose for one buy.",url:siteSearch("myus.com")},
    {id:"colisexpat",name:"ColisExpat",country:"FR/ES/DE/IT/UK/US agent",type:"agent",trust:3,categories:["all", "fashion", "tech"],direct:false,note:"Forwarding addresses for stores not shipping to France.",risk:"Standard/consolidation fees plus non-EU customs.",url:siteSearch("colisexpat.com")},
    {id:"upway",name:"Upway",country:"France / EU",type:"refurbished",trust:4,categories:["ebike", "refurbished", "sport"],direct:true,note:"Refurbished e-bikes, battery threshold and warranty.",risk:"Paid delivery/return and mileage refusal terms.",url:siteSearch("upway.fr")},
    {id:"bike24",name:"Bike24",country:"Germany \u2192 France",type:"specialist",trust:4,categories:["ebike", "sport"],direct:true,note:"Bikes/parts with France delivery.",risk:"Frame size, battery/charger norm, German returns.",url:siteSearch("bike24.fr")},
    {id:"ebike24",name:"eBike24",country:"Germany / EU",type:"specialist",trust:3,categories:["ebike", "sport"],direct:true,note:"E-bikes and parts specialist.",risk:"Complete-bike freight and local service.",url:siteSearch("ebike24.com")},
    {id:"hobbyking",name:"HobbyKing",country:"EU warehouse / global",type:"specialist",trust:3,categories:["hobby", "rc", "tech"],direct:true,note:"RC/drone with EU warehouse offers.",risk:"Do not mix warehouses; LiPo transport and tax wording.",url:siteSearch("hobbyking.com")},
    {id:"vidaxl",name:"vidaXL",country:"Europe",type:"specialist",trust:2,categories:["home", "garden"],direct:true,note:"Low-price home/garden catalogue.",risk:"Quality/finish and bulky return cost.",url:siteSearch("vidaxl.fr")},
    {id:"sklum",name:"Sklum",country:"Spain / EU",type:"specialist",trust:2,categories:["home", "fashion"],direct:true,note:"Low-price design furniture.",risk:"Delays, service and returns are weak points.",url:siteSearch("sklum.com")},
    {id:"beliani",name:"Beliani",country:"France / EU",type:"specialist",trust:3,categories:["home"],direct:true,note:"Furniture direct and via marketplaces.",risk:"Compare direct vs marketplace and return freight.",url:siteSearch("beliani.fr")},
    {id:"miin",name:"Miin Cosmetics",country:"Spain / EU",type:"specialist",trust:4,categories:["beauty"],direct:true,note:"EU K-beauty with VAT included and faster delivery.",risk:"Opened-product returns limited.",url:siteSearch("miin-cosmetics.fr")},
    {id:"alltricks",name:"Alltricks",country:"France",type:"specialist",trust:4,categories:["sport", "ebike", "outdoor"],direct:true,note:"Bike/run/outdoor plus used offers.",risk:"Return label/refund timing by case.",url:siteSearch("alltricks.fr")},
    {id:"ekosport",name:"Ekosport",country:"France",type:"specialist",trust:3,categories:["sport", "outdoor"],direct:true,note:"Mountain/ski specialist.",risk:"Shipping/return label thresholds.",url:siteSearch("ekosport.fr")},
    {id:"snowleader",name:"Snowleader",country:"France",type:"specialist",trust:4,categories:["sport", "outdoor"],direct:true,note:"Mountain/ski specialist with long returns.",risk:"Return label deduction; size risk.",url:siteSearch("snowleader.com")},
    {id:"autodoc",name:"Autodoc",country:"Germany / EU",type:"specialist",trust:3,categories:["auto", "parts"],direct:true,note:"Huge car-parts catalogue and price floor.",risk:"OEM reference, paid options, cross-border returns.",url:siteSearch("autodoc.fr")},
    {id:"oscaro",name:"Oscaro",country:"France",type:"specialist",trust:3,categories:["auto", "parts"],direct:true,note:"French car-parts specialist.",risk:"Compatibility and return options.",url:siteSearch("oscaro.com")},
    {id:"misterauto",name:"Mister Auto",country:"France",type:"specialist",trust:3,categories:["auto", "parts"],direct:true,note:"French car-parts specialist.",risk:"Compatibility and paid serenity options.",url:siteSearch("mister-auto.com")},
    {id:"fcmoto",name:"FC-Moto",country:"Germany \u2192 France",type:"specialist",trust:3,categories:["moto", "sport"],direct:true,note:"Motorcycle gear shipping to France/EU.",risk:"Helmet/glove sizing and buyer-paid returns.",url:siteSearch("fc-moto.de")},
    {id:"motocard",name:"Motocard",country:"Spain / EU",type:"specialist",trust:3,categories:["moto", "sport"],direct:true,note:"Motorcycle helmets/gear catalogue.",risk:"Cross-border return cost and sizing.",url:siteSearch("motocard.com")},
    {id:"recyclivre",name:"Recyclivre",country:"France",type:"used",trust:4,categories:["used", "books"],direct:true,note:"Checked used books in France.",risk:"Use ISBN to avoid wrong edition/language.",url:siteSearch("recyclivre.com")},
    {id:"labourseauxlivres",name:"La Bourse aux Livres",country:"France",type:"used",trust:3,categories:["used", "books"],direct:true,note:"Used books marketplace.",risk:"Edition, language and condition.",url:siteSearch("labourseauxlivres.fr")},
    {id:"abebooks",name:"AbeBooks",country:"Global booksellers",type:"used",trust:3,categories:["used", "books", "collectibles"],direct:true,note:"Bookseller marketplace for out-of-print finds.",risk:"Per-seller shipping/country/condition.",url:siteSearch("abebooks.fr")},
    {id:"fanatical",name:"Fanatical",country:"PC games",type:"specialist",trust:4,categories:["games"],direct:true,note:"Authorised game-key bundles/store.",risk:"Region/platform; refund only if key unrevealed.",url:siteSearch("fanatical.com")},
    {id:"greenmangaming",name:"Green Man Gaming",country:"PC games",type:"specialist",trust:4,categories:["games"],direct:true,note:"Authorised PC game store.",risk:"Region/platform and refund limits.",url:siteSearch("greenmangaming.com")},
    {id:"humble",name:"Humble Store",country:"PC games",type:"specialist",trust:4,categories:["games"],direct:true,note:"Authorised games and bundles.",risk:"Bundle value depends on games you actually want.",url:siteSearch("humblebundle.com")},
    {id:"gog",name:"GOG",country:"PC games",type:"specialist",trust:4,categories:["games"],direct:true,note:"DRM-free PC games store.",risk:"Catalogue/region and refund policy.",url:siteSearch("gog.com")},
    {id:"gamesplanet",name:"Gamesplanet",country:"PC games",type:"specialist",trust:4,categories:["games"],direct:true,note:"Authorised PC game store with EU presence.",risk:"Region/platform activation.",url:siteSearch("gamesplanet.com")},
    {id:"instantgaming",name:"Instant Gaming (grey warning)",country:"PC games",type:"specialist",trust:2,categories:["games"],direct:true,note:"Direct key seller with grey sourcing concerns.",risk:"Compare authorised stores first; region/revocation risk.",url:siteSearch("instant-gaming.com")}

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
    return STORES.map(store => ({...store,risk:store.risk || 'Verify seller, exact variant, ships-from country, tax wording, delivery and return address at checkout.',url:store.url(q,dest),query:q}));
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
    {title:'Use the seller-country comparator as a price floor',tag:'source',body:'Geizhals for DE/AT, Ceneo for PL, Heureka for CZ, Skroutz for GR, Tweakers for NL, Trovaprezzi for IT. Even when that merchant will not ship to you, it reveals the real floor price and the seller name to hunt elsewhere.',risk:'A benchmark price is not a deliverable offer until shipping, tax and returns are proven.'},
    {title:'Compare Amazon EU domains by ASIN',tag:'source',body:'Check the same ASIN on amazon.de/.es/.it/.be/.nl/.pl/.se with delivery to your address. Compare VAT-adjusted checkout, return label, keyboard language, plug and warranty — not the displayed price alone.',risk:'Marketplace seller and ships-from country can change tax and returns.'},
    {title:'Check used, refurbished and outlet before obscure new',tag:'source',body:'Leboncoin, Vinted, Back Market, refurbed, Fnac/Darty 2nde Vie, Veepee, Dealabs and category refurbishers often beat a no-name import after returns and warranty.',risk:'Grade, battery, accessories and buyer-protection window decide.'},
    {title:'Auctions: bid the landed total, not the hammer price',tag:'fees',body:'Catawiki, Agorastore, Enchères du Domaine and industrial auctions add buyer fees, VAT, pickup, dismantling and as-is risk. Set your maximum from the landed total backwards.',risk:'No withdrawal or warranty in many public/industrial sales.'},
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
