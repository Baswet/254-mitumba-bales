// Product categories. Each category owns one flat colour block (bg) and the text colour that reads on it (ink).
// `cover` is the category photo and `second` the one shown on hover (names in data/media.js).
// `lines` are quick links: [label, word to search]. One is shown only while it still finds a bale.

export const CATEGORIES = [
  {
    slug: 'ladies', cover: 'orange-jacket', second: 'jeans-tagged-rows', name: 'Ladies',
    blurb: 'Dresses, jeans, tops, skirts and palazzo pants.',
    lines: [['Dresses', 'dresses'], ['Jeans', 'jeans'], ['Tops', 'tops'], ['Skirts', 'skirts']],
    theme: { bg: '#FFB3CF', ink: '#121212' },
  },
  {
    slug: 'men', cover: 'man-hawaii-shirt', second: 'hawaii-shirts-rack', name: 'Men & Unisex',
    blurb: 'Shirts, T-shirts, hoodies, shorts and trackpants.',
    lines: [['Shirts', 'shirts'], ['Hoodies', 'hoodies'], ['Trackpants', 'trackpants']],
    theme: { bg: '#2142AB', ink: '#FFFFFF' },
  },
  {
    slug: 'kids', cover: 'kids-jeans-pink', second: 'bales-boys-tshirts-stack', name: 'Kids',
    blurb: 'Babylight, children\u2019s jeans, T-shirts, dresses and winter mix.',
    lines: [['Babylight', 'babylight'], ['Dresses', 'dresses'], ['Jeans', 'jeans']],
    theme: { bg: '#FFB81F', ink: '#121212' },
  },
  {
    slug: 'shoes', cover: 'sneakers-shelves', second: 'sneakers-pile', name: 'Shoes',
    blurb: 'Sneakers and canvas for adults and kids, sold by the pair.',
    lines: [['Sneakers', 'sneakers'], ['Canvas', 'canvas']],
    theme: { bg: '#0C6B49', ink: '#FFFFFF' },
  },
  {
    slug: 'bags', cover: 'backpack-wall', name: 'Bags',
    blurb: 'Premium school bag bales.',
    theme: { bg: '#9CCBFF', ink: '#121212' },
  },
  {
    slug: 'outerwear', cover: 'college-jacket-green', second: 'leather-jackets-tan', name: 'Jackets',
    blurb: 'Leather, puff, designer and college jackets.',
    lines: [['Leather', 'leather'], ['College', 'college'], ['Puff', 'puff']],
    theme: { bg: '#F4431C', ink: '#121212' },
  },
  {
    slug: 'home-lifestyle', cover: 'bales-household', name: 'Home & Lifestyle',
    blurb: 'Household bales. Ask us what is available.',
    theme: { bg: '#D9D7D0', ink: '#121212' },
  },
];

export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
