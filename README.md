# Price Hunter Global

![Price Hunter Global hero](assets/hero.svg)

**Problem:** a TikTok/Instagram product can be the same factory item sold on AliExpress, Temu, Taobao or 1688 with a huge markup — but the cheapest sticker price often loses after shipping, VAT, duty, handling, FX fees and returns.

**Result:** type the product once, launch optimized searches across Google, 154 sources worldwide — including obscure local marketplaces, used/refurbished, outlets, auctions, category specialists, comparators, deal communities and agents, paste the offers you find, and rank them by **true landed cost + trust score**.

**Try it:** open `index.html`, or deploy this repo with GitHub Pages (Settings → Pages → `main` / root). The top **Connect Google in 1 click** wizard tests Google Shopping/Web/Lens, generates a drag-and-drop bookmarklet and Chrome `cheap` keyword, guides the optional extension, installs the PWA and imports shared product text. No Google account, password or OAuth; no scraping or automatic buying.

## What it does

- **Search launcher (154 sources):** Google/idealo/PriceRunner plus obscure routes most people never check — Joybuy, TradingShenzhen, LCSC, PandaHall, YesStyle, Olive Young, Gmarket, Buyee/ZenMarket/Neokyo, Suruga-ya, Mandarake, AmiAmi, IndiaMART/EC21, Cdiscount, Kaufland, Allegro, Galaxus, Leboncoin, Vinted, Back Market/refurbed/Recommerce/CertiDeal, Fnac/Darty 2nde Vie, Veepee/Showroomprivé, Conrad/Reichelt/Pollin/Varusteleka, Catawiki/Agorastore/Enchères du Domaine, Geizhals/Kelkoo/Ceneo/Heureka/Skroutz/Tweakers, Dealabs/mydealz, camelcamelcamel/Keepa, Japan/Korea/US/EU agents and forwarders, plus category specialists for components, e-bikes, RC, home, beauty, sport, auto/moto, books and games. The original China set remains: AliExpress, Temu, DHgate, Banggood, Geekbuying, Tomtop, Cafago, LightInTheBox, MiniInTheBox, DressLily, SHEIN, Joom, ROMWE, PatPat, Wish (low-trust warning), Taobao, 1688, JD, Tmall mainland, Weidian, Pinduoduo, Xianyu/Goofish, Yiwugo/Chinagoods, TVC-Mall, Alibaba, Made-in-China, Global Sources, Superbuy and Sugargoo.
- **Smart query variants:** exact product, manufacturer/SKU, English specs, French specs, Chinese factory terms, no-brand generic, used/open-box and wholesale.
- **Image-search workflow:** screenshot → crop → Google Lens / marketplace image search → exact model → compare.
- **Landed-cost comparator:** price, quantity, shipping, coupons, cashback, currency conversion, VAT/sales tax, duty, EU handling, carrier fee, FX/payment fees, unit cost and budget alerts.
- **Trust score:** seller rating, review volume, returns, delivery, exact-variant confirmation, tax clarity, EU origin and suspiciously low outliers.
- **Store directory:** country, category, direct checkout vs agent required, payment, returns, counterfeit/scam risk and what to verify. TikTok-famous domestic sites are labelled honestly instead of presented as one-click France/EU checkout.
- **Legal playbook:** reverse image, factory name, exact variant, coupon layers, filler math, Choice/EU warehouse, sale timing, price history, consolidation, cashback, low-FX payment, returns and safety.
- **Google setup wizard:** local 0/6 → 6/6 status, one-click Google Shopping/Web/Lens tests, auto-generated drag-and-drop bookmarklet, copyable Chrome `cheap` keyword, guided Chrome/Edge extension, PWA install/share target and paste-to-import product text. This is search/extension connection, not Google-account access.
- **Import/export:** offers in JSON/CSV, stored only in your browser.

## Quick start

1. Open the deployed app and complete the **Connect Google** panel at the top (2 minutes, no password).
2. Type product + brand/model/SKU if known, choose destination and category.
3. Open Google Shopping, AliExpress, Temu and one EU/local option first.
4. On each listing, select the **exact variant** and note price, shipping, tax wording, seller rating, reviews, returns and delivery.
5. Add offers to the comparator. Buy only if the cheapest landed offer also passes trust, safety and returns checks.

## France / EU tax estimate

Default France preset: 20% VAT. For non-EU distance sales up to €150 where taxes are **not** included, the estimator adds the temporary **€3 flat duty + €2 handling per item type** in force in 2026, plus VAT and any carrier fee you enter. Above €150 it uses your editable duty rate + handling + VAT. If checkout says taxes included, tick that box and verify the wording. This is an estimate, not tax advice; rules and carrier fees change.

## Honest limits

- Marketplaces do not offer one free universal live-price API for this use, and protected scraping is excluded. The app launches searches and compares offers you paste/import.
- Taobao/1688/JD/Tmall mainland/Weidian/Pinduoduo/Xianyu are China-domestic first: lower listed prices can disappear after agent fee, domestic shipping, QC, international freight, FX spread and taxes. Tmall Global mainly serves imports into China; it is not a magic overseas checkout.
- Superbuy/Sugargoo are agents, not stores. A “0% service fee” claim never includes the whole freight, packing, insurance, FX and tax stack.
- Wish is included only as a low-trust comparison. Gearbest, Pandabuy, Rakuten France/PriceMinister and Wiggle/Chain Reaction are excluded because old recommendations point to closed services; lookalike “back online” sites are treated as high risk. Allegro, Shopee/Tokopedia and some B2B directories are discovery/benchmark routes unless a seller/agent proves France delivery at checkout.
- A low price never proves authenticity or safety. Avoid counterfeit/replica goods and verify chargers, batteries, toys, cosmetics and children’s products carefully.
- FX refresh uses the free no-key Frankfurter reference-rate API; your card/marketplace rate may differ.

## Repository map

- `index.html`, `styles.css`, `app.js`, `core.js` — the usable web app.
- `extension/` — guided Chrome/Edge Manifest V3 right-click extension.
- `manifest.webmanifest`, `service-worker.js` — installable PWA, offline app shell and Web Share Target.
- `docs/GOOGLE_CONNECT.md` — beginner Google/bookmarklet/keyword/extension/PWA guide and troubleshooting.
- `docs/` — sources, customs/tax notes, store directory logic, safety and playbook.
- `examples/` — sample offers JSON/CSV.
- `tests/` — Node tests for tax, conversion, ranking, trust and CSV.
- `assets/` — hero/social visuals generated locally.

## Development

```bash
node --check core.js && node --check app.js
node tests/test_core.js
python3 -m http.server 8000
```

MIT licensed. Free-first: no paid API, no account, no tracking, no affiliate requirement.
