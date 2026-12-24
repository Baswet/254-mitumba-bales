// "The journey of a bale": six of our own photographs in order, container to rail.
// Wide screens: every photograph stands in the row and the current one opens like a container door.
// Phones: one large photograph at a time in a normal sideways scroll, so swiping never blocks the page.
import { pic } from './bale-art.js';
import { createViewer } from './lightbox.js';
import { I } from './icons.js';
import { onSwipe, qs, qsa } from '../lib/util.js';

/** @param steps [{name, title, text, fx}] fx: which part of the photo shows while its door is nearly closed (0 left to 1 right) */
export function mountJourney(root, steps) {
  const n = steps.length;
  const track = qs('[data-trip-track]', root);
  const small = matchMedia('(max-width: 760px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0;

  track.innerHTML = steps.map((s, i) => `<li class="trip__step" style="--fx:${s.fx}"><button type="button" data-step="${i}">${pic(s.name, { sizes: '(max-width: 760px) 86vw, 52vw' })}<b aria-hidden="true">${i + 1}</b></button></li>`).join('');
  qs('[data-trip-say]', root).innerHTML = steps.map((s) => `<div class="trip__cap"><p class="h-sec">${s.title}</p><p>${s.text}</p></div>`).join('');
  qs('[data-trip-nav]', root).innerHTML = `<span class="trip__count" data-trip-count></span>
    <button type="button" class="trip__arrow" data-go="-1" aria-label="Previous photograph">${I.back}</button><button type="button" class="trip__arrow" data-go="1" aria-label="Next photograph">${I.arrow}</button>`;

  const cells = qsa('.trip__step', root);
  const caps = qsa('.trip__cap', root);
  const open = createViewer(steps.map((s) => ({ name: s.name, caption: s.title })));

  const paint = (i) => {
    at = i;
    cells.forEach((c, k) => {
      c.classList.toggle('is-open', k === i);
      const b = c.firstElementChild;
      b.setAttribute('aria-label', k === i ? `Open the full photograph: ${steps[k].title}` : `Show photograph ${k + 1}: ${steps[k].title}`);
      k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
    caps.forEach((c, k) => { c.classList.toggle('is-on', k === i); c.setAttribute('aria-hidden', String(k !== i)); });
    qs('[data-trip-count]', root).innerHTML = `<b>${i + 1}</b> / ${n}`;
    root.style.setProperty('--done', i / (n - 1));
    qsa('[data-go]', root).forEach((b) => b.setAttribute('aria-disabled', String(i + Number(b.dataset.go) < 0 || i + Number(b.dataset.go) >= n)));
  };
  const spot = (i) => cells[i].offsetLeft - (track.clientWidth - cells[i].offsetWidth) / 2;
  const go = (i) => {
    i = Math.max(0, Math.min(n - 1, i));
    if (i === at) return;
    if (small.matches) track.scrollTo({ left: spot(i), behavior: calm.matches ? 'auto' : 'smooth' });
    paint(i);
  };

  root.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]'), arrow = e.target.closest('[data-go]');
    if (arrow) go(at + Number(arrow.dataset.go));
    else if (step) Number(step.dataset.step) === at ? open(at) : go(Number(step.dataset.step));
  });
  root.addEventListener('keydown', (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const inTrack = track.contains(document.activeElement);
    go(to);
    if (inTrack) cells[at].firstElementChild.focus({ preventScroll: true });
  });
  onSwipe(track, (d) => { if (!small.matches) go(at + d); });

  // Phones: the caption follows whichever photograph the finger has brought to the middle.
  let t = 0;
  track.addEventListener('scroll', () => {
    if (!small.matches) return;
    clearTimeout(t);
    t = setTimeout(() => {
      let best = 0;
      cells.forEach((c, k) => { if (Math.abs(spot(k) - track.scrollLeft) < Math.abs(spot(best) - track.scrollLeft)) best = k; });
      if (best !== at) paint(best);
    }, 70);
  }, { passive: true });
  small.addEventListener('change', () => { track.scrollLeft = small.matches ? spot(at) : 0; });

  paint(0);
}
