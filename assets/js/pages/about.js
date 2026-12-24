import { mountLayout } from '../components/layout.js';
import { contactList } from '../components/contact-cards.js';
import { mountGallery } from '../components/lightbox.js';
import { pic } from '../components/bale-art.js';
import { BUSINESS } from '../data/business.js';
import { STORE_SHOTS, RAIL_SHOTS } from '../data/gallery.js';
import { qs } from '../lib/util.js';

mountLayout('about');
qs('[data-banner]').innerHTML = pic('container-offloading-gikomba', { sizes: '100vw', eager: true });
mountGallery(qs('[data-store]'), STORE_SHOTS.slice(1));
mountGallery(qs('[data-rack]'), RAIL_SHOTS);
qs('[data-delivery]').textContent = BUSINESS.deliveryNote;
qs('[data-contact-cards]').innerHTML = contactList();
