// Local design study for the hero "Get started" action: the arrow hand-off.
// Adds a preset picker to the private preview rail and a gallery that plays them
// side by side. Progressive enhancement: without this module the page keeps the
// button exactly as it is, hover and all.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'now', note:'The button as it stands. The pill darkens and the mint disc brightens the instant the pointer arrives, and the arrow stays where it is.'},
  {key:'b', name:'Hand-off', group:'handoff', note:'The arrow leaves right at full speed while the next one is already arriving from the left. 260ms end to end, but no empty moment in the middle, so it reads shorter than the 240ms single pass did.'},
  {key:'c', name:'Hand-off, quick', group:'handoff', note:'The same overlap compressed to 195ms. About as fast as the hand-off can go before the two arrows read as a flicker rather than a move.'},
  {key:'d', name:'Together', group:'handoff', note:'No stagger at all: both arrows move at the same moment, 210ms. The pair reads as one object sliding through rather than a swap.'},
  {key:'e', name:'Short cross-fade', group:'handoff', note:'The one that fades rather than slides out of sight: twelve pixels of travel and a dissolve, 195ms. Softer, but the ink thins in the middle, which is the thing the others avoid.'},
  {key:'f', name:'Short arrow', group:'glyph', note:'B’s hand-off with a shorter shaft and rounded ends. Less ink in motion, so the travel smears less and the two arrows read more cleanly as they cross.'},
  {key:'g', name:'Chevron', group:'glyph', note:'B’s hand-off with the shaft dropped entirely — just the head, slightly heavier. The smallest possible thing to move, and the crispest.'},
];
const groups = [
  {id:'now', title:'Where it stands', blurb:'No arrow movement at all — the settled hover, for reference.'},
  {id:'handoff', title:'Two arrows, overlapping', blurb:'One leaves to the right as the next arrives from the left. Same mechanism, four readings of the overlap.'},
  {id:'glyph', title:'The same hand-off, a different arrow', blurb:'If the movement is right but still feels heavy, the arrow itself is the next thing to change.'},
];

// Durations are exit, stagger and arrival. The two overlap, so the elapsed time
// is the stagger plus the arrival, and the perceived time is shorter again
// because the disc is never empty.
const passes = {
  // 32px clears a 20px arrow out of a 39px disc completely, so nothing is caught
  // half-drawn at the edge when it stops.
  b: {out:170, delay:30, in:200},
  c: {out:130, delay:22, in:150},
  d: {out:210, delay:0, in:210},
  e: {out:150, delay:28, in:160, travel:12, fade:true},
  f: {out:170, delay:30, in:200},
  g: {out:170, delay:30, in:200},
};

// The arrow is a single stroked path, so a different arrow is a different `d`.
const BASE_GLYPH = {d:'M4 12h15m-6-6 6 6-6 6', width:'1.7'};
const glyphs = {
  f: {d:'M7 12h9m-4-4 4 4-4 4', width:'1.8', round:true},
  g: {d:'M9.5 6l6 6-6 6', width:'2', round:true},
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stillRequired = () => reduced.matches && !document.body.hasAttribute('data-r-preview-motion');
const discOf = primary => primary.querySelector('span');
const leadOf = primary => discOf(primary)?.querySelector('svg:not(.cta-arrow-trail)');

function setGlyph(primary, key) {
  const glyph = glyphs[key] || BASE_GLYPH;
  for (const svg of primary.querySelectorAll('span svg')) {
    svg.setAttribute('stroke-width', glyph.width);
    if (glyph.round) { svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); }
    else { svg.removeAttribute('stroke-linecap'); svg.removeAttribute('stroke-linejoin'); }
    svg.querySelector('path')?.setAttribute('d', glyph.d);
  }
}

// The second arrow is created once, on the first pass, and then lives in the
// same grid cell as the first. It rests invisible.
function ensureTrail(primary) {
  const disc = discOf(primary);
  let trail = disc?.querySelector('svg.cta-arrow-trail');
  if (trail || !disc) return trail;
  const lead = leadOf(primary);
  if (!lead) return null;
  trail = lead.cloneNode(true);
  trail.classList.add('cta-arrow-trail');
  disc.append(trail);
  return trail;
}

function runPass(primary, {force = false} = {}) {
  const spec = passes[primary.closest('[data-cta]')?.dataset.cta];
  if (!spec || primary.dataset.passing || (!force && stillRequired())) return;
  const lead = leadOf(primary), trail = ensureTrail(primary);
  if (!lead?.animate || !trail) return;
  const travel = spec.travel ?? 32;
  // Out at full speed, easing off: the move must not feel slow to start.
  // By default neither arrow fades: the disc's own edge hides them, so both stay
  // at full strength the whole way and the handover never looks washed out.
  // Fading them instead dips to roughly a third of the usual ink in the middle,
  // which is what reopened the feeling of a gap. E keeps the fade on purpose.
  const exit = lead.animate(spec.fade ? [
    {offset:0, transform:'translateX(0)', opacity:1},
    {offset:0.85, opacity:0},
    {offset:1, transform:`translateX(${travel}px)`, opacity:0},
  ] : [
    {transform:'translateX(0)', opacity:1},
    {transform:`translateX(${travel}px)`, opacity:1},
  ], {duration:spec.out, easing:'cubic-bezier(.33,.9,.45,1)', fill:'forwards'});
  // In while the first is still leaving, decelerating into place.
  const enter = trail.animate(spec.fade ? [
    {offset:0, transform:`translateX(${-travel}px)`, opacity:0},
    {offset:0.45, opacity:1},
    {offset:1, transform:'translateX(0)', opacity:1},
  ] : [
    {transform:`translateX(${-travel}px)`, opacity:1},
    {transform:'translateX(0)', opacity:1},
  ], {duration:spec.in, delay:spec.delay, easing:'cubic-bezier(.2,.85,.3,1)', fill:'forwards'});
  primary.dataset.passing = '1';
  // Cancelling both at once reverts the pair to their resting styles at the
  // exact moment the arriving arrow is already where the resting one belongs,
  // so the swap cannot be seen. The timeout is a backstop: a dropped finish
  // event on a throttled page would otherwise leave the button mid-pass.
  const settle = () => {
    exit.cancel(); enter.cancel();
    delete primary.dataset.passing;
  };
  Promise.all([exit.finished, enter.finished]).then(settle, settle);
  setTimeout(settle, spec.delay + Math.max(spec.out, spec.in) + 120);
}

function bindPass(primary, options) {
  if (primary.dataset.passBound) return;
  primary.dataset.passBound = '1';
  primary.addEventListener('pointerenter', () => runPass(primary, options));
  primary.addEventListener('focus', () => runPass(primary, options));
}

const root = document.documentElement;
const find = key => presets.find(preset => preset.key === key);
const stored = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
let current = find(stored())?.key || 'a';
let dialog, cards, railName;

function apply(key, {remember = true} = {}) {
  current = find(key)?.key || 'a';
  // The root element carries it before paint; the body copy keeps one
  // descendant form working for both the page and the gallery samples.
  root.setAttribute('data-cta', current);
  document.body.setAttribute('data-cta', current);
  if (remember) { try { sessionStorage.setItem(KEY, current); } catch {} }
  if (railName) railName.innerHTML = `${current.toUpperCase()}<span class="cta-rail-current-name"> · ${find(current).name}</span>`;
  for (const primary of document.querySelectorAll('.i-primary')) {
    if (!primary.closest('.cta-gallery')) setGlyph(primary, current);
  }
  for (const card of cards || []) {
    const chosen = card.dataset.preset === current;
    card.classList.toggle('is-current', chosen);
    card.querySelector('.i-primary').setAttribute('aria-pressed', String(chosen));
    card.querySelector('.cta-card-badge').textContent = chosen ? 'Showing' : '';
  }
}

function sample(preset) {
  const letter = preset.key.toUpperCase();
  return `<div class="cta-card" data-preset="${preset.key}">
    <p class="cta-card-head"><span class="cta-letter">${letter}</span><span>${preset.name}</span><span class="cta-card-badge"></span></p>
    <div class="cta-card-stage">
      <div class="cta-swatch cta-swatch-preset" data-cta="${preset.key}">
        <a class="i-primary" role="button" tabindex="0" aria-pressed="false" aria-label="Show preset ${letter}, ${preset.name}, in the page">Get started <span>${ARROW}</span></a>
      </div>
    </div>
    <p class="cta-card-note">${preset.note}</p>
  </div>`;
}

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'cta-gallery';
  dialog.setAttribute('aria-labelledby', 'cta-gallery-title');
  dialog.innerHTML = `<header class="cta-gallery-head">
      <div>
        <p class="cta-gallery-kicker">Local design study</p>
        <h2 id="cta-gallery-title">Get started button</h2>
        <p class="cta-gallery-note">Two arrows now, not one: the resting arrow leaves to the right while the next is already coming in from the left, so there is no empty gap to wait through and no slow start. Move the pointer over a card to play it, or <b>Play all</b> to run them together. Every pass finishes on its own, so leaving part-way through cannot strand the arrow.</p>
      </div>
      <button type="button" class="cta-gallery-dismiss">Close</button>
    </header>
    ${reduced.matches ? `<p class="cta-motion-banner">
      <b>This device has reduced motion switched on.</b> The samples below play anyway so you can judge them, but the real button on the page will not move until motion is released for the preview.
      <button type="button" class="cta-motion-release" aria-pressed="false">Release motion on the page</button>
    </p>` : ''}
    <div class="cta-gallery-bar">
      <span>Sample background</span>
      <div class="cta-bg-chips" role="group" aria-label="Sample background">
        <button type="button" data-bg="sky" aria-pressed="true">Hero sky</button>
        <button type="button" data-bg="sage" aria-pressed="false">Closing sage</button>
        <button type="button" data-bg="paper" aria-pressed="false">Paper</button>
      </div>
      <button type="button" class="cta-play-all">Play all</button>
      <p class="cta-motion-note"${reduced.matches ? '' : ' hidden'}>Clicking a sample chooses it for the page; the pass itself plays on hover.</p>
    </div>
    ${groups.map(group => `<div class="cta-gallery-section"><h3>${group.title}</h3><p>${group.blurb}</p></div>
      <div class="cta-gallery-grid" data-bg="sky">${presets.filter(preset => preset.group === group.id).map(sample).join('')}</div>`).join('')}
    <p class="cta-gallery-foot">A is the local design as it stands. Choosing another changes this tab only — nothing is saved to the site, built or published.</p>`;
  document.body.append(dialog);
  cards = [...dialog.querySelectorAll('.cta-card')];

  const choose = card => { apply(card.dataset.preset); dialog.close('chosen'); };
  for (const card of cards) {
    const pick = card.querySelector('.i-primary');
    setGlyph(pick, card.dataset.preset);
    // Samples always play: judging the movement is the only reason to be here.
    bindPass(pick, {force:true});
    pick.addEventListener('click', event => { event.preventDefault(); choose(card); });
    pick.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(card); }
    });
    // Hovering a 39px disc to catch a 200ms move is a poor way to judge one.
    card.addEventListener('pointerenter', () => runPass(pick, {force:true}));
  }
  dialog.querySelector('.cta-play-all').addEventListener('click', () => {
    for (const card of cards) runPass(card.querySelector('.i-primary'), {force:true});
  });
  const release = dialog.querySelector('.cta-motion-release');
  release?.addEventListener('click', () => {
    document.body.toggleAttribute('data-r-preview-motion');
    const on = document.body.hasAttribute('data-r-preview-motion');
    release.setAttribute('aria-pressed', String(on));
    release.textContent = on ? 'Motion released' : 'Release motion on the page';
  });
  const chips = [...dialog.querySelectorAll('.cta-bg-chips button')];
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      for (const grid of dialog.querySelectorAll('.cta-gallery-grid')) grid.dataset.bg = chip.dataset.bg;
    });
  }
  dialog.querySelector('.cta-gallery-dismiss').addEventListener('click', () => dialog.close());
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
  const buttons = [...document.querySelectorAll('.i-primary')];
  if (!buttons.length) return;
  for (const primary of buttons) bindPass(primary);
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
