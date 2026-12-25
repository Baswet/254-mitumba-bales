// Demonstration reviews, for checking the design on this computer only. They describe what a review could cover,
// they are not customer experiences, and they are always shown with the words in LABEL.
export const LABEL = 'DEMONSTRATION REVIEW — NOT A REAL CUSTOMER REVIEW';
const TOPICS = {
  shoes: ['shoe quality', 'variety of sizes', 'condition of the pairs', 'value for money', 'selection'],
  ladies: ['clothing variety', 'fabric quality', 'style selection', 'bale condition', 'value for money'],
  men: ['selection', 'clothing condition', 'variety', 'fabric quality', 'value for money'],
  outerwear: ['selection', 'clothing condition', 'variety', 'quality', 'value for money'],
  bags: ['variety of designs', 'product condition', 'quality', 'quantity', 'value for money'],
  kids: ['clothing variety', 'condition', 'selection', 'value for money', 'range of sizes'],
  'home-lifestyle': ['quality', 'condition', 'variety', 'practicality', 'value for money'],
};
const STARS = [[5, 4, 5, 3, 4, 5, 2], [4, 5, 5, 4], [5, 3, 4, 5, 1, 4], [4, 4, 5, 5, 3], [5]];
export const demoRows = (bales) => bales.filter((b) => TOPICS[b.category]).flatMap((b, n) => STARS[n % STARS.length].map((stars, i) => {
  const t = TOPICS[b.category][i % 5];
  return { product: b.id, stars, title: `Sample title about ${t}`, body: `Sample text. A real customer could write here about the ${t} of this bale.`, name: `Sample customer ${i + 1}`, date: new Date(Date.UTC(2026, 11, 20 - i * 6 - (n % 5))).toISOString() };
}));
