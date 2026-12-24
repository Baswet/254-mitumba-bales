# Design research: Shop, bale page and New Arrivals

December 2026. The screenshots in this folder are other companies' pages, so they stay on this computer: `.gitignore` keeps every image here out of the public repository. This file, `sources.json` and the concept page are the parts that can be committed.

## Where things are

| Folder | What it holds |
|---|---|
| `jumia-marketplace/`, `fashion-ecommerce/`, `pinterest-inspiration/`, `product-detail-pages/`, `product-cards/`, `mobile-layouts/` | Reference captures. Source, address, screen size and what to adopt: `sources.json` |
| `selected-design-direction/` | Full screenshot and crop of each blueprint for the Shop (SH) and bale page (PD) |
| `new-arrivals/selected-blueprints/` | Full screenshot and crop of each New Arrivals blueprint (NA). `all-blueprints.jpg` shows them together |
| `concepts/`, `new-arrivals/concepts/` | Three concepts per page, desktop and phone. `concepts/all-concepts.jpg` shows them together |
| `before/`, `final/` | The pages before this work and the finished pages |
| `implementation-comparisons/`, `new-arrivals/final-comparisons/` | Reference, build, overlay and difference for every blueprint; before and after |
| `_raw/` | Every raw capture, blocked ones included |

## What could not be captured

- Blocked in the automatic browser: ASOS, H&M, Zara, UNIQLO, Boohoo, PrettyLittleThing, Zalando, COS, Mango, SSENSE, Faire, Farfetch, Reformation, Aritzia, adidas. ASOS, H&M, Zalando and UNIQLO opened normally in Chrome and were captured there. Zara, Boohoo and PrettyLittleThing opened with a country choice over the page.
- Nike showed only a country choice. Stüssy and Ganni loaded partly. Fleek's "new in" page was empty.
- Dribbble asked for a human check, which was not bypassed. Mobbin shows only its public page. SiteInspire and Awwwards previews did not load. Godly now redirects to another site.
- Pinterest pins were saved as the pin's own image, so the screen size of the original design is unknown.

## Concepts

| Page | Concept | Strengths | Weaknesses |
|---|---|---|---|
| Shop | A, Jumia style | Fast to scan, filters always visible, many bales per screen | Looks like any marketplace, categories are small |
| Shop | B, Pinterest style | Strong photos | Uneven heights make prices hard to compare. Many bales share a store photo, so it repeats |
| Shop | **C, hybrid (chosen)** | Large category photos first, then a dense grid with filters | Longer page |
| Bale | A, Jumia style | All buying facts on one screen | Small photo, and a delivery column we have little verified data for |
| Bale | B, photo mosaic | Big photos | 1 to 3 photos per bale: the mosaic is often half empty |
| Bale | **C, hybrid (chosen)** | Thumbnails with a video entry, a short buying panel, then "What's inside this bale?" | More sections |
| New Arrivals | A, Jumia style | Quick to shop | Too close to the Shop page |
| New Arrivals | B, Pinterest campaign | Fashion feel | Little information, weak without campaign photos |
| New Arrivals | **C, video led (chosen)** | Uses what the business really has: videos and its own photos | Needs good photos at the top |

## Blueprint to build

| ID | Source | Captured at | Part of the site |
|---|---|---|---|
| NA-REF-001 | H&M new in | 1280x632 | New Arrivals introduction |
| NA-REF-002 | Pinterest pin 782219029057385639 | pin image | Promotional advertisement |
| NA-REF-003 | Pinterest pin 1128292512946650818 | pin image | Video showcase |
| NA-REF-004 | Pinterest pin 962151907934668653 | pin image | Category discovery |
| NA-REF-005 | Jumia fashion | 1440x900 | Latest bales grid |
| NA-REF-006 | Pinterest pin 1093671090781192414 | pin image | Bale of the moment |
| NA-REF-007 | Jumia home | 1440x900 | More to discover |
| NA-REF-008 | Jumia dresses | 390x844 | Phone layout |
| SH-REF-001 | ASOS new in | 1280x632 | Shop heading |
| SH-REF-002 | Pinterest pin 271412315040499203 | pin image | Shop categories |
| SH-REF-003, 004 | Jumia dresses | 1440x900 | Shop listing and card |
| SH-REF-005 | Jumia dresses | 390x844 | Shop on a phone |
| PD-REF-001 | ASOS product | 1280x632 | Gallery |
| PD-REF-002, 003 | Jumia product | 1440x900, 390x844 | Buying panel, phone |
| PD-REF-004 | Pinterest pin 1006062004284324322 | pin image | Used for concept B only, not built |

## Similarity report

Layout, typography and spacing are judged by eye from the overlays. The numbers are measured on the crop scaled to the same size:
**structure** (SSIM, 1.00 is identical) and **close pixels** (share of pixels within 40 of 255).
They stay low because every photo, word and price is different, as it must be. They are not a percentage of design likeness, and nothing here is a 100% match.

| Reference ID | Website section | Screenshot captured | Layout match | Image match | Typography match | Spacing match | Outstanding differences |
|---|---|---|---|---|---|---|---|
| NA-REF-001 | Introduction | Yes | High | None needed | High | Medium | Structure 0.46, close pixels 79%. Taller: breadcrumb and one sentence added |
| NA-REF-002 | Advertisement | Yes | High | Own photos | High | High | 0.28, 44%. Photos a little shorter. The label sits low so it does not cover the man's face |
| NA-REF-003 | Video showcase | Yes | High | Own cut-outs | High | High | 0.48, 55%. A garment replaces the model; one gold for yellow |
| NA-REF-004 | Categories | Yes | High | Own photos | High | High | 0.41, 52%. Seven photos where the crop shows six; busier photos |
| NA-REF-005 | Latest bales | Yes | High | Own photos | Medium | Medium | 0.25, 49%. No discounts or stars; Add and WhatsApp on every card |
| NA-REF-006 | Bale of the moment | Yes | High | Own cut-out | High | High | 0.63, 42%. Deeper orange so white text is readable; no menu bar inside the card |
| NA-REF-007 | More to discover | Yes | High | Own photos | High | High | 0.23, 45%. Taller cards for the two buttons |
| NA-REF-008 | Phone layout | Yes | Medium | Own photos | Medium | Medium | 0.37, 41%. Wider cards so the buttons can be tapped |
| SH-REF-001 | Shop heading | Yes | High | None needed | Medium | Medium | 0.52, 83%. Larger title |
| SH-REF-002 | Shop categories | Yes | High | Own and style photos | High | High | 0.29, 45%. Second row for the other three categories |
| SH-REF-003 | Shop listing | Yes | High | Own photos | Medium | Medium | 0.27, 50%. Filters are ours: grade, origin, video, price |
| SH-REF-004 | Bale card | Yes | High | Own photos | Medium | Medium | 0.40, 41%. No stars, discount or heart |
| SH-REF-005 | Shop on a phone | Yes | Medium | Own photos | Medium | Medium | 0.31, 40% |
| PD-REF-001 | Gallery | Yes | High | Own photos | Medium | Medium | 0.31, 38%. Larger photo |
| PD-REF-002 | Buying panel | Yes | Medium | Own photos | Medium | Medium | 0.32, 45%. Two columns, not three |
| PD-REF-003 | Bale page on a phone | Yes | Medium | Own photos | Medium | Medium | 0.42, 40%. Thumbnails instead of a peeking next photo |

Corrections made after the first comparison: larger introduction title; taller photos in the advertisement; larger category heading; plain bright orange changed to the reference's deeper orange with white text; shorter button label on phone cards; seven blueprint crops redrawn so that each compares like with like.

First and last measurements: `comparison-numbers-round1.json`, `comparison-numbers.json`.

## Rules kept

No logo, photo or wording from a reference is used on the site. Every price, count and date comes from `assets/js/data/catalogue.js`, which was not changed. Discounts, star ratings, stock numbers and countdowns seen in the references were left out because the business has none to show.
