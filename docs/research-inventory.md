# Business research and product inventory

Researched on 23 December 2026. **Updated on 24 December:** the Facebook page was found and photos were added, so sections 1 (Facebook), 3 and 4 are replaced by [frontend-research-december-2026.md](frontend-research-december-2026.md) and `media-register.csv`.

## 1. Business identity: verified

| Item | Value | Source | Status |
|---|---|---|---|
| Name | 254 Mitumba Bales | Business listing (given in the brief); TikTok handle | Verified |
| Trading name | Bennar 254 Mitumba Bales | TikTok profile display name | Verified |
| Phone | +254 716 362 516 | Business listing **and** TikTok bio (`☎️+254716362516☎️`) | **Verified: same number in both sources** |
| WhatsApp | 0716 362 516 | TikTok caption: "call text or whatsapp 0716362516" | Verified |
| Location | Gikomba Market, Platinum 7 Building, 3rd Floor, Room T4, Nairobi | TikTok bio | Verified (matches the listing's "Gikomba, Nairobi") |
| Email | 254mitumbabales@gmail.com | Business listing only | **Listed, not yet seen on the business's own profiles**. The site labels it "as published on our business listing". |
| TikTok | https://www.tiktok.com/@254mitumbabales: 320.3K followers, 5.3M likes (read 24 Dec 2026) | Profile page | Verified |
| Instagram | https://www.instagram.com/bennar_254_mitumba_bales | Linked from the TikTok bio | Linked from the verified TikTok. Content not reviewed (needs a login). |
| Facebook | Not found | Web search | Unconfirmed: no page found |
| Google business listing | Not found by web search | Web search | The listing quoted in the brief could not be re-found; its phone matches TikTok. |

**Why the TikTok account counts as official:** its bio phone number is the same as the number on the business listing, and its location is in Gikomba as the listing says.

## 2. Product inventory (from the business's own TikTok captions)

Only what each caption states is recorded. Nothing has been invented. "—" means the post does not say.

| Code (website) | Bale | Category | Grade (business's words) | Price | Contents | Origin | Other | Post date | TikTok video ID | Views* |
|---|---|---|---|---|---|---|---|---|---|---|
| 254-LJ-01 | Creme ladies jeans | Ladies | Creme (new) | KSh 32,000 | 60 pcs | — | free delivery | 1 Dec 2026 | 7714208590004751623 | 1,118 |
| 254-KJ-01 | Creme kids jeans | Kids | Creme (new) | KSh 40,000 | 80 pcs | — | free delivery | 1 Dec 2026 | 7714203396344990984 | 839 |
| 254-KS-01 | Creme kids sneakers | Shoes | Creme (new) | KSh 29,000 | 50 pairs | — | free delivery | 29 Nov 2026 | 7713646697825570066 | 1,183 |
| 254-KT-01 | Premium children T-shirts | Kids | Premium | KSh 32,000 | approx. 400 pcs | — | ages 0–12, free delivery | 27 Nov 2026 | 7712842456835935495 | 1,266 |
| 254-SN-01 | Sneakers bale | Shoes | — | KSh 31,000 | 30 pairs | — | free delivery | 26 Nov 2026 | 7712399451729693959 | 2,243 |
| 254-SN-02 | Unisex designer sneakers (restocked) | Shoes | Designer | KSh 31,000 | 30 pairs | — | sizes 39–45, free delivery | 25 Nov 2026 | 7712005185186385159 | 1,329 |
| 254-BL-01 | Super premium ex-UK babylight | Kids | Super premium | KSh 48,000 † | approx. 600 pcs | UK (ex-UK) | free delivery | 9 Feb 2024 | 7333659313489104134 | 4.6M |
| 254-BL-02 | Babylight bale | Kids | — | on request | — | — | — | 15 Dec 2026 | 7719479493320101172 | 772 |
| 254-GD-01 | Girls' dresses, ages 0–12 | Kids | — | on request | — | — | — | 16 Dec 2026 | 7719979962513542408 | 1,424 |
| 254-WM-01 | Premium children winter mix | Kids | Premium | on request | — | — | customer samples (Githurai) | 9 Dec 2026 | 7717395456455691538 | 907 |
| 254-LD-01 | Premium dresses | Ladies | Premium | on request | — | — | customer samples (Eldoret) | 9 Dec 2026 | 7717384869130620168 | 879 |
| 254-PJ-01 | Premium puff jackets | Jackets | Premium | on request | — | — | raw bale-opening video | 7 Dec 2026 | 7716620857031871762 | 631 |
| 254-SB-01 | Premium schoolbags | Bags | Premium | on request | — | — | — | 16 Dec 2026 | 7719901798286265608 | 1,107 |

\* Views read from the profile grid on 23 Dec 2026. The site uses them only for "Most watched", never as sales.
† The price comes from a February 2024 post, so the product page asks the customer to check today's price.

Post dates were decoded from the TikTok video IDs (the top 32 bits of the ID are the Unix timestamp).

Also published: "We have varieties of children clothes from 11k to 65k" (video 7711785047791029511, 24 Nov 2026). This is a general range, not one bale, so it is not a catalogue record.

### Not available anywhere (left as "Not stated" / "Ask us" and editable in `assets/js/data/catalogue.js`)
- Bale **weights**: no post states one.
- Live **stock**: unknown, so the site makes no stock claim on any bale.
- The business's own **product codes**: the codes above were assigned by the website so that orders identify the bale. Replace them with the business's own codes if it has any.
- **Delivery** areas, times and fees beyond "free delivery" in individual adverts.
- **Payment** methods: none are shown on the site.
- **Testimonials, years in business, customer numbers**: none are used.

## 3. Images and videos

**No business photographs have been downloaded or imported.** The brief requires the business's permission before its photographs are reused, and that permission has not been confirmed. Until it is:

- Every product shows a **drawn bale illustration**, generated in code and labelled "Illustration" on the card and product page. It is not a fake photo.
- Every product page **embeds the business's own TikTok video** of that bale with TikTok's official player (`tiktok.com/player/v1/<id>`), and links to the post. Embedding goes through TikTok's own player and copies nothing.

### How to add the real photographs
1. Get the photos from the business (or its permission to use its posts).
2. Save them as WebP or JPEG, 1200×1500 (4:5), in `assets/img/products/<product-id>/`.
3. In `assets/js/data/catalogue.js`, set `images: [{ src: 'assets/img/products/<id>/1.webp', alt: '…' }, …]`. The cards, gallery and basket then show the photos, and the "Illustration" labels disappear automatically.

## 4. Imported images log

| File | Product | Source | Permission |
|---|---|---|---|
| none yet | | | |

## Prices read from the videos (24 December 2026)

These figures are written on the videos themselves, not in the captions. Each was read from the official player.

| Code | Bale | Price (KSh) | Pieces | Free delivery | TikTok video ID |
|---|---|---|---|---|---|
| 254-GD-01 | Korean girls' dresses, ages 0–12 | 28,000 | approx. 250 | no | 7719979962513542408 |
| 254-GD-02 | Canadian girls' dresses, ages 0–12 | 38,000 | approx. 350 | no | 7719979962513542408 |
| 254-WM-01 | Premium children winter mix | 22,000 | approx. 300 | yes | 7717395456455691538 |
| 254-LD-01 | Premium mixed dresses | 40,000 | 50 | yes | 7717384869130620168 |
| 254-PJ-01 | Premium puff jackets | 30,000 | approx. 100 | yes | 7716620857031871762 |
| 254-SB-01 | Premium schoolbags | 21,000 | 50 | yes | 7719901798286265608 |
| 254-HS-01 | Premium Hawaii shirts | 42,000 | approx. 200 | yes | 7719965666589035784 |
| 254-MS-01 | Premium men's cotton shirts | 38,000 | approx. 200 | yes | 7717656149834714369 |
| 254-DJ-01 | Premium designer jackets | 30,000 | approx. 100 | yes | 7717739042711850258 |
| 254-CJ-01 | Premium college jackets | 45,000 | approx. 150 | yes | 7716987038494428434 |
| 254-DT-01 | Premium designer T-shirts | 28,000 | approx. 280 | yes | 7719985311706533127 |
| 254-TP-01 | Premium trackpants | 28,000 | approx. 120 | yes | 7701433590042660114 |
| 254-CT-01 | Premium crop tops (Canada) | 30,000 | approx. 450 | yes | 7716898961361030418 |
| 254-BD-01 | Premium bodysuits | 34,000 | approx. 350 | yes | 7711392116819217672 |
| 254-SK-01 | Premium skirts ("on offer") | 25,000 | approx. 200 | yes | 7711308970987621650 |
| 254-PP-01 | Premium palazzo pants | 35,000–38,000 | approx. 200 | yes | 7702083373937806600 |
| 254-BY-01 | Premium boys' shirts | 32,000 | approx. 300 | yes | 7712782246708595975 |
| 254-LT-01 | Super premium ladies' tops (new listing) | 32,000 | approx. 350 | yes | 7706848216427384071 |

Still without a price: the babylight bale (its video only says children's clothes cost "from 11K to 65K"), and the hoodies, children's hoodies and household bales, which have no video.

A second video (7712789922737835282, 27 November) gives the super premium dresses as approx. 160 pieces; the bale's own video says approx. 150, which the site shows. The price is the same.
