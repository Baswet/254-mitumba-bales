# The journey of a bale: homepage gallery (25 December 2026)

Local only. Not committed, pushed or deployed. Backup: `reports/backup-2026-12-25-before-journey/`.

## Concept chosen: A, The Gikomba Journey, with B and C's energy

| | A Gikomba Journey | B Warehouse Documentary | C Wholesale Story |
|---|---|---|---|
| Visual impact | High | Highest | Medium |
| Authenticity | High | High | Medium, reads as a shop feature |
| Clarity of the sequence | Highest, all six in view | One step at a time | Weak |
| Mobile use | Strong | Heading covers the workers | Long stack |
| Photo quality | Portrait photos hold up | Full-width crop loses most of each portrait photo | Good |
| Brand fit | High | High | High |
| Navigation | Doors, arrows, swipe | Arrows only | Unclear |

These are design judgements from the mock-ups in `concepts/`, not user testing.

## Taken from Breez "Six moments"
One dominant photo; caption directly beneath; "2 / 6" count; previous and next buttons; progress bar; swipe and arrow keys.
Changed: all six photos stand in the row and open like container doors; flat ember colour and Archivo type; the progress bar runs from "Container" to "Stall"; it stops at both ends because a journey does not loop; no WebGL.

## Other references
- Pinterest, "Expanding flex cards": https://www.pinterest.com/pin/243194448615183558/ . One open panel beside narrow closed ones. Main source of the door idea.
- Pinterest search, expanding image accordion: saturated flat ground behind a photo strip.
- Behance: https://www.behance.net/search/projects/editorial%20photo%20carousel%20website%20documentary . One photo leads, very little text.
- Siteinspire fashion: https://www.siteinspire.com/websites/category/fashion . Strong flat colour with condensed type.
- Rokit: https://www.rokit.co.uk/ . Second-hand clothing; full-width photo with arrows (seen behind a pop-up).
- Asket: https://www.asket.com/en-ww . Full-width real-place photography, short text beneath.
- Awwwards horizontal gallery search: https://www.awwwards.com/inspiration_search/horizontal%20gallery/ . Surveyed only.
- Dribbble image accordion: https://dribbble.com/search/image-accordion . Most previews did not load.
Not used: Patagonia (maintenance page), Everlane (no capture), Codrops (bot check). Godly and Webflow Showcase were not opened.

## Photographs (all from 254's own Facebook page)
| Step | Caption | File | Facebook photo id |
|---|---|---|---|
| 1 | The container opens | container-full-of-bales | 1477674201041183 |
| 2 | Offloading in Gikomba | container-offloading-gikomba | 1412399527568651 |
| 3 | Unloaded by hand | container-unloading-team | 1412399504235320 |
| 4 | Stacked in our store | bales-wall-colour | see docs/media-register.csv |
| 5 | Sorted by hand | jeans-sorting-staff | 1450313343777269 |
| 6 | Up on the rail | hoodies-rack-colour | see docs/media-register.csv |

No photo shows bales being carried into the store or a bale being cut open, so neither is claimed. The photos come from different deliveries; no caption says it is one bale.
Two photos left this section (`bales-mountain`, `bales-container-doors`). The files are kept.

## Files
New: `assets/js/components/journey.js`. Changed: `index.html`, `assets/js/pages/home.js`, `assets/js/data/gallery.js`, `assets/css/styles.css`, `assets/js/dist/home.js` (rebuilt).

## Checks run
Headless Edge with real mouse, key and touch events, plus a look in Chrome:
- Next through all six, stops at 6; previous stops at 1; door click; left, right, Home and End keys.
- Phone swipe left and right; vertical drag scrolls the page and leaves the photo alone.
- Caption, number and open photo matched after every action.
- Full-photo viewer opens, Escape closes it and focus returns.
- Both buttons reach inside-254.html and new-arrivals.html.
- No sideways overflow at 1920, 1440, 1280, 1024, 900, 768, 761, 760, 430, 390, 375, 320. Smallest control 56px.
- No console errors, no broken images in the section. Automated accessibility check (axe, WCAG A and AA) clean at 1440 and 390.
- Reduced motion turns the transitions off.
- Fixed while testing: arrows moved to the left, clear of the floating WhatsApp button; photo height capped so photo and controls fit one screen.
Not tested: Safari, Firefox, a physical phone.
