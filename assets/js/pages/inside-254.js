import { mountLayout } from '../components/layout.js';
import { videoCard, wireVideos, openVideo } from '../components/video-modal.js';
import { VIDEOS, VIDEO_CATEGORIES } from '../data/videos.js';
import { qs, qsa } from '../lib/util.js';

mountLayout('videos');

const top = [...VIDEOS].filter((v) => v.views).sort((a, b) => b.views - a.views).slice(0, 7);
const topEl = qs('[data-top]');
topEl.innerHTML = top.map((v) => videoCard(v)).join('');
wireVideos(topEl, () => top);

// Only categories that have videos get a tab.
const cats = VIDEO_CATEGORIES.filter((c) => VIDEOS.some((v) => v.cat === c.slug));
const tabs = qs('[data-tabs]');
tabs.innerHTML = [{ slug: '', name: 'All videos' }, ...cats]
  .map((c) => `<button type="button" class="vtab" data-cat="${c.slug}">${c.name} <small>${c.slug ? VIDEOS.filter((v) => v.cat === c.slug).length : VIDEOS.length}</small></button>`)
  .join('');

let current = VIDEOS;
function show(slug) {
  current = slug ? VIDEOS.filter((v) => v.cat === slug) : VIDEOS;
  qsa('.vtab', tabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === slug)));
  qs('[data-grid]').innerHTML = current.map((v) => videoCard(v)).join('');
  qs('[data-vcount]').textContent = `${current.length} video${current.length === 1 ? '' : 's'}, newest first`;
  const u = new URL(location.href);
  slug ? u.searchParams.set('c', slug) : u.searchParams.delete('c');
  history.replaceState(null, '', u);
}
tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) show(b.dataset.cat); });
wireVideos(qs('[data-grid]'), () => current);

const params = new URLSearchParams(location.search);
show(cats.some((c) => c.slug === params.get('c')) ? params.get('c') : '');
if (VIDEOS.some((v) => v.id === params.get('v'))) openVideo(params.get('v'));
