// The bale video player: one bale, one video, nothing else. The file is hosted with the website and plays in the
// browser's own <video>. It starts only after the visitor presses play, and nothing loads from another site.
// Copies without sound (see tools/build_videos.py) get no sound buttons.
import { I } from './icons.js';
import { esc, qs } from '../lib/util.js';

const ICON = {
  pause: '<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  sound: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  mute: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5m0-5-5 5"/></svg>',
  full: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
};
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let active = null; // only one bale video plays at a time

/**
 * @param {HTMLElement} box the frame; whatever is inside is replaced
 * @param {{file: string, sound?: boolean, title: string, poster: string}} v poster is ready-made <img> html
 * @returns {{stop(): void}}
 */
export function playBale(box, v) {
  active?.stop();
  box.innerHTML = `<div class="bp" data-state="loading">
    <div class="bp__screen"><video src="${esc(v.file)}" playsinline${v.sound ? '' : ' muted'} preload="metadata" aria-label="Video: ${esc(v.title)}"></video></div>
    <button type="button" class="bp__cover" data-bp="toggle" aria-label="Play or pause the video">${v.poster}<span class="bp__big">${I.play}</span></button>
    <p class="bp__wait" role="status">Loading the video…</p>
    <div class="bp__fail" hidden><p><b>This video cannot play here right now.</b></p><button type="button" class="btn btn--ghost" data-bp="retry">Try again</button></div>
    <div class="bp__bar">
      <button type="button" data-bp="toggle" aria-label="Pause">${ICON.pause}</button>
      <input type="range" min="0" max="1000" value="0" data-seek aria-label="Position in the video">
      <span class="bp__time" data-time>0:00</span>
      ${v.sound ? `<button type="button" data-bp="mute" aria-label="Turn sound off" aria-pressed="false">${ICON.sound}</button><input type="range" class="bp__vol" min="0" max="100" value="100" data-vol aria-label="Volume">` : ''}
      <button type="button" class="bp__speed" data-bp="speed" aria-label="Playing speed 1x">1x</button>
      <button type="button" data-bp="full" aria-label="Full screen">${ICON.full}</button>
    </div></div>`;
  const el = qs('.bp', box), film = qs('video', el), seek = qs('[data-seek]', el), time = qs('[data-time]', el);
  let muted = false, length = 0, seeking = false;

  const set = (s) => {
    if (el.dataset.state === 'failed' && s !== 'loading') return;
    el.dataset.state = s;
    qs('.bp__fail', el).hidden = s !== 'failed';
    const b = qs('.bp__bar [data-bp="toggle"]', el);
    const on = s === 'playing' || s === 'loading';
    b.innerHTML = on ? ICON.pause : I.play;
    b.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (s === 'playing' || s === 'failed') clearTimeout(slow);
  };
  const tick = (now, all) => {
    length = all || length;
    if (!length || seeking) return;
    seek.value = Math.round((now / length) * 1000);
    seek.setAttribute('aria-valuetext', `${clock(now)} of ${clock(length)}`);
    time.textContent = `${clock(now)} / ${clock(length)}`;
  };
  let slow = setTimeout(() => el.dataset.state === 'loading' && set('failed'), 20000);
  film.addEventListener('playing', () => set('playing'));
  film.addEventListener('pause', () => set(film.ended ? 'ended' : 'paused'));
  film.addEventListener('ended', () => set('ended'));
  film.addEventListener('waiting', () => set('loading'));
  film.addEventListener('error', () => set('failed'));
  film.addEventListener('timeupdate', () => tick(film.currentTime, film.duration));
  film.play().catch(() => film.error || set('paused'));
  // Some browsers refuse full screen (inside the Facebook app, for example): the video then fills the page instead.
  const wide = (on) => { el.classList.toggle('bp--wide', on); document.documentElement.classList.toggle('has-wide', on); };
  const full = () => {
    if (el.classList.contains('bp--wide')) wide(false);
    else if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => wide(true));
    else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
    else wide(true);
  };
  const leave = (e) => { if (e.key === 'Escape' && el.classList.contains('bp--wide')) { e.preventDefault(); e.stopPropagation(); wide(false); } };
  addEventListener('keydown', leave, true);
  const toggle = () => (el.dataset.state === 'playing' ? film.pause() : film.play().catch(() => 0));
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bp]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.bp === 'toggle') toggle();
    if (b.dataset.bp === 'retry') playBale(box, v);
    if (b.dataset.bp === 'mute') {
      muted = !muted;
      film.muted = muted;
      b.innerHTML = muted ? ICON.mute : ICON.sound;
      b.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
      b.setAttribute('aria-pressed', String(muted));
    }
    if (b.dataset.bp === 'speed') {
      film.playbackRate = { 1: 1.25, 1.25: 1.5, 1.5: 2, 2: 0.75, 0.75: 1 }[film.playbackRate] || 1;
      b.textContent = `${film.playbackRate}x`;
      b.setAttribute('aria-label', `Playing speed ${film.playbackRate}x`);
    }
    if (b.dataset.bp === 'full') full();
  });
  seek.addEventListener('input', () => { seeking = true; if (length) time.textContent = `${clock((seek.value / 1000) * length)} / ${clock(length)}`; });
  seek.addEventListener('change', () => { seeking = false; const s = (seek.value / 1000) * length; film.currentTime = s; });
  qs('[data-vol]', el)?.addEventListener('input', (e) => { film.volume = e.target.value / 100; film.muted = false; });
  const me = { stop() { clearTimeout(slow); removeEventListener('keydown', leave, true); wide(false); film.pause(); if (active === me) active = null; if (box.contains(el)) box.innerHTML = ''; } };
  active = me;
  return me;
}
