# 254 marketplace redesign: report (25 Dec 2026)

Status: finished locally. Not committed, pushed or published.

## Jumia pages inspected
Home, women's fashion, top deals, flash sales, official stores and one product page at 1440 px; home, women's fashion and top deals at 390 px. Captures are in `jumia/` (not in git). Not measured: product cards on the mobile top deals page.
Taken from Jumia: dominant search, slider with side promotions, coloured collection panels with See all, side-scrolling rails that show part of the next card, filter sidebar with a 4-column grid, three-part product page. Not taken: logo, orange, discount badges, ratings, stock bars, countdowns.

## Concepts (`concepts/`)
A marketplace, B editorial, C campaign-led. A was built, with C's hand-held sneakers as the second campaign.

## Design system (`assets/css/market.css`, notes at the top of the file)
- Page paper #faf5ef; panels white, ember #f7451f, cocoa #2a1610, honey; brand colours unchanged.
- Archivo; condensed 800 headings: 34 px section, 44-80 px main campaign, 38-64 px wide banner; 28 px sections on phones.
- Corners: panel 12, card and button 8, badge 4 px. Gaps: 14 between panels, 12 between cards (10 and 8 on phones).

## Homepage order
Campaigns; Shop by category; New arrivals; Bales under KSh 30,000; Jackets banner; Bales with videos; Most watched on TikTok; Kids banner; Featured bales; More bales and Browse all bales; Journey of a bale; Why choose us; How to order; WhatsApp. No bale repeats.

## Banners (edit in `assets/js/data/banners.js`)
Main campaign (3 slides), side promotion (2), full-width collection (4).

## Cards
| Width | Shop card | Per row | Visible in a rail |
|---|---|---|---|
| 1920 | 240x431 | 5 | 5.7 |
| 1440 | 244x434 | 4 | 5.8 |
| 1280 | 213x404 | 4 | 5.8 |
| 1024 | 297x488 | 3 | 4.8 |
| 768 | 218x408 | 3 | 3.7 |
| 430 | 189x372 | 2 | 2.5 |
| 390 | 169x352 | 2 | 2.2 |
| 375 | 162x345 | 2 | 2.1 |
| 320 | 134x317 | 2 | 2 |

Homepage height: 12,896 to 10,182 px at 1440; 15,625 to 11,865 px at 390.

## Tested (Microsoft Edge, headless)
Search, category, grade, price, origin, video, new and with-price filters; reset and removable chips; sorting; show more (36 bales, no duplicates); mobile filter drawer and sort bar; campaign arrows, dots and rotation; rail arrows; card links; basket add, quantity and count; basket page; WhatsApp links; menus; 70 local links; journey gallery by mouse, keys and touch. Ten pages at nine widths: no sideways overflow, no script errors. Automatic accessibility check (WCAG A/AA) on ten pages: clean except three items on About, which are white text over a dark photo the checker cannot see.
Not tested: Safari, Firefox, a physical phone, opening each outside link, TikTok playback.

## Files
New: css/market.css; js/components/banner.js, collection.js; js/data/banners.js; nine `cutouts/ad-*.webp` (cut from 254's own photos).
Changed: all HTML pages (stylesheet link), index, shop, category, best-sellers, new-arrivals; styles.css; layout.js, product-card.js, catalogue-view.js, category-board.js, page-bits.js; pages home, shop, category, product; dist bundles; docs/media-register.csv; tools/build_media.py.
Removed: js/components/featured.js (replaced by collection.js; still in git and in the backup).
Catalogue data unchanged. Backup: `reports/backup-2026-12-25-before-marketplace/`.

## Outstanding
- Many bales still use Representative stock photos; real photos would help most.
- Four bales have no price or quantity: Babylight (254-BL-02), Hoodies, Children's Hoodies, Household.
- 254's Facebook photos are still marked as awaiting client approval.
