// Local design study for the hero "Get started" action. Adds a preset picker to
// the private preview rail and a gallery of every idea. Progressive enhancement:
// without this module the page keeps the current button (preset A) exactly.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'still', note:'The button as it is today: dark pill, wide gap, mint disc holding the arrow.'},
  {key:'b', name:'Arrow passes', group:'hover', note:'On hover the arrow slides out of the disc and returns from the other side. One short pass, then still again.'},
  {key:'c', name:'Disc opens', group:'hover', note:'The mint disc grows out to fill the whole pill and the label turns to ink. Calm, and the arrow never moves.'},
  {key:'d', name:'Pressable', group:'hover', note:'A solid bottom edge that lifts a little under the pointer and gives way when pressed. Tactile, no idle motion.'},
  {key:'e', name:'Lifts', group:'hover', note:'The pill rises three pixels on a soft shadow. The most ordinary of the hover ideas.'},
  {key:'f', name:'Outlined', group:'still', note:'An open button on the sky, filling with ink on hover. Lighter in the hero, and quieter beside the heading.'},
  {key:'g', name:'Quiet line', group:'still', note:'No pill at all — a hairline under the words and an arrow that steps right. The calmest option, and the easiest to miss.'},
  {key:'h', name:'Horizon', group:'hover', note:'The brand greens drift across the pill like the hero landscape, with a cream disc. The boldest colour idea.'},
  {key:'i', name:'Split ticket', group:'still', note:'A squarer shape with the arrow in its own flush panel. Reads as something to tear off and keep.'},
  {key:'j', name:'Breathing arrow', group:'moving', note:'A slow, continuous drift of about five pixels. Draws the eye without asking for a hover.'},
  {key:'k', name:'Quiet ripple', group:'moving', note:'A mint ring leaves the disc every four seconds. Closest to the attention tricks Villow argues against.'},
  {key:'l', name:'Bigger welcome', group:'still', note:'The same button with more room: taller pill, larger disc, slightly larger label.'},
  {key:'m', name:'Soft square', group:'still', note:'Rounded rectangle instead of a pill, matching the cards further down the page.'},
  {key:'n', name:'Light mint', group:'still', note:'A pale button with the ink moved into the disc. Check it on the sage closing section, where it has least contrast.'},
];
const groups = [
  {id:'still', title:'Still', blurb:'No movement of their own. Shape, weight and colour do the work.'},
  {id:'hover', title:'On hover', blurb:'Settled until the pointer or keyboard focus arrives, then one short response.'},
  {id:'moving', title:'Always moving', blurb:'Continuous motion. Reduced-motion devices keep these still until the rail’s motion opt-in is on.'},
];

const root = document.documentElement;
const find = key => presets.find(preset => preset.key === key);
const stored = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
let current = find(stored())?.key || 'a';
let dialog, cards, railName;

function apply(key, {remember = true} = {}) {
  current = find(key)?.key || 'a';
  root.setAttribute('data-cta', current);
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
        <p class="cta-gallery-note">Fourteen treatments of the same action. Hover or focus a sample to see how it behaves, then choose one to show it in the hero and the closing invitation. The wording and destination never change.</p>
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
      <p class="cta-motion-note"${reduced.matches ? '' : ' hidden'}>This device prefers reduced motion, so J and K stay still until <b>Preview motion</b> is switched on in the rail.</p>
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
      const at = presets.findIndex(preset => preset.key === current);
      apply(presets[(at + Number(step.dataset.step) + presets.length) % presets.length].key);
    });
  }
  rail.querySelector('.cta-rail-all').addEventListener('click', openGallery);
  apply(current, {remember:false});
}

mount();
