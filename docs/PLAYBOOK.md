# Legal cheaper-buying playbook

1. Reverse-image the ad with Google Lens and marketplace image search.
2. Find manufacturer + model/SKU from labels, manuals and dimensions.
3. Select exact variant before comparing any price.
4. Compare landed cost: goods + shipping + VAT/duty/handling + carrier + FX/payment − coupons/cashback.
5. Stack only official store/platform coupons and eligible coins/points; compare final checkout totals.
6. Use Choice/local/EU warehouse filters when returns and speed matter.
7. Prepare carts before Anniversary Sale, 11.11, Black Friday and monthly Choice events; verify with price history.
8. Track history with idealo/PriceRunner in Europe and camelcamelcamel/Keepa for Amazon.
9. For Taobao/1688/Tmall/Weidian/Pinduoduo/Xianyu, price the full agent stack: item, domestic shipping, service/platform fee, QC, consolidation, repacking, international freight, FX spread, duty/VAT. Compare at least two agents; “0% service fee” is not the total.
10. Treat old TikTok lists as leads, not proof: Gearbest/Pandabuy are closed, Yupoo spreadsheets are replica-oriented, and Tmall Global is mainly imports into China.
10. Consolidate and remove volumetric waste; declare honestly and insure hard-to-replace goods.
11. Add cashback/low-FX payment only after the best base price is found.
12. Price returns and warranty before buying fashion, electronics or bulky goods.

## Comparing multipacks in the offer importer

Suppose you need four brush heads. In the [Estonian HX606 listings](https://priceinfo.ee/search?q=HX606), HX6062/10 is a two-pack and HX6064/10 is a four-pack. Compare two boxes of the first with one of the second.

**Export JSON first** if you have saved offers. Import replaces the list. Save the following as `packs.csv`, choose EUR and use **Import JSON/CSV**. The pack prices are historical examples from Photopoint on 22 August 2026. Shipping is illustrative. Assume tax is included and there are no other fees.

```csv
title,store,origin,currency,price,qty,shipping,taxIncluded
HX6062/10 (2 heads),Example A,EU,EUR,19.50,2,3.00,true
HX6064/10 (4 heads),Example B,EU,EUR,32.99,1,5.00,true
```

- **Cheapest unit** puts A first at €21 per box, including its share of shipping. Here `qty` counts boxes.
- **Cheapest landed** puts B first. Two boxes of A cost 2 × €19.50 + €3 = €42. One box of B costs €32.99 + €5 = €37.99. Both orders contain four heads, so B saves €4.01.

Try changing B's shipping to €9.01 in the CSV and importing it again. The totals tie at €42. Use the shipping charge for the whole order once, and check the pack size and current checkout price before buying.

## Budgeting for replacement toner in France

When comparing different cartridge yields, estimate how many whole cartridges each option requires. At 200 pages per month, the Brother HL-L2400DWE example starts with 2,400 pages per year. [Brother's spec sheet](https://www.brother.eu/-/media/pdf/bbe/products/datasheets/hardware/hl-l2400dwe-datasheet-fr.pdf#page=8) lists about 700 pages for the included toner, leaving 1,700 pages to cover. That requires two TN2510 cartridges (1,200 pages each) or one TN2510XL (3,000 pages). Actual yield varies. Check the full reference on the French product pages for [TN2510 (GTIN 4977766830270)](https://priceinfo.fr/product/brother-tn-2510-toner-cartridge-1-pc-s-original-black-114528977) and [TN2510XL (GTIN 4977766830294)](https://priceinfo.fr/product/brother-tn-2510xl-toner-cartridge-1-pc-s-original-black-114530052).

Select France and EUR, then import these sample offers. Prices and shipping are illustrative and VAT is included. The importer replaces saved offers, so export a backup first if you need them.

```csv
title,store,origin,currency,price,qty,shipping,taxIncluded
TN2510,Example A,EU,EUR,46,2,4,true
TN2510XL,Example B,EU,EUR,91,1,6,true
```

Compare **Cheapest landed** for the cash needed to cover the estimated year's printing. Two standard cartridges cost €96 delivered, while one XL costs €97. If the XL order's shipping falls from €6 to €5, they tie. This compares toner purchases only and does not assign a value to unused capacity at year end.
