# 254 Mitumba Bales: website frontend

A colourful wholesale catalogue for **254 Mitumba Bales** (Bennar 254 Mitumba Bales), Platinum 7 Building, Gikomba Market, Nairobi. Customers browse bales, watch the bale video, add bales to a basket and send the exact order on WhatsApp.

It is a static site: plain HTML, CSS and JavaScript, with no dependencies.

## View it

- **On this computer:** double-click `index.html`. It opens in your browser; no setup needed.
- **On your phone:** double-click `View on phone (same Wi-Fi).cmd`. The window shows an address such as `http://192.168.1.20:5254`; open it on any phone on the same Wi-Fi. Close the window to stop. (Needs Python, which is installed on this PC.)

## Online (GitHub Pages)

Live at **https://baswet.github.io/254-mitumba-bales/**.

Every push to `feature/254-mitumba-premium-frontend` publishes automatically through `.github/workflows/pages.yml`. The workflow runs `node tools/build.mjs`, which bundles the page scripts and copies only the public files (the HTML pages, `assets/css`, `assets/img`, `assets/js/dist`) into `_site/`, so docs, tools and source files are not part of the website. Progress shows under the repository's **Actions** tab.

## After changing the code

The pages load bundled scripts from `assets/js/dist/` so they work without a server. After editing anything in `assets/js/`, rebuild them by double-clicking `tools/build.cmd` (needs Node.js).

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Shop all bales (search, filters, sort) | `shop.html` |
| Category (Ladies, Men, Kids, Shoes, Bags, Jackets, Home & Lifestyle) | `category.html?c=<slug>` |
| Product details | `product.html?id=<product-id>` |
| New arrivals (posted in the last 30 days) | `new-arrivals.html` |
| Most watched (TikTok views, not sales) | `best-sellers.html` |
| Basket and WhatsApp order | `basket.html` |
| About, delivery and policies | `about.html` |
| Contact | `contact.html` |

## Structure

```
assets/
  css/styles.css              design tokens, components, responsive rules
  js/data/business.js         verified contact details: edit here
  js/data/categories.js       categories and their colours
  js/data/catalogue.js        the bales: edit prices, stock and photos here
  js/lib/                     basket (localStorage), WhatsApp messages, helpers
  js/components/              header/footer, product card, catalogue + filters,
                              bale illustration, icons, contact cards
  js/pages/                   one small script per page (source)
  js/dist/                    bundled page scripts the HTML loads (built by tools/build.cmd)
docs/
  research-inventory.md       what was verified and where each product came from
  design-reference-comparison.md
  screenshots/                implementation screenshots at all tested widths
design-references/README.md   Pinterest sources (images kept out of git)
tools/screenshot.py           full-page screenshots via headless Edge
```

## Editing the catalogue (until there is a backend)

Everything public comes from `assets/js/data/catalogue.js`:

- **Price:** set `price` (KSh number), or `null` for "Price on request". Use `previousPrice` only for a real promotion.
- **Stock:** set `availability` to `'in-stock'`, `'confirm'` or `'sold-out'`. Sold-out bales cannot be added to the basket, and baskets drop them automatically.
- **Hide a bale:** add `published: false`.
- **Photos:** add `images: [{ src, alt }]`. The illustration and its label disappear automatically.
- **New arrivals** are worked out from `postedAt` and `CATALOGUE_AS_OF`, never set by hand.

The data layer is kept apart from the UI, so a backend API can replace these files later.

## What this site does not do (on purpose)

- It takes **no payments**, and no payment option is shown.
- It does **not submit orders**. The basket builds a WhatsApp message, and the business confirms the order there. The site says this wherever it matters.
- It has **no customer accounts**.
- It shows **no invented details**: weights, testimonials and promotions are not shown because the business has not published them.
