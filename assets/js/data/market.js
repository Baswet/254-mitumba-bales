// Market-based estimates, kept apart from what the business has said.
//
// Three states for every price and specification:
//   1. confirmed        the value is in the bale's own record (catalogue.js) or was set in the bale editor (edits.js)
//   2. estimate         the value is only here. The website marks it "Indicative" or "typical"
//   3. not established  it is in neither place, and the website leaves the line out
// A confirmed value always wins, so an estimate disappears by itself as soon as the business gives the real one.
//
// Sources read on 25 December 2026: mitumbabales.com (73 listings) and janomaxbales.com (150 listings), with
// apparelmitumbabales.co.ke for the usual 45 kg bale. `basis` says which listings a figure was judged from. Figures are
// rounded and set between suppliers; none is another shop's price presented as ours. See docs/PRICE-RESEARCH.md.

export const MARKET = {
  'babylight-bale': { price: 26000, pieces: 450, piecesTo: 500, weightKg: 45, sizes: 'Ages 0–8', basis: 'Baby light KSh 19,000–32,500 for 450–500 pcs; baby light 0–12 yrs KSh 23,000; premium 40–45 kg KSh 37,000–44,000' },
  'hoodies-bale': { price: 19000, pieces: 70, piecesTo: 100, sizes: 'Mixed adult sizes', basis: 'Adult hoods KSh 19,000 for 70 pcs; adult hoodies KSh 17,000' },
  'children-hoodies-bale': { price: 15000, pieces: 150, sizes: 'Ages 0–12', basis: 'Kids hooded KSh 15,000; children sweaters KSh 12,500 for 150 pcs' },
  'household-bale': { price: 15000, pieces: 60, piecesTo: 120, vary: true, weightKg: 45, basis: 'Household bale KSh 14,000; mixed bedsheets KSh 17,000. Count: sheets 60–100 and curtains 80–120 per bale (venasnews.co.ke price list; janomaxbales.com), read 26 December 2026' },
  'mens-flannel-shirts-bale': { price: 28000, pieces: 180, weightKg: 45, sizes: 'Mixed adult sizes', basis: 'Men mixed shirts KSh 30,000 for 180 pcs' },
  'fleece-pajamas-bale': { price: 14000, pieces: 130, weightKg: 45, basis: 'Adult fleece KSh 12,000 for 130 pcs; flannel bedsheets KSh 14,000' },
  'premium-socks-bale': { price: 21000, pieces: 800, unit: 'pairs', weightKg: 45, basis: 'Mixed socks KSh 21,000; paired socks UK KSh 20,000. Count: about 800 paired socks in a Gikomba listing (jiji.co.ke), read 26 December 2026' },
  'children-medium-bale': { price: 18000, pieces: 280, piecesTo: 400, sizes: 'Ages 0–8', basis: 'Children medium rummage KSh 15,000–16,000 for 280–300 pcs; premium baby medium KSh 18,000–19,000 for over 400' },
  'ladies-blouses-bale': { price: 20000, pieces: 250, piecesTo: 300, sizes: 'Mixed adult sizes', basis: 'Poly silk blouses KSh 19,000; cotton blouses KSh 16,000; chiffon tops KSh 19,000 for 250–300 pcs; premium half bale KSh 12,000' },
  'premium-capri-pants-bale': { price: 16000, pieces: 150, weightKg: 45, sizes: 'Mixed adult sizes', basis: 'Three quarter pants KSh 14,000 for 150 pcs; elastic pants KSh 25,000 for 200 pcs' },
  'boys-tshirts-bale': { price: 27000, pieces: 300, sizes: 'Ages 0–12', basis: 'Kids T-shirts KSh 27,000–29,000 for 300 pcs' },
  'mixed-bags-bale': { price: 17000, pieces: 50, basis: 'Mixed handbags KSh 15,250; ladies handbags KSh 18,000 for 50 pcs; school bags KSh 18,500–22,500' },
  'mens-cotton-shirts-250-bale': { price: 35000, sizes: 'Mixed adult sizes', basis: 'Men mixed shirts KSh 30,000 for 180 pcs; our own cotton shirts bale KSh 38,000 for 200 pcs' },

  // Bales the business has posted before without a current price
  'mens-jeans-bale': { price: 24000, pieces: 100, weightKg: 45, sizes: 'Mixed adult sizes', basis: 'Men jeans KSh 19,000 for 100 pcs; men jeans No. 1 KSh 36,000' },
  'creme-men-shirts-bale': { price: 52000, pieces: 250, sizes: 'Mixed adult sizes', basis: 'KSh 52,000 for 250 pcs in an older post by 254 Mitumba Bales; today’s price not confirmed' },
  'skinny-jeans-bale': { price: 22000, pieces: 100, weightKg: 45, sizes: 'Mixed adult sizes', basis: 'Ladies skinny jeans KSh 25,000 for 100 pcs and KSh 17,000' },
  'sweatshirts-bale': { price: 18000, pieces: 120, weightKg: 45, sizes: 'Mixed adult sizes', basis: 'Men sweaters KSh 16,000 for 120 pcs; adult hoods KSh 19,000' },
  'rompers-bale': { price: 22000, pieces: 200, weightKg: 45, sizes: 'Ages 0–6', basis: 'Our own older video says heavy baby rompers from KSh 20,000 to 24,000; baby rompers KSh 20,500 for 200 pcs; baby romper KSh 24,000' },
  'bedding-bale': { price: 18000, pieces: 60, piecesTo: 80, basis: 'Mixed bedsheets KSh 17,000–18,000 for 60–80 pcs; flat bedsheets KSh 20,000' },

  // Bales with a confirmed price: only the usual size mix is added
  'creme-ladies-jeans-bale': { sizes: 'Mixed adult sizes' }, 'creme-kids-jeans-bale': { sizes: 'Ages 1–12' },
  'creme-kids-sneakers-bale': { sizes: 'Children’s sizes, ages 0–12' }, 'kids-canvas-shoes-bale': { sizes: 'Children’s sizes, ages 1–12' },
  'sneakers-bale-30-pairs': { sizes: 'Sizes 38–45' },
  'super-premium-ex-uk-babylight-bale': { sizes: 'Ages 0–8' }, 'super-premium-babylight-bale': { sizes: 'Ages 0–8' },
  'premium-children-winter-mix-bale': { sizes: 'Ages 0–8' }, 'boys-shirts-bale': { sizes: 'Ages 3–15' },
};
for (const id of ['premium-dresses-bale', 'super-premium-dresses-bale', 'premium-thrift-dresses-bale', 'premium-puff-jackets-bale', 'premium-leather-jackets-bale', 'premium-designer-jackets-bale', 'college-jackets-bale', 'premium-sweatshorts-bale', 'beach-hawaii-shorts-bale', 'premium-mixed-shorts-bale', 'hawaii-shirts-bale', 'premium-men-cotton-shirts-bale', 'premium-designer-tshirts-bale', 'premium-mixed-tshirts-bale', 'premium-roundneck-tshirts-bale', 'trackpants-bale', 'crop-tops-bale', 'bodysuits-bale', 'mixed-skirts-bale', 'premium-palazzo-pants-bale', 'super-premium-ladies-tops-bale', 'premium-denim-dungarees-bale']) MARKET[id] = { sizes: 'Mixed adult sizes' };

const has = (p, k) => (k === 'price' ? p.price != null || p.priceRange : k === 'pieces' ? p.quantity || p.pieces != null || p.piecesRange : p[k] != null && p[k] !== '');

/** The record with its gaps filled from the estimates above. `market` lists which fields are estimates. */
export function withMarket(p) {
  const m = MARKET[p.id];
  if (!m) return p;
  const fill = ['price', 'pieces', 'weightKg', 'sizes'].filter((k) => m[k] != null && !has(p, k));
  const out = { ...p, market: fill };
  for (const k of fill) out[k] = m[k];
  if (fill.includes('pieces')) { out.piecesApprox = true; if (m.piecesTo) out.piecesTo = m.piecesTo; if (m.unit) out.piecesUnit = m.unit; out.piecesVary = !!m.vary; }
  return out;
}
