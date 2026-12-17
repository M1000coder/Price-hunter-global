# Sources and research notes

Checked 2026-12-17.

## Coverage

- Initial build: 10 web queries on TikTok/e-commerce hacks, Chinese marketplaces, lesser-known stores, comparison tools, Google Lens, sale calendars, Chrome extension docs, EU/France customs and free FX APIs.
- Chinese-sites update requested from TikTok leads: **26 additional web queries** in French, English and Spanish, including `site:tiktok.com` searches, agent/Weidian/Xianyu/Pinduoduo/Tmall searches, and official/independent verification for Tmall, Weidian, Pinduoduo, Xianyu/Goofish, Yiwugo, TVC-Mall, ROMWE, PatPat, Wish, Gearbest, Superbuy and Sugargoo.
- Total documented coverage: **36 web queries**.
- Only indexed titles, descriptions, captions, snippets and guide/policy pages were read. **No TikTok, YouTube or Instagram video is claimed as watched in full.**
- Repeated names in indexed TikTok material included Taobao, 1688, Tmall, Pinduoduo and PatPat, plus Chinese keywords, photo search, supplier verification, negotiation, warehouse consolidation and shopping agents. Much of that material is agent advertising or counterfeit-adjacent “spreadsheet” content, so it was used as leads only, never as proof.

## Added in the Chinese-sites update

| Source | France/EU route | Payment / returns | Price and risk reality |
|---|---|---|---|
| Tmall mainland | Agent normally required | Domestic checkout/payment; domestic seller return terms | Official-brand B2C inside China. **Tmall Global is mainly imports into China**, not a simple overseas checkout. |
| Weidian | Agent required | Domestic payment through agent; seller-dependent returns | Niche independent sellers; high counterfeit risk on branded/streetwear listings. |
| Pinduoduo | Agent normally required | Chinese domestic payment/shipping; export returns usually uneconomic | Very low domestic/group prices; Temu is the separate international platform. Quality and variant risk vary sharply. |
| Xianyu / Goofish | Agent required | Domestic payment through agent; individual sellers, often no returns | Useful for used/discontinued/open-box finds; condition and authenticity need QC photos. Never pay outside the protected flow. |
| Yiwugo | Supplier confirmation or Yiwu agent | Negotiated supplier terms; inspection before shipment rather than consumer returns | Official Yiwu market directory. Displayed prices are references; MOQ, packing, inspection and freight decide. |
| TVC-Mall | Direct international checkout | Card/PayPal options may be offered; published DOA/warranty process, return costs can apply | Shenzhen wholesale accessories. Shipping often exceeds the item price, so small orders rarely win. |
| ROMWE | Direct checkout where served | Card/PayPal by country; return window, label fee and exclusions vary | Fast fashion; sizing, fabric, colour and quality are the main risks. |
| PatPat | Direct international checkout | Cards/PayPal/regional options may be offered; eligible returns commonly 30 days after delivery | Kids/family niche. Sizing, thin fabric, late parcels and variant-price traps recur in reviews. |
| Wish | Direct checkout where available | Platform payment; return window and return-shipping responsibility vary | Included only with a **low-trust warning**: long delivery and quality/safety/counterfeit history. Avoid regulated goods. |
| Superbuy | Shopping agent, not a store | International payment/FX + domestic shipping + any platform fee + freight; domestic return help before export | QC photos, 90-day storage and consolidation. “No service fee” excludes freight, tax routes, packing, insurance and FX. |
| Sugargoo | Shopping agent, not a store | Card options may be offered; compare FX, packing, options and freight; return help before export | QC photos, storage and consolidation. Zero-service-fee claims do not make shipping or taxes free. |

Stable public search routes use Google `site:` searches where a marketplace search URL pattern was not verified, rather than guessing paths.

## Excluded, and why

- **Gearbest** — closed/offline since September 2021 after parent-company bankruptcy; old TikTok/listicle recommendations are obsolete.
- **Pandabuy** — shut down after April 2024 counterfeit-related raids and a major data leak; “Pandabuy is back” sites are treated as unrelated/high risk.
- **Zaful** — still online in checks, but former operating-company bankruptcy reporting and poor independent review evidence make it not worth adding now.
- **ChicMe** — direct fashion site, but return/support complaints and weak evidence.
- **CJ Dropshipping and similar dropshipping suppliers** — markup/fulfilment model, not a cheapest-consumer route.
- **Yupoo seller albums/spreadsheets** — heavily counterfeit/replica-oriented.
- **Douyin/Xiaohongshu shopping** — domestic social commerce with no stable public product-search route for France/EU.
- **Tmall Global as an overseas route** — misleading for this use; principally cross-border imports for consumers in China.
- Scams, fake coupons, stolen codes, fake reviews/accounts, counterfeit/replica sourcing, customs/tax evasion, under-declaration, protected scraping and automatic buying.

## Key sources

- French Customs, online buying advice and EU e-commerce measures: VAT from the first euro, €150 threshold history, temporary €3 flat duty and €2 handling per item in 2026. https://www.douane.gouv.fr/fiche/mesures-e-commerce-europeennes and https://www.douane.gouv.fr/demarche/vous-achetez-sur-internet
- European Commission IOSS news: VAT collected at checkout where IOSS applies; threshold reform context. https://taxation-customs.ec.europa.eu/news/commission-welcomes-council-agreement-removing-eur150-threshold-vat-import-one-stop-shop-2026-11-09_en
- Frankfurter free exchange-rate API: no key, reference rates, self-hostable. https://frankfurter.dev/
- Google Lens in Chrome help: right-click image/page search and shopping use. https://support.google.com/chrome/answer/15086890?hl=en-ae
- Chrome contextMenus reference for the extension. https://developer.chrome.com/docs/extensions/mv2/reference/contextMenus
- Superbuy official guidance: QC photos, 90-day free storage, consolidation and international delivery limits. https://www.superbuy.com/en/page/guide/transportagent/
- Superbuy EU tax/handling route notice: route-specific EU fees and recipient-paid customs possibilities. https://www.superbuy.com/en/page/notice/?id=792383
- Sugargoo shipping-estimation guide, including France route examples and estimate-vs-final-cost warning. https://blog.sugargoo.com/estimate-international-shipping-costs-sugargoo/
- Sugargoo Xianyu cost guide: no direct international shipping assumption; total = item + domestic shipping + freight + options + insurance + possible import charges. https://blog.sugargoo.com/xianyu-international-shipping-cost/
- TVC-Mall official returns/warranty page: 30-day DOA process, one-year warranty scope and return-shipping responsibility. https://www.tvcmall.com/return
- ROMWE official payment page. https://www.romwe.com/How-to-Pay-a-518.html
- ROMWE return policy example; terms vary by country. https://m.romwe.com/uk/Return-Policy-a-281.html
- PatPat company-published legitimacy/shipping/returns guide, treated as an interested-party source and cross-checked against app/review evidence. https://www.patpat.com/blogs/inside-patpat/is-patpat-legit
- Wish official return policy. https://cs-help.wish.com/hc/en-us/articles/360026832613-What-is-Wish-s-return-policy
- Wish merchant guidance on EU withdrawal and conformity rights. https://merchantfaq.wish.com/hc/en-us/articles/1260800324169-Consumer-Rights-in-Europe
- Marketplace and agent comparisons for AliExpress/Temu/Taobao/1688/DHgate/Banggood/Geekbuying and agent economics: domestic Chinese prices can be lower, but agent, freight, FX and tax decide landed cost.
- Price-comparison tool comparisons: Google Shopping for discovery, idealo/PriceRunner regionally, camelcamelcamel/Keepa for Amazon history.
- Consumer-safety reporting: unsafe/counterfeit products remain a marketplace risk; verify Safety Gate, certification and responsible operator for regulated goods.

## Obscure-sites update (before first publication)

Requested explicitly: find every legitimate lesser-known place where the same item can be cheaper, not only famous marketplaces.

- **90 additional web queries** in three passes: China/Asia obscure sites, Europe/world local-used-refurbished-outlet-auction sources, and comparators/agents/category specialists plus indexed TikTok/forum methods.
- Total documented coverage: **126 web queries**. Indexed titles, captions, snippets, guides and official policy pages only; **no TikTok/YouTube/Instagram/Facebook video is claimed as watched in full**.
- Sources grew from **35 to 154**. Added routes include Joybuy, TradingShenzhen, Giztop, LCSC/JLCPCB, PandaHall, YesStyle, Olive Young Global, Gmarket Global, Chinagoods, Buyee, ZenMarket, Neokyo, FROM JAPAN, Suruga-ya, Mandarake, AmiAmi, HobbyLink Japan, Delivered Korea, Paysable, IndiaMART, EC21, Shopee Taiwan/Ruten, Shopee Southeast Asia and Tokopedia as agent/discovery routes; Cdiscount, Kaufland, Allegro, Galaxus, ManoMano, Rue du Commerce, OnBuy, Fruugo, Leboncoin, Vinted, Vestiaire Collective, Chrono24, Back Market, refurbed, Recommerce, CertiDeal, Swappie, rebuy, Fnac/Darty 2nde Vie, Murfy, momox, Veepee, Showroomprivé, Zalando Privé, Private Sport Shop, BestSecret and Otrium; Conrad, Reichelt, Pollin, Varusteleka, TME, Catawiki, Agorastore, Enchères du Domaine, Surplex, Troostwijk and Auctelia; Geizhals, Kelkoo, LeGuide, leDénicheur, billiger.de, Tweakers, Kieskeurig, Beslist, Ceneo, Heureka, Skroutz, Trovaprezzi, Prisjakt, Toppreise, Dealabs, mydealz, Chollometro, HotUKDeals, camelcamelcamel, Keepa, IsThereAnyDeal, GG.deals, Deku Deals and SteamDB; Stackry, forward2me, Shipito, MyUS and ColisExpat; and specialists Upway, Bike24, eBike24, HobbyKing, vidaXL, Sklum, Beliani, Miin, Alltricks, Ekosport, Snowleader, Autodoc, Oscaro, Mister Auto, FC-Moto, Motocard, Recyclivre, La Bourse aux Livres, AbeBooks, Fanatical, Green Man Gaming, Humble, GOG, Gamesplanet and Instant Gaming with a grey-sourcing warning.
- Every added source carries a trust base, direct-vs-agent route and a risk note in the directory. Stable Google `site:` searches are used where an internal search path was not verified.
- Discovery-only honesty: Allegro, Shopee/Tokopedia, IndiaMART/EC21 and some comparators prove a price floor or seller name; they do not prove France delivery until checkout or an agent quote does.
- New exclusions: Rakuten France/PriceMinister (closed 2026-09-30), ePrice for France delivery, Wallapop direct-to-France, bol.com/eMAG/OLX/Skroutz as direct France routes, MediaMarkt/Saturn outlet as a France route, MUSINSA Global and Stylevana for France until a France store is verified, TradeIndia, KakoBuy/CNFans/CSSBuy/Mulebuy/ACBuy as China agents for now, G2A/Kinguin/Eneba key marketplaces as recommendations, Temu creator “0€” referral codes as universal coupons, fake liquidation shops, and Wiggle/Chain Reaction legacy recommendations.
- Method kept from indexed TikTok/forum material: compare Amazon EU domains by ASIN with VAT/returns/keyboard/plug checks, use the seller-country comparator as price floor, search in the catalogue language, exact identifier first (SKU/EAN/OEM/ISBN/Wh/part suffix), used/refurbished/outlet before obscure new, and agent only if the gap survives freight.
