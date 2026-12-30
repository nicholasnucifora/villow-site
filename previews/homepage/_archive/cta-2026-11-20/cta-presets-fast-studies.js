// Local design study for the hero "Get started" action. Adds a preset picker to
// the private preview rail and a gallery of every idea. Progressive enhancement:
// without this module the page keeps the current button (preset A) exactly.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'instant', note:'The button as it now stands: the pill darkens and the mint disc brightens with it, both the instant the pointer arrives. This is the one you picked, with no transition on it.'},
  {key:'b', name:'Arrow snap', group:'instant', note:'The arrow jumps four pixels and jumps straight back. No transition at all, so there is nothing to wait for and nothing to feel slow.'},
  {key:'g', name:'Lean', group:'instant', note:'The disc and the arrow both shift right at once, so the whole right-hand end leans towards the click. Instant, and the biggest of the instant moves.'},
  {key:'d', name:'Arrow kick', group:'instant', note:'Hover is left completely alone. The arrow kicks five pixels the moment you press, which is the one moment it means anything.'},
  {key:'c', name:'Arrow flick', group:'fast', note:'The same four pixels as B, over 90ms on a hard ease-out. Still immediate at the start, just landed rather than teleported. B against C is the real question.'},
  {key:'e', name:'Disc pop', group:'fast', note:'The disc snaps up a tenth in 80ms and holds there. No travel, and the arrow rides it without moving on its own.'},
  {key:'i', name:'Snap and pop', group:'fast', note:'B and E at the same time: the arrow jumps with no delay while the disc swells behind it. The liveliest here, and still done inside 80ms.'},
  {key:'f', name:'Press', group:'fast', note:'Hover untouched. The whole pill gives two per cent in 60ms when pressed and springs straight back.'},
  {key:'h', name:'Flash', group:'beat', note:'The disc hits near-white on contact and falls back to its hover tone over 220ms. The brightness is instant; only the recovery is timed.'},
];
const groups = [
  {id:'instant', title:'Instant', blurb:'No transition whatsoever. Nothing to wait for, and identical on a reduced-motion device.'},
  {id:'fast', title:'Under a tenth of a second', blurb:'Short enough to read as immediate, with the end of the move smoothed rather than cut.'},
  {id:'beat', title:'Instant, then a short recovery', blurb:'Arrives at once and takes a moment to settle back.'},
];

const root = document.documentElement;
const find = key => presets.find(preset => preset.key === key);
const stored = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
let current = find(stored())?.key || 'a';
let dialog, cards, railName;

function apply(key, {remember = true} = {}) {
  current = find(key)?.key || 'a';
  // The root element carries it before paint; the body copy lets the
  // reduced-motion opt-in use one descendant selector for page and samples.
  root.setAttribute('data-cta', current);
  document.body.setAttribute('data-cta', current);
  if (remember) { try { sessionStorage.setItem(KEY, current); } catch {} }
  if (railName) railName.innerHTML = `${current.toUpperCase()}<span class="cta-rail-current-name"> · ${find(current).name}</span>`;
  for (const card of cards || []) {
    const chosen = card.dataset.preset === current;
    card.classList.toggle('is-current', chosen);
    card.querySelector('.cta-swatch-preset .i-primary').setAttribute('aria-pressed', String(chosen));
    card.querySelector('.cta-card-badge').textContent = chosen ? 'Showing' : '';
  }
}

const button = inner => `<a class="i-primary" role="button" tabindex="0" aria-pressed="false" aria-label="${inner}">Get started <span>${ARROW}</span></a>`;

// Each card carries the current button above the preset, so the difference can
// be read without remembering what the other one looked like. The reference sits
// outside any data-cta scope, which is why the card itself does not carry one.
function sample(preset) {
  const letter = preset.key.toUpperCase();
  const reference = preset.key === 'a' ? '' : `<div class="cta-swatch cta-swatch-now">
      <span class="cta-swatch-tag">Now</span>
      <span class="i-primary" aria-hidden="true">Get started <span>${ARROW}</span></span>
    </div>`;
  return `<div class="cta-card" data-preset="${preset.key}">
    <p class="cta-card-head"><span class="cta-letter">${letter}</span><span>${preset.name}</span><span class="cta-card-badge"></span></p>
    <div class="cta-card-stage">${reference}
      <div class="cta-swatch cta-swatch-preset" data-cta="${preset.key}">
        <span class="cta-swatch-tag">${preset.key === 'a' ? 'Now' : letter}</span>
        ${button(`Show preset ${letter}, ${preset.name}, in the page`)}
      </div>
    </div>
    <p class="cta-card-note">${preset.note}</p>
  </div>`;
}

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'cta-gallery';
  dialog.setAttribute('aria-labelledby', 'cta-gallery-title');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  dialog.innerHTML = `<header class="cta-gallery-head">
      <div>
        <p class="cta-gallery-kicker">Local design study</p>
        <h2 id="cta-gallery-title">Get started button</h2>
        <p class="cta-gallery-note">A is the button as it now stands, with the disc lift you chose, untimed. Everything else is instant or done inside a tenth of a second. Move the pointer anywhere over a card and that sample plays its effect against A above it; <b>Hold the change</b> freezes every sample at once. D and F answer the press rather than the hover, so hold them or click them to see anything.</p>
      </div>
      <button type="button" class="cta-gallery-dismiss">Close</button>
    </header>
    ${reduced.matches ? `<p class="cta-motion-banner">
      <b>This device has reduced motion switched on.</b> The samples below animate anyway so you can judge them, but the real button on the page stays still until motion is released for the preview.
      <button type="button" class="cta-motion-release" aria-pressed="false">Release motion on the page</button>
    </p>` : ''}
    <div class="cta-gallery-bar">
      <span>Sample background</span>
      <div class="cta-bg-chips" role="group" aria-label="Sample background">
        <button type="button" data-bg="sky" aria-pressed="true">Hero sky</button>
        <button type="button" data-bg="sage" aria-pressed="false">Closing sage</button>
        <button type="button" data-bg="paper" aria-pressed="false">Paper</button>
      </div>
      <button type="button" class="cta-demo-toggle" aria-pressed="false">Hold the change</button>
      <p class="cta-motion-note"${reduced.matches ? '' : ' hidden'}>This device prefers reduced motion. A, B, D and G have no transition to stop, so they behave the same either way.</p>
    </div>
    ${groups.map(group => `<div class="cta-gallery-section"><h3>${group.title}</h3><p>${group.blurb}</p></div>
      <div class="cta-gallery-grid" data-bg="sky">${presets.filter(preset => preset.group === group.id).map(sample).join('')}</div>`).join('')}
    <p class="cta-gallery-foot">A is the local design as it stands. Choosing another changes this tab only — nothing is saved to the site, built or published.</p>`;
  document.body.append(dialog);
  cards = [...dialog.querySelectorAll('.cta-card')];

  const hold = dialog.querySelector('.cta-demo-toggle');
  const held = () => hold.getAttribute('aria-pressed') === 'true';
  const choose = card => { apply(card.dataset.preset); dialog.close('chosen'); };
  for (const card of cards) {
    const pick = card.querySelector('.cta-swatch-preset .i-primary');
    pick.addEventListener('click', event => { event.preventDefault(); choose(card); });
    pick.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(card); }
    });
    // Hovering a 180px button to see a 200ms change is a poor way to judge one.
    // Anywhere on the card plays it, at its own speed, beside the current button.
    const play = on => { if (!held()) pick.classList.toggle('is-demo', on); };
    card.addEventListener('pointerenter', () => play(true));
    card.addEventListener('pointerleave', () => play(false));
    pick.addEventListener('focus', () => play(true));
    pick.addEventListener('blur', () => play(false));
  }
  const release = dialog.querySelector('.cta-motion-release');
  release?.addEventListener('click', () => {
    document.body.toggleAttribute('data-r-preview-motion');
    const on = document.body.hasAttribute('data-r-preview-motion');
    release.setAttribute('aria-pressed', String(on));
    release.textContent = on ? 'Motion released' : 'Release motion on the page';
  });
  // Several presets only differ while the pointer is on the button, which is
  // impossible to compare across cards and impossible to see on a touch screen.
  hold.addEventListener('click', () => {
    const on = !held();
    hold.setAttribute('aria-pressed', String(on));
    hold.textContent = on ? 'Holding the change' : 'Hold the change';
    for (const sample of dialog.querySelectorAll('.cta-card-stage .i-primary')) sample.classList.toggle('is-demo', on);
  });
  const chips = [...dialog.querySelectorAll('.cta-bg-chips button')];
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      for (const grid of dialog.querySelectorAll('.cta-gallery-grid')) grid.dataset.bg = chip.dataset.bg;
    });
  }
  dialog.querySelector('.cta-gallery-dismiss').addEventListener('click', () => dialog.close());
  reduced.addEventListener('change', () => { dialog.querySelector('.cta-motion-note').hidden = !reduced.matches; });
  // Samples carry their own preset, so the page preset steps aside while the
  // gallery is open; closing without a choice puts it straight back.
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'chosen') return;
    apply(dialog.dataset.restore, {remember:false});
  });
}

function openGallery() {
  if (!dialog) build();
  dialog.dataset.restore = current;
  dialog.returnValue = '';
  apply(current, {remember:false});
  root.removeAttribute('data-cta');
  document.body.removeAttribute('data-cta');
  dialog.showModal();
}

function mount() {
  if (!document.querySelector('.i-primary')) return;
  const row = document.querySelector('.study-navigation .study-navigation-row');
  if (!row) return;
  const rail = document.createElement('div');
  rail.className = 'cta-rail';
  rail.setAttribute('role', 'group');
  rail.setAttribute('aria-label', 'Get started button study');
  rail.innerHTML = `<span class="cta-rail-label">Button</span>
    <button type="button" class="cta-rail-step" data-step="-1" aria-label="Previous button idea">&lsaquo;</button>
    <span class="cta-rail-current" aria-live="polite"></span>
    <button type="button" class="cta-rail-step" data-step="1" aria-label="Next button idea">&rsaquo;</button>
    <button type="button" class="cta-rail-all">All ideas</button>`;
  row.insertBefore(rail, row.querySelector('.preview-rail-status, .r-motion-preview'));
  railName = rail.querySelector('.cta-rail-current');
  for (const step of rail.querySelectorAll('.cta-rail-step')) {
    step.addEventListener('click', () => {
      // The gallery groups the presets; the stepper walks them in letter order.
      const order = [...presets].sort((one, two) => one.key.localeCompare(two.key));
      const at = order.findIndex(preset => preset.key === current);
      apply(order[(at + Number(step.dataset.step) + order.length) % order.length].key);
    });
  }
  rail.querySelector('.cta-rail-all').addEventListener('click', openGallery);
  apply(current, {remember:false});
}

mount();
