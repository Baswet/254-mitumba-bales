// Every advertisement on the site. To change a campaign, edit it here: the layouts do not need touching.
//   title, text, cta, href   the words and where a press goes
//   tone                     ember | amber | cocoa | honey | black (flat ground and matching text colour)
//   art                      cut-out products: [file in assets/images/cutouts, height %, from the right %, from the bottom %, wide?]
//                            wide = left out on phones, where there is less room
//   second                   a second button, on a main campaign only
//   photo, pos               or one photograph (name in data/media.js) and the part of it to keep in view
// Never put a discount, a price or stock wording here that the catalogue does not hold.

/** Main campaign: the large banner that opens the home page. Two to four work best. */
export const CAMPAIGNS = [
  { title: 'Wholesale fashion from the heart of Gikomba', text: 'Watch what comes out of the bale, then make it yours.', cta: 'Shop all bales', href: 'shop.html', tone: 'ember', photo: 'bennar-beside-bale', pos: '50% 6%',
    second: { cta: 'Watch bale videos', href: 'inside-254.html' } },
  { title: 'Sneakers by the bale', text: 'Counted by the pair, for adults and kids.', cta: 'Shop shoe bales', href: 'category.html?c=shoes', tone: 'amber',
    art: [['ad-sneakers-blue', 100, 40, -14, 1], ['ad-sneakers-pastel', 116, 1, -14]] },
  { title: 'Discover our latest bales', text: 'New jackets, shirts and dresses.', cta: 'See new arrivals', href: 'new-arrivals.html', tone: 'black', photo: 'jackets-rail', pos: '40% 58%' },
];

/** Secondary promotions: the two smaller banners beside the main campaign. */
export const PROMOS = [
  { title: 'Bales under KSh 30,000', cta: 'Shop these bales', href: 'shop.html?max=29999', tone: 'honey', art: [['ad-jacket-green', 92, -6, -12]] },
  { title: 'See it opened first', cta: 'Watch bale videos', href: 'inside-254.html', tone: 'cocoa', photo: 'dresses-opened-bale', pos: '50% 45%', play: true },
];

/** Full-width banners that introduce one collection. */
export const WIDE = {
  jackets: { title: 'Jackets with real presence', text: 'Leather, designer denim, puffers and college jackets.', cta: 'Shop jackets', href: 'category.html?c=outerwear', tone: 'cocoa', photo: 'college-jackets-rail', pos: '50% 30%' },
  kids: { title: 'Little sizes, big variety', text: 'Babylight, jeans, T-shirts, dresses and winter mix.', cta: 'Shop kids’ bales', href: 'category.html?c=kids', tone: 'amber',
    art: [['ad-kids-jeans', 122, 63, -34, 1], ['ad-kids-lilac', 84, 34, -2, 1], ['ad-kids-purple', 74, 3, 8]] },
  premium: { title: 'The super premium selection', text: 'Dresses, ladies’ tops and babylight.', cta: 'Shop super premium', href: 'shop.html?grade=Super+premium', tone: 'black', photo: 'dresses-print-colour', pos: '50% 45%' },
  shoes: { title: 'Shoes people stop for', text: 'Sneakers and canvas, counted by the pair.', cta: 'Shop shoe bales', href: 'category.html?c=shoes', tone: 'ember',
    art: [['ad-sneakers-blue', 128, 40, -44, 1], ['ad-sneakers-pastel', 128, 4, -40]] },
};
