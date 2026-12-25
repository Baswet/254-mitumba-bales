// "Inside 254" video library. Every video is the business's own, hosted here (data/video-files.js), and plays in our
// player (components/bale-player.js). Bale videos come from the catalogue, so adding a bale with a video adds it here too.
// EXTRA holds posts that are not one listed bale. Titles and descriptions follow the captions.
import { PRODUCTS } from './catalogue.js';
import { VIDEO_FILES } from './video-files.js';
import { coverName } from '../components/bale-art.js';

export const VIDEO_CATEGORIES = [
  { slug: 'ladies', name: 'Ladies’ bales' },
  { slug: 'men', name: 'Men’s & unisex bales' },
  { slug: 'kids', name: 'Children’s bales' },
  { slug: 'shoes', name: 'Shoes' },
  { slug: 'bags', name: 'Bags & caps' },
  { slug: 'outerwear', name: 'Jackets' },
  { slug: 'samples', name: 'Customer samples' },
  { slug: 'tips', name: 'Buying tips' },
];

const EXTRA = [
  { id: '7712897102522682632', cat: 'kids', title: 'Creme jeans for kids', desc: 'New creme-grade jeans for kids.', cover: 'kids-jeans-light', date: '2026-11-27', views: 129300, product: 'creme-kids-jeans-bale' },
  { id: '7712789922737835282', cat: 'ladies', title: 'Premium dresses sneak peek', desc: 'A first look at premium dresses.', cover: 'dresses-print-colour', date: '2026-11-27', product: 'super-premium-dresses-bale' },
  { id: '7713916035128184082', cat: 'shoes', title: 'Sneakers bale', desc: 'Sneakers, straight from the bale.', cover: 'sneakers-heap-red', date: '2026-11-30', product: 'sneakers-bale-30-pairs' },
  { id: '7713638427962526983', cat: 'shoes', title: 'Kids sneakers', desc: 'Kids sneakers in stock.', cover: 'kids-sneakers-pink-studio', date: '2026-11-29', product: 'creme-kids-sneakers-bale' },
  { id: '7722177662231498002', cat: 'bags', title: 'Premium schoolbags', desc: 'Schoolbags in stock, December 2026.', cover: 'school-bags-shop', date: '2026-12-22', product: 'premium-schoolbags-bale' },
  { id: '7706848329837088018', cat: 'tips', title: 'Start with one bale', desc: 'New to mitumba? Start with a single bale.', cover: 'bales-wall-colour', date: '2026-11-11' },
  { id: '7715019217308798215', cat: 'shoes', title: 'Creme unisex sneakers', desc: 'A 30-pair bale in mixed sizes. KSh 31,000 with free delivery.', cover: 'sneakers-shelves', date: '2026-12-03', product: 'sneakers-bale-30-pairs' },
  { id: '7711785047791029511', cat: 'tips', title: 'Children’s clothes from 11K to 65K', desc: 'What children’s bales cost.', cover: 'fleece-rack', date: '2026-11-24' },
];

const SAMPLES = ['premium-children-winter-mix-bale', 'premium-dresses-bale', 'super-premium-ladies-tops-bale'];

const fromBales = PRODUCTS.filter((p, n) => p.published !== false && p.video && !p.video.similar && PRODUCTS.findIndex((x) => x.video?.id === p.video.id) === n).map((p) => ({
  id: p.video.id,
  file: p.video.file,
  sound: p.video.sound,
  cat: SAMPLES.includes(p.id) ? 'samples' : p.category,
  title: p.videoTitle || p.name.replace(/ Bale\b/, ''),
  desc: p.description.replace(/ Ask us for the price and piece count\.$/, ''),
  cover: coverName(p),
  date: p.postedAt,
  views: p.video.views,
  product: p.id,
}));

// A post is listed once, even when a bale and EXTRA both name it.
export const VIDEOS = [...fromBales, ...EXTRA.filter((x) => VIDEO_FILES[x.id] && !fromBales.some((v) => v.id === x.id)).map((x) => ({ ...x, ...VIDEO_FILES[x.id] }))].sort((a, b) => b.date.localeCompare(a.date));
export const videoCategory = (slug) => VIDEO_CATEGORIES.find((c) => c.slug === slug);
