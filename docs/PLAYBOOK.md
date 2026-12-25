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
