# 11. Responsive and functional test report

Run on 24 December 2026 in headless Edge against the local site.

| Group | Pages and widths | Checks passed |
|---|---|---|
| Layout | Shop, New Arrivals, category and two bale pages at 375, 390, 430, 768, 1000, 1024, 1100, 1280, 1440 | 450 of 450 |
| Layout | Home, Most watched, Inside 254, About, Contact, basket at the same nine widths | 540 of 540 |
| Header and menu | 1440, 820, 390 | 36 of 36 |
| Contact page functions | 1440, 390 | 40 of 40 |
| Shop search, filters, sorting, basket | 1440 | 62 of 62 |
| Bale page gallery, video, quantity, WhatsApp | 1440, 390 | 38 of 38 |
| All 36 bales and 7 categories open | 1280 | 3 of 3 |
| New Arrivals functions | 1440, 390 | 30 of 30 |
| About functions | 1440, 390 | 36 of 36 |
| Text contrast, header and footer included | 8 pages at 1440 | 8 of 8 |

Layout checks cover sideways scrolling, missing picture files, unnamed buttons, small touch targets on shopping pages, one main heading, repeated IDs and cut-off text.

`after/` holds full-page screenshots of ten pages at 1440, 1280, 768, 430, 390 and 375. All 60 loaded without sideways scrolling or console errors.

## Fault found after publishing

The first round passed a fault it should have caught. From 901 to 1100 pixels wide, bale lists were squeezed into a thin column and the Filter button was hidden. The rules involved were older than this release. New Arrivals also scrolled 4 pixels sideways on phones. Both are fixed. The layout check now measures bale card width, confirms the filters can be opened, and allows no sideways scroll at all. The layout figures above are from that stricter check.

## Notes

- Some early runs failed only because too many browsers were open at once. They passed when run in smaller groups.
- The header check failed at first because its waits were too short. It also found one real fault: Escape was ignored in the instant the menu was opening. That is fixed.
- The Contact check also failed in several late runs because it started before the page script had finished. It now waits for the page; its conditions are unchanged. It then passed three times in a row.
- After the last two code edits (Escape in the menu, WhatsApp greeting), these were run again and passed: Contact functions and layout, header, shop, bale page (1440 and 390), About (1440). The other groups were last run just before those edits.
- Two About checks were updated because they looked for the removed "five easy steps" section.
- Tests used emulated phone sizes, not physical phones.
- WhatsApp, phone and email links were checked for the right number and address. No message was sent.
