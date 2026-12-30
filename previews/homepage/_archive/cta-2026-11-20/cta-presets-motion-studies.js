// Local design study for the hero "Get started" action. Adds a preset picker to
// the private preview rail and a gallery of every idea. Progressive enhancement:
// without this module the page keeps the current button (preset A) exactly.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'disc', note:'The button as it is today, with no response of its own beyond the existing darkening on hover.'},
  {key:'b', name:'Arrow nudge', group:'disc', note:'The arrow eases three pixels right and settles back, and the disc lightens a shade. The smallest possible version of the idea.'},
  {key:'c', name:'Disc grows', group:'disc', note:'The mint disc opens up a tenth while the arrow holds still. Movement without anything travelling.'},
  {key:'h', name:'Arrow draws', group:'disc', note:'The arrow strokes itself in from the tail, like it is being written. Nothing moves out of place.'},
  {key:'i', name:'Disc inverts', group:'disc', note:'The disc takes the ink and the arrow takes the mint. A colour swap inside the disc only.'},
  {key:'j', name:'Disc ring', group:'disc', note:'One mint ring leaves the disc and fades. A single beat, not a repeating pulse.'},
  {key:'m', name:'Soft swap', group:'disc', note:'The gentler hand-off: the arrow fades out to the right and back in from the left, half the travel of the version you found odd.'},
  {key:'e', name:'Lift', group:'button', note:'The pill rises two pixels and its existing flat shadow deepens with it. No colour change beyond the current one.'},
  {key:'f', name:'Sheen', group:'button', note:'One slow highlight crosses the dark pill, behind the label. The disc and arrow are untouched.'},
  {key:'g', name:'Halo', group:'button', note:'A soft mint ring fades in around the pill. Nothing moves at all — the quietest of the set.'},
  {key:'n', name:'Gentle wake', group:'button', note:'The whole button scales up by two per cent, the disc by four. It notices you without stepping anywhere.'},
  {key:'o', name:'House blend', group:'button', note:'Lift, arrow nudge and a brighter disc together, and it settles flat when pressed. The most finished of the set.'},
  {key:'d', name:'Quick press', group:'press', note:'The pressable idea without the lag: nothing happens on hover, and the pill scales down for ninety milliseconds under a press.'},
  {key:'k', name:'Settle', group:'press', note:'The arrow slides into place once as the page arrives, then stays still for good. Hover still nudges it.'},
  {key:'l', name:'Disc breath', group:'press', note:'The disc scales by four per cent over five and a half seconds, on a loop. The only one that moves unprompted.'},
];
const groups = [
  {id:'disc', title:'The arrow and its disc', blurb:'Everything else stays exactly as it is; only the right-hand end responds.'},
  {id:'button', title:'The whole button', blurb:'The pill itself answers, without changing its shape, radius or colours.'},
  {id:'press', title:'Press, arrival and idle', blurb:'Responses that are not about hover. Reduced-motion devices keep these still until the rail’s motion opt-in is on.'},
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
    const chosen = card.dataset.cta === current;
    card.classList.toggle('is-current', chosen);
    card.querySelector('.i-primary').setAttribute('aria-pressed', String(chosen));
    card.querySelector('.cta-card-badge').textContent = chosen ? 'Showing' : '';
  }
}

function sample(preset) {
  return `<div class="cta-card" data-cta="${preset.key}">
    <p class="cta-card-head"><span class="cta-letter">${preset.key.toUpperCase()}</span><span>${preset.name}</span><span class="cta-card-badge"></span></p>
    <div class="cta-card-stage"><a class="i-primary" role="button" tabindex="0" aria-pressed="false" aria-label="Show preset ${preset.key.toUpperCase()}, ${preset.name}, in the page">Get started <span>${ARROW}</span></a></div>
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
        <p class="cta-gallery-note">Fifteen ways to give the current button a little more life. Every one leaves it exactly as it is at rest — same pill, radius, ink, mint disc and arrow — and changes only how it answers a hover, a press or the page arriving. Hover or focus a sample to see it, then choose one to show it in the hero and the closing invitation.</p>
      </div>
      <button type="button" class="cta-gallery-dismiss">Close</button>
    </header>
    <div class="cta-gallery-bar">
      <span>Sample background</span>
      <div class="cta-bg-chips" role="group" aria-label="Sample background">
        <button type="button" data-bg="sky" aria-pressed="true">Hero sky</button>
        <button type="button" data-bg="sage" aria-pressed="false">Closing sage</button>
        <button type="button" data-bg="paper" aria-pressed="false">Paper</button>
      </div>
      <p class="cta-motion-note"${reduced.matches ? '' : ' hidden'}>This device prefers reduced motion, so every preset stays still until <b>Preview motion</b> is switched on in the rail.</p>
    </div>
    ${groups.map(group => `<div class="cta-gallery-section"><h3>${group.title}</h3><p>${group.blurb}</p></div>
      <div class="cta-gallery-grid" data-bg="sky">${presets.filter(preset => preset.group === group.id).map(sample).join('')}</div>`).join('')}
    <p class="cta-gallery-foot">Preset A is the live design. Choosing another changes this tab only — nothing is saved to the site, built or published.</p>`;
  document.body.append(dialog);
  cards = [...dialog.querySelectorAll('.cta-card')];

  const choose = card => { apply(card.dataset.cta); dialog.close('chosen'); };
  for (const card of cards) {
    const button = card.querySelector('.i-primary');
    button.addEventListener('click', event => { event.preventDefault(); choose(card); });
    button.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(card); }
    });
  }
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
