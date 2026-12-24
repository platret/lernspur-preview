/**
 * "Halte deinen ersten Moment fest": turns the phone in the hero to the front, brings it to a size
 * one can write on and starts the demo inside it. Until then the phone is the still picture.
 */
const hero = document.querySelector<HTMLElement>('.hero')!;
const scene = hero.querySelector<HTMLElement>('.phone-scene')!;
const model = hero.querySelector<HTMLElement>('.phone-model')!;
const copy = hero.querySelector<HTMLElement>('.hero-copy')!;
const start = hero.querySelector<HTMLButtonElement>('.try-start')!;
const guide = hero.querySelector<HTMLElement>('.try-guide')!;
const status = hero.querySelector<HTMLElement>('.try-status')!;
const examples = Array.from(hero.querySelectorAll<HTMLButtonElement>('.try-examples button'));
const again = hero.querySelector<HTMLButtonElement>('.try-again')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
/** Text above the phone instead of beside it, see hero-try.css. */
const stacked = matchMedia('(max-width: 760px)');
const typesWithKeyboard = matchMedia('(hover: hover) and (pointer: fine)');

type App = ReturnType<typeof import('./hero-app')['runInPhone']>;
let app: App | null = null;
let loading: Promise<typeof import('./hero-app')> | null = null;
/* A failed attempt is forgotten, so the next tap tries again. */
const load = () => loading ??= import('./hero-app').catch(error => { loading = null; throw error; });

type Step = 'write' | 'save' | 'saved' | 'browse';
const words: Record<Step, string> = {
  write: 'Was hast du heute gemacht? Schreib einen Satz ins Telefon oder nimm ein Beispiel.',
  save: 'Tippe jetzt im Telefon auf «Moment festhalten».',
  saved: 'Dein Moment ist im Journal. Tippe ihn an, um ihn zuzuordnen.',
  browse: 'Schau dich um. Unter «Festhalten» schreibst du deinen nächsten Moment.',
};
let step: Step | null = null;
function show(next: Step) {
  if (step === next) return;
  step = next;
  status.textContent = words[next];
  guide.dataset.step = next;
}

function onDraft(filled: boolean, text: string) {
  show(filled ? 'save' : 'write');
  // An example never replaces what someone has written.
  const own = Boolean(text.trim()) && !examples.some(button => button.dataset.text === text);
  for (const button of examples) button.disabled = own;
}

/** A spring that goes past its goal once, by about two hundredths. Browsers without linear() get a plain curve that slows down. */
const spring = CSS.supports('transition-timing-function', 'linear(0, 1)')
  ? 'linear(0, .034, .121, .24, .372, .502, .622, .725, .81, .877, .927, .963, .988, 1.003, 1.012, 1.016, 1.017, 1.016, 1.013, 1.01, 1.007, 1.005, 1.003, 1.001, 1)'
  : 'cubic-bezier(.2, .8, .2, 1)';
const angle = (axis: string, fallback: number) => Number(model.style.transform.match(new RegExp(`rotate${axis}\\((-?[\\d.]+)deg`))?.[1] ?? fallback);

function turnToFront() {
  const before = scene.getBoundingClientRect();
  const title = copy.getBoundingClientRect().top;
  const tilt = { x: angle('X', 8), y: angle('Y', -24), z: angle('Z', 8) };
  // Without the turning phone's long scroll the page starts at the top again, where the phone already stood on the screen.
  hero.classList.add('is-live');
  // Close to the front the back is out of sight anyway, and its edges do not fit the new size.
  hero.classList.toggle('is-front', Math.cos(tilt.y * Math.PI / 180) > .5);
  model.style.transform = '';
  model.classList.remove('hides-front', 'hides-back');
  if (scrollY > 0) scrollTo({ top: Math.min(scrollY, hero.offsetTop), behavior: 'instant' });
  if (reducedMotion.matches) { hero.classList.add('is-settled'); return; }
  const after = scene.getBoundingClientRect();
  const dx = before.left + before.width / 2 - after.left - after.width / 2;
  const dy = before.top + before.height / 2 - after.top - after.height / 2;
  const turns = Math.round(tilt.y / 360) * 360;
  const move = model.animate([
    { transform: `translate(${dx}px,${dy}px) scale(${before.width / after.width}) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) rotateZ(${tilt.z}deg)` },
    { transform: `translate(0px,0px) scale(1) rotateX(0deg) rotateY(${turns}deg) rotateZ(0deg)` },
  ], { duration: 850, easing: spring });
  move.finished.catch(() => undefined).then(() => hero.classList.add('is-settled'));
  if (!stacked.matches) copy.animate([{ transform: `translateY(${title - copy.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 850, easing: spring });
}

async function begin() {
  if (app || start.getAttribute('aria-busy') === 'true') return;
  start.setAttribute('aria-busy', 'true');
  try {
    const { runInPhone } = await load();
    const screen = scene.querySelector<HTMLElement>('.phone-screen')!;
    scene.removeAttribute('role');
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', 'Lernspur zum Ausprobieren');
    app = runInPhone(screen, {
      onDraft,
      onSaved: () => show('saved'),
      // After saving, the journal opens by itself and the text already speaks about it.
      onTab: tab => { if (tab !== 'capture' && !(tab === 'journal' && step === 'saved')) show('browse'); },
    });
  } catch {
    // Not loaded, for example without a connection: the demo page is the other way in.
    location.href = hero.querySelector<HTMLAnchorElement>('.try-all')!.href;
    return;
  } finally { start.removeAttribute('aria-busy'); }
  turnToFront();
  guide.hidden = false;
  start.hidden = true;
  show('write');
  // On a phone the keyboard would cover half of the app, so it waits for a tap on the note.
  if (typesWithKeyboard.matches) app.focusNote();
  else status.focus({ preventScroll: true });
  const behavior = reducedMotion.matches ? 'instant' : 'smooth';
  if (stacked.matches) guide.scrollIntoView({ block: 'start', behavior });
  else scene.scrollIntoView({ block: 'nearest', behavior });
}

start.addEventListener('click', () => void begin());
scene.addEventListener('click', () => void begin());
for (const target of [start, scene]) for (const type of ['pointerenter', 'touchstart', 'focusin']) target.addEventListener(type, () => { load().catch(() => undefined); }, { once: true, passive: true });
for (const button of examples) button.addEventListener('click', () => app?.write(button.dataset.text!));
again.addEventListener('click', () => {
  app?.write('');
  if (typesWithKeyboard.matches) app?.focusNote(); else status.focus({ preventScroll: true });
});
