import { mountLayout } from '../components/layout.js';
import { renderHeroArt } from '../components/page-bits.js';
import { contactCards } from '../components/contact-cards.js';
import { BUSINESS } from '../data/business.js';
import { mountGallery } from '../components/lightbox.js';
import { STORE_SHOTS, RAIL_SHOTS } from '../data/gallery.js';
import { qs } from '../lib/util.js';

mountLayout('about');
mountGallery(qs('[data-store]'), [...STORE_SHOTS.slice(0, 4), ...RAIL_SHOTS]);
renderHeroArt(qs('[data-hero-art]'), ['premium-dresses-bale', 'premium-puff-jackets-bale']);
qs('[data-delivery]').textContent = BUSINESS.deliveryNote;
const cards = qs('[data-contact-cards]');
cards.innerHTML = contactCards();
