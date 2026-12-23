import { mountLayout } from '../components/layout.js';
import { renderHeroArt } from '../components/page-bits.js';
import { contactCards } from '../components/contact-cards.js';
import { BUSINESS } from '../data/business.js';
import { qs } from '../lib/util.js';

mountLayout('about');
renderHeroArt(qs('[data-hero-art]'), ['premium-dresses-bale', 'premium-puff-jackets-bale']);
qs('[data-delivery]').textContent = BUSINESS.deliveryNote;
const cards = qs('[data-contact-cards]');
cards.innerHTML = contactCards();
