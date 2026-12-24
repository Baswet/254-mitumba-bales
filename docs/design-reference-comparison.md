# Reference comparison

> This describes the first version, which used drawn bales. The photo-led redesign is in [frontend-research-december-2026.md](frontend-research-december-2026.md).

Each row pairs a saved Pinterest reference (see `design-references/README.md` for the links; the images are local only) with the implementation screenshot in `docs/screenshots/`. Side-by-side images are in `design-references/comparisons/` on the research machine.

The main difference everywhere: the references use fashion photography and the implementation uses **drawn bale illustrations**, because no business photographs have permission to be used yet (see `docs/research-inventory.md`). The layouts are built so that real photos drop into the same 4:5 frames.

## 01: Colourful homepage (AFTERGLOW) → `home-1440.jpg`
Source: https://www.pinterest.com/pin/936889528754295565/ · Section: homepage

| Feature reproduced | Implementation |
|---|---|
| Thin violet announcement bar | `.topbar` in violet with yellow ✱ separators |
| Lilac hero panel; heavy black stacked headline; final line in a violet italic serif | "YOUR NEXT **BEST BALE** *starts here.*" in Archivo 900 + Instrument Serif italic |
| Pink asterisk shape, violet blob, round "NEW COLLECTION" sticker | Pink asterisk, violet blob, yellow blob, rotating "New bales · Dec 2026" sticker |
| Dark pill button | `btn--dark` with arrow, plus WhatsApp and Explore buttons as the brief asks |
| Icon strip of three benefits under the hero | Four-item strip (sold by the bale, bale videos, WhatsApp ordering, location) |
| "NEW IN / FRESH *ARRIVALS.*" copy left, product tiles right | Same split; the right side is a scrollable rail of new bales |
| "Find your *vibe*" coloured mood tiles | Colour-coded category tiles with garment shapes |
| Purple "STYLE ISN'T A SET OF RULES. *Break them.*" band with a lime swoosh | Purple "EVERY BALE HAS A VIDEO. *Watch it first.*" band with a lime swoosh |
| Purple footer with italic tagline | Purple footer, "Wholesale mitumba bales *straight from Gikomba.*" |

Corrections made after comparing: the lime swoosh first covered the eyebrow text, so it moved to the bottom-left. The hero's main card price tag was hidden under the right card, so the tag now stacks within the left 62% of the card.
Remaining difference: no people photography; mood tiles use garment shapes, not photos.

## 02: Premium homepage structure (VELORA) → `home-1280.jpg`
Source: https://www.pinterest.com/pin/1148980923713779317/ · Section: header, categories, promo row

| Feature reproduced | Implementation |
|---|---|
| Logo · centre nav · search · icons header | Same order; search is a large pill as the brief asks |
| Category row | Category strip on Shop/Category pages; tiles on the homepage |
| Three side-by-side promo banners in different colours | Yellow / green / ink trio (Kids & babylight, Sneakers by the pair, Creme grade) |
| Product cards: image, name, price, black "Add to Cart" | Cards with a dark "View bale" button, a pink "Add" button and a WhatsApp button |

Correction made: the category tiles first left an orphan tile in a 2+4+1 layout. They now sit 3 + 4 on desktop and 1 + 2×3 on mobile.

## 04: Product page (ASTRO) → `product-1440.jpg`, `product-1280.jpg`, `product-390.jpg`
Source: https://www.pinterest.com/pin/1112529914223354162/ · Section: product details

| Feature reproduced | Implementation |
|---|---|
| Three columns: title and price left, big product image centre, options and purchase right | `.pdp__grid--3` at ≥1281px: info, gallery, order panel |
| Huge uppercase title with the last word in the accent colour ("ARMOR **II**") | "CREME LADIES JEANS **BALE**" with the last word in the category's deep colour |
| Thumbnails of other views | Thumbnail row under the main image, plus a video thumbnail |
| Big orange "ADD TO BAG" pill | Big pink "Add to basket" pill plus a green "Order on WhatsApp" pill |
| Feature cards row below | "What's in this bale" and "Ordering this bale" panels |

Corrections made: the order panel overflowed its card at 1440px (quantity and button row), so the row was made shrinkable and the button allowed to wrap. An odd spec cell left an empty grey square, so the last odd cell now spans both columns. Video-count pills collided with the category icon on cards, so the icon badge now appears only on hero art.

## 05: Marketplace grid and basket panel (Shopora) → `shop-1440.jpg`
Source: https://www.pinterest.com/pin/139259813454551635/ · Section: catalogue and basket

| Feature reproduced | Implementation |
|---|---|
| Dense grid of white product cards with price and an action button | Catalogue grid (auto-fill, 240px minimum) |
| Left vertical navigation column | Left filter sidebar with collapsible groups and counts |
| Basket panel with thumbnails and − / + steppers and a subtotal | Slide-in basket drawer with the same structure; full basket page |

Correction made: on category pages the filter counts first came from the whole catalogue. They are now scoped to the category, and empty categories hide the filters.

## 06: Mobile shop (UrbanFit) → `home-390.jpg`, `shop-390.jpg`, `product-390.jpg`
Source: https://www.pinterest.com/pin/266064290483300912/ · Section: mobile layouts

| Feature reproduced | Implementation |
|---|---|
| Hamburger · logo · bag icon; full-width search pill under the header | Same |
| Category chips | Horizontal category strip |
| Bottom navigation bar | Home · Shop · Search · Basket · WhatsApp |
| Product page: big image, thumbnail row, two big actions | Same, plus a sticky price + Add + Order bar |

Corrections made: the mobile homepage was 12,672px tall, so the featured and popular grids became swipe rails (now about 9,900px). The bottom bar was leaking into tablet widths without page padding, so it now shows only at ≤760px. Hero tags clipped prices at 390px, so they now stack.

## 08: Oversized-type sale banner → homepage promo band
Source: https://www.pinterest.com/pin/718957527996008350/ · Section: promotional

Reproduced: a colour block with enormous dark display type behind the content ("254"), next to a contrasting panel.
Correction made: the first version hid the "254" completely behind the bale cards. The cards were shrunk and moved down so the type reads.
Not reproduced: the "60% OFF" offer itself. The business has published no promotion, so none is shown.

## 03 and 07
Used only for colour mood (warm colour blocking; purple mobile palette). No section copies their layout.
