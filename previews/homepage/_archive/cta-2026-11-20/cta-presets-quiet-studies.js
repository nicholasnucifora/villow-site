// Local design study for the hero "Get started" action. Adds a preset picker to
// the private preview rail and a gallery of every idea. Progressive enhancement:
// without this module the page keeps the current button (preset A) exactly.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'timing', note:'As it is today. The hover darkening is instant, because the button has no transition at all.'},
  {key:'b', name:'Ease', group:'timing', note:'The same darkening, given 180ms. One line of difference from A, and the only thing that changes is that it stops snapping.'},
  {key:'c', name:'Slow ease', group:'timing', note:'The same again at 340ms, so you can hear the two timings against each other. Slower reads calmer; too slow reads broken.'},
  {key:'d', name:'Disc warms', group:'where', note:'The pill darkens as it does now, and the mint disc lifts a shade with it. A second surface answering, with nothing moving.'},
  {key:'e', name:'Disc only', group:'where', note:'The opposite: the pill holds its colour completely and only the disc responds. The quietest hover here.'},
  {key:'k', name:'Disc fills', group:'moves', note:'The mint disc grows out to cover the whole pill and the label turns to ink. Real movement, and the arrow still does not go anywhere.'},
  {key:'l', name:'Lift and settle', group:'moves', note:'The pill rises two pixels and grows by a fortieth, on a curve that overshoots a touch before it settles. Movement, with nothing redrawn.'},
  {key:'j', name:'Stronger hover', group:'where', note:'No new behaviour at all — just a bigger step in the darkening that already happens, so the hover actually reads. The one to try if A’s hover is too quiet to notice.'},
  {key:'f', name:'Press', group:'press', note:'Hover is left exactly as it is today. The only addition is three per cent of give under a press, over 70ms — where feedback is actually expected.'},
  {key:'i', name:'Own focus ring', group:'press', note:'The generic amber outline replaced by the button’s own green, at a tighter offset. Keyboard only; a pointer sees no difference.'},
  {key:'g', name:'Inner light', group:'static', note:'A permanent hairline along the top edge, the way a lit surface catches. You will only see it next to A.'},
  {key:'h', name:'Grounded', group:'static', note:'The flat three-pixel shadow swapped for a soft one, so the button sits on the page rather than beside it.'},
];
const groups = [
  {id:'timing', title:'The hover it already has', blurb:'No new behaviour at all — only how long the existing colour change takes.'},
  {id:'moves', title:'These actually move', blurb:'The two with visible movement. Neither touches the arrow, loops, or sweeps anything across the button.'},
  {id:'where', title:'Where the response lands, and how far', blurb:'Still only colour — which surface it falls on, and how big a step it takes. Nothing travels.'},
  {id:'press', title:'Press and focus', blurb:'Hover untouched. These answer the two moments that genuinely want an answer.'},
  {id:'static', title:'Nothing animates', blurb:'Resting refinements only. Hover behaves exactly as it does today.'},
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
        <p class="cta-gallery-note">Move the pointer anywhere over a card and that sample plays its effect, against the current button above it. <b>Hold the change</b> freezes every sample at once for a side-by-side read. Two of these move; the rest are colour, press, focus or a resting detail, so there is nothing to see on a touch screen. B and C differ from A in timing alone, so held open they are identical on purpose.</p>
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
      <p class="cta-motion-note"${reduced.matches ? '' : ' hidden'}>This device prefers reduced motion, so the colour changes snap until <b>Preview motion</b> is switched on in the rail. G, H and I look the same either way.</p>
    </div>
    ${groups.map(group => `<div class="cta-gallery-section"><h3>${group.title}</h3><p>${group.blurb}</p></div>
      <div class="cta-gallery-grid" data-bg="sky">${presets.filter(preset => preset.group === group.id).map(sample).join('')}</div>`).join('')}
    <p class="cta-gallery-foot">Preset A is the live design. Choosing another changes this tab only — nothing is saved to the site, built or published.</p>`;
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
