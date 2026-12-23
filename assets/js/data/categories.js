// Product categories. Colours give every category its own identity while staying in the brand palette.
// `icon` names a garment drawing in components/bale-art.js.

export const CATEGORIES = [
  {
    slug: 'ladies', name: 'Ladies', icon: 'dress',
    blurb: 'Jeans, dresses and everyday ladieswear bales.',
    heroLine: ['Ladies', 'bales that', 'sell fast.'],
    theme: { bg: '#FFD9EC', deep: '#C21E74', pop: '#FF4FA3', ink: '#3A0F28', bands: ['#FF4FA3', '#7A3CE0', '#FFC93C', '#F7F1FF', '#2E6BFF', '#FF8A3D'] },
  },
  {
    slug: 'men', name: 'Men', icon: 'tshirt',
    blurb: 'Menswear bales. Ask us what is in stock this week.',
    heroLine: ['Menswear', 'bales for', 'your stall.'],
    theme: { bg: '#D7E6FF', deep: '#1F3FA8', pop: '#2E6BFF', ink: '#0E1B44', bands: ['#2E6BFF', '#1B1324', '#FFC93C', '#E9EEF8', '#19B37A', '#7A3CE0'] },
  },
  {
    slug: 'kids', name: 'Kids', icon: 'onesie',
    blurb: 'Babylight, children\u2019s jeans, T-shirts, dresses and winter mix.',
    heroLine: ['Kids &', 'babylight', 'bales.'],
    theme: { bg: '#FFF1BF', deep: '#C27A00', pop: '#FFC93C', ink: '#3B2A00', bands: ['#FFC93C', '#FF4FA3', '#19B37A', '#2E6BFF', '#FFFFFF', '#FF8A3D'] },
  },
  {
    slug: 'shoes', name: 'Shoes', icon: 'sneaker',
    blurb: 'Sneaker bales for adults and kids, sold by the pair count.',
    heroLine: ['Sneaker', 'bales by', 'the pair.'],
    theme: { bg: '#D6F5E6', deep: '#0B7A50', pop: '#19B37A', ink: '#05301F', bands: ['#FFFFFF', '#19B37A', '#1B1324', '#FF8A3D', '#E3E3E3', '#7A3CE0'] },
  },
  {
    slug: 'bags', name: 'Bags', icon: 'bag',
    blurb: 'Premium school bags and bag bales.',
    heroLine: ['School', 'bag', 'bales.'],
    theme: { bg: '#FFE0CC', deep: '#C24E00', pop: '#FF7A1A', ink: '#3D1700', bands: ['#FF7A1A', '#2E6BFF', '#1B1324', '#FF4FA3', '#19B37A', '#FFC93C'] },
  },
  {
    slug: 'outerwear', name: 'Jackets', icon: 'jacket',
    blurb: 'Puff jackets and outerwear bales.',
    heroLine: ['Puff', 'jacket', 'bales.'],
    theme: { bg: '#E6DCFF', deep: '#4B1FA8', pop: '#7A3CE0', ink: '#1E0B47', bands: ['#7A3CE0', '#FF7A1A', '#1B1324', '#FFC93C', '#C9B8FF', '#19B37A'] },
  },
  {
    slug: 'home-lifestyle', name: 'Home & Lifestyle', icon: 'home',
    blurb: 'Home and lifestyle bales. Ask us what is available.',
    heroLine: ['Home &', 'lifestyle', 'bales.'],
    theme: { bg: '#F5E9D8', deep: '#8A5A1F', pop: '#D9973B', ink: '#2E1D08', bands: ['#D9973B', '#FFFFFF', '#19B37A', '#FF4FA3', '#2E6BFF', '#E8D3B0'] },
  },
];

export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
