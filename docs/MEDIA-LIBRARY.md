# Photos and videos

Every bale page has the same gallery: three photos, then the bale video if we have one.

## Where things are

| What | Where |
|---|---|
| Web photos (WebP, several sizes) | `assets/images/` |
| Web videos (MP4, H.264) | `assets/videos/products/<ladies, men, children, baby, shoes, accessories>/` |
| Originals (not in Git) | `media-originals/` |
| Source and permission of every photo | `docs/media-register.csv` |
| Photos, video and status of every bale | `docs/product-media-register.csv` |

## What the labels under a photo mean

- No label: our own photo, or a picture from our own bale video.
- **Similar pieces**: the same kind of clothing, from another of our videos.
- **Store photo**: bales in our store.
- **Representative**: a licensed photo of the same kind of clothing (StockSnap CC0 and others, see the register).
- **Drawing**: our own drawing, used only for capri pants, where no suitable photo was found.

## Videos

All 50 come from the business's own TikTok account and were saved with TikTok's own download button. They play on our pages. Nothing links to or loads from TikTok to watch them. Music by other artists was removed, because a TikTok music licence does not cover a website; six videos where the owner speaks keep their sound. Private chats and other people's phone numbers were cut out (three trims, one crop, see `tools/build_videos.py`).

## Checking and changing

- `node tools/audit_media.mjs` checks every bale and stops with an error if a file is missing or broken.
- New video: put the file in `media-originals/videos/`, add a line to `tools/build_videos.py`, run it.
- New photo or video for one bale: use the bale editor.
