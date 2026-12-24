# Category section and Why Choose Us: research, concepts and choices

Researched on 24 December 2026, before building. Screenshots are kept locally in `design-references/` (not in Git, because they show other companies' work).

## 1. What was looked at

| Source | Opened | What was useful | Use here |
|---|---|---|---|
| Behance: SOELA fashion store (`/gallery/259778567`) | Project page | Photos of different sizes on white, small captions under each photo, lots of space | Captions sit under the photo, never on top of it |
| Behance: MONCLER redesign (`/gallery/258211159`) | Project page | Clothes shown at one constant proportion; a large campaign photo next to a calm grid | One large photo beside smaller ones of equal shape |
| Awwwards: fashion list, Sail Racing | List and project page | Full photo with small thin arrows and a progress line | Small, quiet arrows |
| Siteinspire: "fashion" search | Results page only | Very large plain type | Large category names |
| Godly | Now redirects to recent.design | General inspiration, no fashion section | Nothing |
| Pinterest: category grids, orbs and glass testimonials, model cutouts | Results pages only | Models cut out on pink and burgundy; glass panels over glowing shapes | Confirms the blueprint's style; nothing changed because of it |
| Dribbble | **Not seen**: it asks visitors to pass a "confirm you are human" check | | |
| ASOS dresses | Category page | Breadcrumb, one-line introduction, quick links to narrower types, result count, equal photos | Introduction and quick links on each category |
| Jumia fashion, dresses | Category pages | Full breadcrumb, always-visible search, price on every card | "From KSh" on each category |
| Zalando | Country page and a dead link | A dead link gives a clear message, the menu, search and a way back | Our unknown-category page |
| Boohoo | Homepage, behind its country pop-up | Category name in a bar under the photo with an arrow | Caption bar under the photo |
| PrettyLittleThing, H&M, UNIQLO | Top of the homepage only (pop-ups covered part of it) | Two or three very large photos, few words | Few words |

Mobile layouts of these shops were not checked on a phone; the mobile notes below come from the guidance pages.

### Guidance that decided things

- **Baymard, homepage and categories:** shoppers need to see where they are; clear routes into narrower types help. → breadcrumb, current category marked, quick links.
- **Baymard, product lists:** show active filters, and sort by price and newest. → already on the site, tested again.
- **Shopify, filtering:** show counts, avoid dead ends. → every quick link is checked against the catalogue before it is shown.
- **Google, shop structure:** use real links to categories and products. → every tile is a plain link.
- **web.dev, carousels:** moving by itself is rarely good; support swipe and buttons. → nothing changes by itself while someone reads.
- **MDN, reduced motion:** → the bubbles stand still for people who ask for less movement.
- **Shopify, trust checklist:** reviews from outside the shop, a phone number, an address. → Facebook reviews with a link, call, WhatsApp, directions.

## 2. Category section: four concepts

| | A. Editorial | B. Asymmetric mosaic | C. Marketplace | D. Interactive discovery |
|---|---|---|---|---|
| Structure | One category per row, photo left or right | Photos of different sizes, bigger for the main categories | Seven equal tiles in a row | Seven tall strips; the one pointed at opens |
| Photos | Very large, one at a time | Large to small, all cropped to fit their block | Small, square | Full height, narrow until opened |
| Type | Large headline, paragraph | Condensed name in a bar under the photo | Small label and count | Name turned sideways |
| Colour | Mostly white | Each category's own colour in its bar | White and grey | Photos only |
| Desktop | About seven screens long | One and a half screens | Half a screen | One screen |
| Mobile | One long column | Large first tile, then pairs | Two columns | Stacked bars, opened by a tap |
| Interaction | Little | Second photo, introduction and quick links | Hover underline | Opening strips |
| For | Beautiful | Shows where the stock is; quick to scan | Fastest to scan | Memorable |
| Against | Far too long for seven categories | Needs careful cropping | Looks like every other shop | Hides photos and names; a tap is wasted on phones |

**Chosen: B.** A wholesale buyer wants to see where the stock is and what it costs. The five main categories get the big tiles and the two with a single bale each sit in the lowest row. Ladies leads because of its photo (Kids has the most bales). The caption bar gives the name, count and lowest price. From A it takes only the space around photos, and nothing from D.

## 3. Why Choose Us: four concepts

| | A. Editorial trust | B. Social community | C. Warehouse story | D. Trust pillars |
|---|---|---|---|---|
| Structure | Big type, model, short text | Follower numbers and videos | Container to stall in photos | Four blocks, one per promise |
| Photos | One dominant person | Video covers | Six or more warehouse photos | Icons or small photos |
| Colour | Burgundy, dusty rose, white | Black and platform colours | Photos | One colour per block |
| Desktop / mobile | Text left, model right / text above model | Number row / stacked | Sideways film / swipe | Four columns / stacked |
| Interaction | Photo strip, reviews | Play videos | Scroll | Links |
| For | Personal, memorable | Quick proof | Very real | Clear |
| Against | Needs a good cutout | Repeats Inside 254 | Repeats Container to stall | The ordinary cards the brief rules out |

**Chosen: A, exactly as drawn in the supplied blueprint image.** The image is the design authority, so A is a reproduction and not an interpretation. The four promises (D) and the figures (B) come in as one quiet row *after* the reviews, so nothing interrupts the blueprint.

### Blueprint measurements

The image is 1600 × 1200. The white column inside the burgundy is 1295 wide and the CSS uses it as the unit (`--u` = 1/1295 of the column), so everything scales together.

| Element | Measured in the image |
|---|---|
| Burgundy side bands | 113 left, 120 right, `#642020` |
| Photo strip | widths 296, 416, 416; gaps 51; first photo 46 from the left; soft shadow down and right |
| Arrows | thin, 42 apart, 58 below the photos, 51 above the panel |
| Panel | 500 high, `#bf8f8f` |
| Heading | 24 from the left, about 60 px, extra bold, white |
| Text | 617 wide, 33 px on 40 px lines, 53 below the heading |
| Model | 530 wide, right edge, stands 37 above the panel, cut at its bottom edge |
| Reviews heading | 105 below the panel, centred, 33 px, `#5b2225` |
| Large bubbles | 186 across, at (121,152) (299,248) (121,382) (1241,310) and one cut off at the lower right |
| Small bubbles | 44 across, at (258,412) and (1259,165) |
| Review panel | 566 × 179, 216 below the main panel, see-through mauve |

### Where the page differs from the image, and why

- **Mauve is a shade deeper.** White on `#bf8f8f` has a contrast of 2.8:1; large text needs 3:1.
- **Review text is larger** (24 px instead of 18 px) for the same reason.
- **Star row:** Facebook has not used star scores since 2018. These four people *recommended* the page and gave no stars, so five stars would be an invented rating. The row stays in its place and colour, and says what they did.
- **Rest of the arrows and links:** the reviews also have small arrows and a link to the Facebook page, because the reviews must be browsable and checkable.
- **After the reviews:** the four promises with their buttons and the public follower numbers. The image has no place for them, so they sit below everything it shows.
- **Photos:** nine of 254's own posts replace the sunglasses photos. The woman is a licensed style photo and is labelled "Style photo".

## 4. Register for this section

| Item | Source | Date | Permission |
|---|---|---|---|
| Four reviews (Samantha G., Melvin M., Mayanne D., Rozemary M.) | web.facebook.com/254mitumbabales/reviews, words unchanged, surnames shortened | Read 24 Dec 2026 | Public, but not separately approved by the reviewers or the client |
| 320.3K followers, 5.3M likes | tiktok.com/@254mitumbabales | Read 24 Dec 2026 | Public figure |
| 78K followers | web.facebook.com/254mitumbabales | Read 24 Dec 2026 | Public figure |
| Nine photos in the strip | 254's own posts, see `media-register.csv` | see register | Client confirmation still pending |
| Woman in floral dress, background removed | unsplash.com/photos/kOLwfl9Vrf4 by Janay Peters | 24 Dec 2026 | Unsplash License; shown as a style photo, not as a customer or worker |

The figures are typed in with their date. They do not update by themselves: change `assets/js/data/business.js` after checking the pages again.

## 5. Tests, 24 December 2026

Run in the browser pane (Chromium) on the local site. Phone and tablet sizes were simulated, not real devices.

- Home page at 13 widths from 320 to 1920: nothing wider than the screen, no text outside its block.
- Seven categories: count on the tile equals the bales listed. All 15 quick links return at least one bale.
- Unknown or missing category: clear message, seven categories, all 36 bales.
- Search, filter, product page and the WhatsApp message with name, code and price.
- Photo strip: arrows, quick presses, wrap-around at the end. Reviews: arrows, wrap-around, arrow key.
- Quick links open with the Tab and Enter keys. All links on the home page to our own pages work.
- Not tested: real phones, Safari, Firefox, a finger swipe (it uses the browser's own scrolling).
