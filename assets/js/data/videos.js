// "Inside the Bales" video library. Every video is a post on @254mitumbabales and plays in TikTok's own
// player. Bale videos come from the catalogue, so adding a bale with a video adds it here too.
// EXTRA holds posts that are not one listed bale. Titles and descriptions follow the captions.
import { PRODUCTS } from './catalogue.js';
import { coverName } from '../components/bale-art.js';

export const VIDEO_CATEGORIES = [
  { slug: 'ladies', name: 'Ladies’ bales' },
  { slug: 'men', name: 'Men’s & unisex bales' },
  { slug: 'kids', name: 'Children’s bales' },
  { slug: 'shoes', name: 'Shoes' },
  { slug: 'bags', name: 'Bags' },
  { slug: 'outerwear', name: 'Jackets' },
  { slug: 'samples', name: 'Customer samples' },
  { slug: 'tips', name: 'Buying tips' },
];

const EXTRA = [
  { id: '7712897102522682632', cat: 'kids', title: 'Creme jeans for kids', desc: 'One of our most watched stock videos: new creme-grade kids jeans.', cover: 'kids-jeans-light', date: '2026-11-27', views: 129300, product: 'creme-kids-jeans-bale' },
  { id: '7712789922737835282', cat: 'ladies', title: 'Premium dresses sneak peek', desc: 'A first look at premium dresses.', cover: 'dresses-print-colour', date: '2026-11-27', product: 'super-premium-dresses-bale' },
  { id: '7713916035128184082', cat: 'shoes', title: 'Sneakers bale', desc: 'Pairs from a sneakers bale.', cover: 'sneakers-pile', date: '2026-11-30', product: 'sneakers-bale-30-pairs' },
  { id: '7713638427962526983', cat: 'shoes', title: 'Kids sneakers', desc: 'Kids sneakers in stock.', cover: 'kids-sneakers-pink', date: '2026-11-29', product: 'creme-kids-sneakers-bale' },
  { id: '7722177662231498002', cat: 'bags', title: 'Premium schoolbags', desc: 'Schoolbags in stock, December 2026.', cover: 'bales-container-doors', date: '2026-12-22', product: 'premium-schoolbags-bale' },
  { id: '7706848216427384071', cat: 'samples', title: 'Ladies’ tops, Kasarani customer', desc: 'Sample ladies’ tops from a customer in Kasarani.', cover: 'bales-wall-colour', date: '2026-11-11' },
  { id: '7706848329837088018', cat: 'tips', title: 'Start with one bale', desc: 'Thinking of starting? You can begin with a single bale. Shown with a wall of sneakers.', cover: 'sneakers-maroon-hand', date: '2026-11-11' },
  { id: '7715019217308798215', cat: 'shoes', title: 'Creme unisex sneakers', desc: 'A 30-pair bale in mixed sizes, advertised at KSh 31,000 with free delivery.', cover: 'sneakers-shelves', date: '2026-12-03', product: 'sneakers-bale-30-pairs' },
  { id: '7711785047791029511', cat: 'tips', title: 'Children’s clothes from 11K to 65K', desc: 'The range of prices for children’s bales.', cover: 'bales-boys-tshirts-stack', date: '2026-11-24' },
];

const SAMPLES = ['premium-children-winter-mix-bale', 'premium-dresses-bale'];

const fromBales = PRODUCTS.filter((p) => p.published !== false && p.video).map((p) => ({
  id: p.video.id,
  cat: SAMPLES.includes(p.id) ? 'samples' : p.category,
  title: p.name.replace(/ Bale\b/, ''),
  desc: p.description.replace(/ Ask us for the price and piece count\.$/, '').replace(/^.*?(Our video shows)/, 'This video shows'),
  cover: coverName(p),
  date: p.postedAt,
  views: p.video.views,
  product: p.id,
}));

export const VIDEOS = [...fromBales, ...EXTRA].sort((a, b) => b.date.localeCompare(a.date));
export const videoCategory = (slug) => VIDEO_CATEGORIES.find((c) => c.slug === slug);
