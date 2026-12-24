// Product categories. Each category owns one flat colour block (bg) and the text colour that reads on it (ink).
// `cover` is the category photo (a name in data/media.js).

export const CATEGORIES = [
  {
    slug: 'ladies', cover: 'orange-jacket', name: 'Ladies',
    blurb: 'Dresses, jeans, tops, skirts and palazzo pants.',
    theme: { bg: '#FFB3CF', ink: '#121212' },
  },
  {
    slug: 'men', cover: 'man-hawaii-shirt', name: 'Men & Unisex',
    blurb: 'Shirts, T-shirts, hoodies, shorts and trackpants.',
    theme: { bg: '#2142AB', ink: '#FFFFFF' },
  },
  {
    slug: 'kids', cover: 'bales-boys-tshirts-stack', name: 'Kids',
    blurb: 'Babylight, children\u2019s jeans, T-shirts, dresses and winter mix.',
    theme: { bg: '#FFB81F', ink: '#121212' },
  },
  {
    slug: 'shoes', cover: 'sneakers-pile', name: 'Shoes',
    blurb: 'Sneakers and canvas for adults and kids, sold by the pair.',
    theme: { bg: '#0C6B49', ink: '#FFFFFF' },
  },
  {
    slug: 'bags', cover: 'backpack-wall', name: 'Bags',
    blurb: 'Premium school bag bales.',
    theme: { bg: '#9CCBFF', ink: '#121212' },
  },
  {
    slug: 'outerwear', cover: 'leather-jackets-tan', name: 'Jackets',
    blurb: 'Leather, puff, designer and college jackets.',
    theme: { bg: '#F4431C', ink: '#121212' },
  },
  {
    slug: 'home-lifestyle', cover: 'bales-household', name: 'Home & Lifestyle',
    blurb: 'Household bales. Ask us what is available.',
    theme: { bg: '#D9D7D0', ink: '#121212' },
  },
];

export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
