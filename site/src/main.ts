import { buildPhone } from './phone';
import './hero-try';

// The page itself is in index.html. This file only adds the behaviour.
document.documentElement.classList.add('js');

const hero = document.querySelector<HTMLElement>('.hero')!;
const heroPin = document.querySelector<HTMLElement>('.hero-pin')!;
const story = document.querySelector<HTMLElement>('.story')!;
const track = document.querySelector<HTMLElement>('.story-track')!;
const viewport = document.querySelector<HTMLElement>('.story-viewport')!;
const cards = Array.from(document.querySelectorAll<HTMLElement>('.story-card'));
const counter = document.querySelector<HTMLElement>('.story-count')!;
const progressBar = document.querySelector<HTMLElement>('.story-progress span')!;
const previous = document.querySelector<HTMLButtonElement>('.rail-prev')!;
const next = document.querySelector<HTMLButtonElement>('.rail-next')!;
const turningPhone = buildPhone(document.querySelector<HTMLElement>('.phone-scene')!);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 760px)');
/** Too low to hold the chapters on the screen: their text would stay below the edge. The same limit is in style.css. */
const low = window.matchMedia('(max-height: 37.4375em)');
let current = 0;
let queued = false;
let travel = 0;
/** How far the first screen scrolls before it holds, and for how long the phone then turns. */
let turnFrom = 0;
let turnLength = 1;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const nativeRail = () => mobile.matches || low.matches || reducedMotion.matches;

function update() {
  queued = false;
  if (turningPhone && !hero.classList.contains('is-live')) {
    const heroProgress = clamp((-hero.getBoundingClientRect().top - turnFrom) / turnLength);
    const turn = reducedMotion.matches ? -16 : -24 + heroProgress * 360;
    turningPhone.style.transform = reducedMotion.matches ? `rotateX(3deg) rotateY(${turn}deg) rotateZ(5deg)` : `translateY(${-heroProgress * 18}px) rotateX(${8 - heroProgress * 14}deg) rotateY(${turn}deg) rotateZ(${8 - heroProgress * 16}deg)`;
    // Pictures taken with WebKit show the side that faces away on top of the other one, so that side is left out.
    const facing = Math.cos(turn * Math.PI / 180);
    turningPhone.classList.toggle('hides-back', facing > .5);
    turningPhone.classList.toggle('hides-front', facing < -.5);
  }
  const progress = nativeRail() ? clamp(viewport.scrollLeft / Math.max(1, travel)) : clamp(-story.getBoundingClientRect().top / Math.max(1, story.offsetHeight - window.innerHeight));
  track.style.transform = nativeRail() ? '' : `translate3d(${-progress * travel}px,0,0)`;
  current = Math.round(progress * (cards.length - 1));
  counter.textContent = `${String(current + 1).padStart(2, '0')} / 04`;
  progressBar.style.transform = `scaleX(${(current + 1) / cards.length})`;
  previous.disabled = current === 0;
  next.disabled = current === cards.length - 1;
}
function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
function measure() {
  hero.style.setProperty('--pin-height', `${heroPin.offsetHeight}px`);
  turnFrom = -parseFloat(getComputedStyle(heroPin).top) || 0;
  turnLength = Math.max(1, hero.offsetHeight - heroPin.offsetHeight);
  travel = Math.max(0, track.scrollWidth - viewport.clientWidth);
  story.style.height = nativeRail() ? '' : `${window.innerHeight + travel}px`;
  schedule();
}
function goTo(index: number) {
  const destination = Math.max(0, Math.min(cards.length - 1, index));
  const fraction = destination / (cards.length - 1);
  const behavior = reducedMotion.matches ? 'instant' : 'smooth';
  if (nativeRail()) viewport.scrollTo({ left: fraction * travel, behavior });
  else window.scrollTo({ top: window.scrollY + story.getBoundingClientRect().top + fraction * (story.offsetHeight - window.innerHeight), behavior });
}
previous.addEventListener('click', () => goTo(current - 1));
next.addEventListener('click', () => goTo(current + 1));
viewport.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', measure);
reducedMotion.addEventListener('change', measure);
mobile.addEventListener('change', measure);
low.addEventListener('change', measure);
const sizes = new ResizeObserver(measure);
sizes.observe(viewport);
sizes.observe(heroPin);
measure();

// "Free & Plus" stays on this page, so nothing else would close the phone menu behind it.
const menu = document.querySelector<HTMLElement>('.shell-nav')!;
menu.addEventListener('click', event => {
  const link = (event.target as Element).closest('a');
  if (link?.hash && 'popover' in menu && menu.matches(':popover-open')) menu.hidePopover();
});
