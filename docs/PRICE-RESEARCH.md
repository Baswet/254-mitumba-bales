# Indicative prices: how they were worked out

Read on 25 December 2026. 41 bales carry the price the business posted. 19 had no current price, so the website shows an **indicative** one, always with that word next to it, in the basket and in the WhatsApp message. The business has not confirmed these 19 figures.

Method: find the same kind of bale at Kenyan wholesalers, compare pieces and weight, then set a rounded figure inside the range. No supplier's price is presented as ours. Discounts and crossed-out prices are never used.

Sources: [mitumbabales.com](https://www.mitumbabales.com/) (73 listings), [janomaxbales.com](https://www.janomaxbales.com/) (150 listings), [apparelmitumbabales.co.ke](https://apparelmitumbabales.co.ke/) (usual 45 kg bale). [styled.ke/marketplace](https://www.styled.ke/marketplace) listed no bales. Their photographs and videos were not used.

The listings behind each figure are in the `basis` line of `assets/js/data/market.js`. To confirm a price, type it in the bale editor (`Campaign manager.cmd`, then "Bales and prices"); the word "Indicative" goes away by itself.

## Items in each bale
Every card, bale page, basket line and WhatsApp order says how many items are in one bale (`assets/js/lib/quantity.js`). Counts the business posted without "about" show as they are ("60 pieces"). The rest are marked: "Approximately", "Typically 70–100" or "Quantity varies by bale".
Two were missing and were estimated on 26 December 2026: socks, about 800 pairs ([Gikomba listing](https://jiji.co.ke/gikomba/childrens-clothing/socks-mitumba-bale-qenQYcl9KavqmIeeSvzlcW6f.html)); household, 60 to 120 pieces, from sheets and curtains per bale ([price list](https://venasnews.co.ke/2019/06/13/mitumba-bale-price-list-in-kenya/), [Janomax](https://www.janomaxbales.com/jmproducts)).
To enter a real count: bale editor, "Items in one bale".
