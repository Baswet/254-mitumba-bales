// Product categories. Each category owns one flat colour block (bg) and the text colour that reads on it (ink).
// `cover` is the category photo and `second` the one shown on hover (names in data/media.js).
// `blurb` is the short line on tiles, `intro` the opening of the category page.
// `lines` are quick links: [label, word to search]. One is shown only while it still finds a bale.

export const CATEGORIES = [
  {
    slug: 'ladies', cover: 'dresses-print-pile', second: 'jeans-tagged-rows', name: 'Ladies',
    blurb: 'Dresses, jeans, tops, skirts, dungarees and palazzo pants.',
    intro: 'Colour, comfort and everyday style for the woman who loves to dress well. Browse dresses, creme-grade jeans, tops, skirts and flowing palazzo pants for your boutique or stall.',
    lines: [['Dresses', 'dresses'], ['Jeans', 'jeans'], ['Tops', 'tops'], ['Skirts', 'skirts']],
    theme: { bg: 'var(--peach)', ink: 'var(--ink)' },
  },
  {
    slug: 'men', cover: 'hoodies-rack-colour', second: 'hawaii-shirts-rack', name: 'Men & Unisex',
    blurb: 'Shirts, T-shirts, hoodies, shorts and trackpants.',
    intro: 'Easy pieces that sell all year. From bold Hawaii prints and cotton shirts to T-shirts, hoodies, shorts and trackpants, build a rail with something for every customer.',
    lines: [['Shirts', 'shirts'], ['Hoodies', 'hoodies'], ['Trackpants', 'trackpants']],
    theme: { bg: 'var(--ink)', ink: '#fff' },
  },
  {
    slug: 'kids', cover: 'kids-fleece-rail', second: 'kids-sneakers-lilac-studio', name: 'Kids',
    blurb: 'Babylight, children\u2019s jeans, T-shirts, dresses and winter mix.',
    intro: 'Little sizes, big variety. Find soft babylight, playful dresses, bright jeans, T-shirts and warm winter mixes for growing children and the parents who shop for them.',
    lines: [['Babylight', 'babylight'], ['Dresses', 'dresses'], ['Jeans', 'jeans']],
    theme: { bg: 'var(--amber)', ink: 'var(--ink)' },
  },
  {
    slug: 'shoes', cover: 'sneakers-shelves', second: 'sneakers-pile', name: 'Shoes',
    blurb: 'Sneakers and canvas for adults and kids, sold by the pair.',
    intro: 'Step up your stock with sneakers and canvas in colours people stop for. Every shoe bale is counted by the pair, with adult and children’s lines to choose from.',
    lines: [['Sneakers', 'sneakers'], ['Canvas', 'canvas']],
    theme: { bg: 'var(--cocoa-2)', ink: '#fff' },
  },
  {
    slug: 'bags', cover: 'backpack-wall', name: 'Bags & Caps',
    blurb: 'Schoolbags, backpacks and caps.',
    intro: 'Carry-anywhere favourites for school, college and travel, plus caps for every head. Compare our schoolbag, backpack and cap bales.',
    lines: [['Schoolbags', 'schoolbags'], ['Backpacks', 'backpacks'], ['Caps', 'caps']],
    theme: { bg: 'var(--ivory)', ink: 'var(--ink)' },
  },
  {
    slug: 'outerwear', cover: 'college-jacket-green', second: 'leather-jackets-tan', name: 'Jackets',
    blurb: 'Leather, puff, designer and college jackets.',
    intro: 'Statement layers with real presence: soft leather, quilted puffers, designer denim and varsity-style college jackets for cold mornings and stylish evenings.',
    lines: [['Leather', 'leather'], ['College', 'college'], ['Puff', 'puff']],
    theme: { bg: 'var(--ember)', ink: 'var(--ink)' },
  },
  {
    slug: 'home-lifestyle', cover: 'bedding-yellow', name: 'Home & Lifestyle',
    blurb: 'Household bales, bed linen and nightwear.',
    intro: 'Bring comfort home. Our household bales cover bed linen and everyday textiles in cheerful prints, with fleece pajamas for cold nights. Tell us what your customers need and we will help you choose.',
    theme: { bg: 'var(--sand)', ink: 'var(--ink)' },
  },
];

export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
