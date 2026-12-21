const KEY = 'dleep-tools';
const SIZES = [16, 18, 20, 24];
const root = document.documentElement;

type Settings = { size: number; contrast: boolean };

function load(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { size: saved.size in SIZES ? Number(saved.size) : 0, contrast: saved.contrast === true };
  } catch {
    return { size: 0, contrast: false };
  }
}

const settings = load();
const all = (selector: string) => [...document.querySelectorAll<HTMLButtonElement>(selector)];
// The header and the footer each have a set of tools, and both sets stay in step.
const larger = all('[data-larger]');
const smaller = all('[data-smaller]');
const contrast = all('[data-contrast-switch]');
const sizeStatus = document.querySelector<HTMLElement>('[data-size-status]')!;

function apply() {
  // Percentages respect a larger default set in the visitor's own browser.
  root.style.fontSize = settings.size ? `${(SIZES[settings.size] / 16) * 100}%` : '';
  root.toggleAttribute('data-high-contrast', settings.contrast);
  for (const el of contrast) el.setAttribute('aria-checked', String(settings.contrast));
  // aria-disabled keeps keyboard focus on the button at either end of the range.
  for (const el of larger) el.setAttribute('aria-disabled', String(settings.size === SIZES.length - 1));
  for (const el of smaller) el.setAttribute('aria-disabled', String(settings.size === 0));
}

function save() {
  apply();
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage is blocked: the choice still applies to this page.
  }
}

function resize(step: number) {
  settings.size = Math.min(SIZES.length - 1, Math.max(0, settings.size + step));
  save();
  sizeStatus.textContent = `Text size ${settings.size + 1} of ${SIZES.length}`;
}

for (const el of larger) el.addEventListener('click', () => resize(1));
for (const el of smaller) el.addEventListener('click', () => resize(-1));
for (const el of contrast) {
  el.addEventListener('click', () => {
    settings.contrast = !settings.contrast;
    save();
  });
}
apply();

if ('speechSynthesis' in window) {
  const readers = all('[data-read-aloud]');
  let reading = false;
  const setReading = (on: boolean) => {
    reading = on;
    for (const el of readers) el.setAttribute('aria-checked', String(on));
  };
  const toggle = () => {
    speechSynthesis.cancel();
    if (reading) return setReading(false);
    // Short pieces, because some browsers stop partway through long speech.
    const parts = [...document.querySelectorAll<HTMLElement>('main :is(h1, h2, h3, p, li, dt, dd, blockquote)')]
      .filter((el) => !el.closest('[aria-hidden], [hidden]') && !el.querySelector('h2, h3, p, li, blockquote'))
      .map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    setReading(true);
    parts.forEach((text, i) => {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'en-NG';
      if (i === parts.length - 1) speech.onend = () => setReading(false);
      speechSynthesis.speak(speech);
    });
  };
  for (const el of readers) {
    el.hidden = false;
    el.addEventListener('click', toggle);
  }
  window.addEventListener('pagehide', () => speechSynthesis.cancel());
}

const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-button]')!;
const nav = document.querySelector<HTMLElement>('#main-menu')!;
const setMenu = (open: boolean) => {
  menuButton.setAttribute('aria-expanded', String(open));
  nav.toggleAttribute('data-open', open);
};
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.querySelector('header')!.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menuButton.focus();
});

const newsletter = document.querySelector<HTMLFormElement>('[data-newsletter]')!;
newsletter.querySelector('fieldset')!.disabled = false;
newsletter.addEventListener('submit', (event) => {
  event.preventDefault();
  newsletter.querySelector('[role=status]')!.textContent =
    'Newsletter sign-up opens when the site launches. Nothing was sent.';
});
