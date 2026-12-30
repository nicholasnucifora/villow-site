// Local design study for the hero "Get started" action: the arrow reel.
// Adds a preset picker to the private preview rail and a gallery that plays them
// side by side. Progressive enhancement: without this module the page keeps the
// button exactly as it is, hover and all.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'now', note:'The button as it stands. The pill darkens and the mint disc brightens the instant the pointer arrives, and the arrow stays where it is.'},
  {key:'d', name:'One pass', group:'count', note:'A single arrow replaced, 480ms, easing in and out across the whole move. The quietest reading — nothing runs past, one arrow simply gives way to the next.'},
  {key:'b', name:'Two passes', group:'count', note:'Two arrows through in 620ms. Enough to register as movement without anything streaming by. My pick of the set.'},
  {key:'e', name:'Three passes', group:'count', note:'Three through in 820ms. The most that still feels like one gesture rather than a machine running.'},
  {key:'c', name:'Two passes, slower', group:'feel', note:'The same two arrows given 820ms. The middle is gentler, and the arrival is noticeably softer.'},
  {key:'f', name:'Wide spacing', group:'feel', note:'Two passes over 700ms with the arrows set further apart, so each one is clear of the next and only one is really in the disc at a time. The calmest.'},
  {key:'g', name:'Chevron', group:'feel', note:'Two passes with the shaft dropped — just arrowheads. Much less ink crossing the disc, which is the simplest way to quieten it further.'},
];
const groups = [
  {id:'now', title:'Where it stands', blurb:'No movement at all — the settled hover, for reference.'},
  {id:'count', title:'How many go past', blurb:'One curve throughout, easing in and easing out. The only variable is how much crosses the disc.'},
  {id:'feel', title:'Two passes, made calmer', blurb:'Same movement as B, slowed down, spaced out, or given a lighter mark.'},
];

// spins is how many arrows pass the window; gap is the spacing between them, so
// the row travels spins × gap and lands with another arrow exactly centred.
// There is no spin-up, cruise or detent any more: the slot-machine shape read as
// busy and mechanical. One curve runs the whole way, easing in and easing out,
// so the row is slowest where it starts and where it lands.
const reels = {
  b: {spins:2, ms:620, gap:34},
  c: {spins:2, ms:820, gap:34},
  d: {spins:1, ms:480, gap:34},
  e: {spins:3, ms:820, gap:34},
  f: {spins:2, ms:700, gap:42},
  g: {spins:2, ms:620, gap:34},
};
const EASE = 'cubic-bezier(.42,0,.18,1)';

// The arrow is a single stroked path, so a different arrow is a different `d`.
const BASE_GLYPH = {d:'M4 12h15m-6-6 6 6-6 6', width:'1.7'};
const glyphs = {
  g: {d:'M9.5 6l6 6-6 6', width:'2', round:true},
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stillRequired = () => reduced.matches && !document.body.hasAttribute('data-r-preview-motion');
const discOf = primary => primary.querySelector('span');

function setGlyph(primary, key) {
  const glyph = glyphs[key] || BASE_GLYPH;
  for (const svg of primary.querySelectorAll('span svg')) {
    svg.setAttribute('stroke-width', glyph.width);
    if (glyph.round) { svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); }
    else { svg.removeAttribute('stroke-linecap'); svg.removeAttribute('stroke-linejoin'); }
    svg.querySelector('path')?.setAttribute('d', glyph.d);
  }
}

// Copies to the left of the visible arrow. The row travels at most five
// spacings, so six waiting on that side is always enough to keep it supplied.
const BEHIND = 6;

function ensureReel(primary) {
  const disc = discOf(primary);
  if (!disc) return [];
  let arrows = [...disc.querySelectorAll('svg')];
  if (arrows.length > 1) return arrows;
  const original = arrows[0];
  if (!original) return [];
  original.dataset.reelIndex = '0';
  const indexes = [...Array(BEHIND).keys()].map(step => -(step + 1)).concat([1]);
  for (const index of indexes) {
    const copy = original.cloneNode(true);
    copy.classList.add('cta-reel-copy');
    copy.dataset.reelIndex = String(index);
    disc.append(copy);
  }
  return [...disc.querySelectorAll('svg')];
}

// One move, one curve: start, travel, stop. No intermediate keyframes, because
// every one of them put a change of pace in the middle and that is what read as
// "too much going on".
const spinFrames = (base, distance) => [
  {transform:`translateX(${base}px)`},
  {transform:`translateX(${base + distance}px)`},
];

function runSpin(primary, {force = false} = {}) {
  const spec = reels[primary.closest('[data-cta]')?.dataset.cta];
  if (!spec || primary.dataset.spinning || (!force && stillRequired())) return;
  const arrows = ensureReel(primary);
  if (arrows.length < 2 || !arrows[0].animate) return;
  const distance = spec.spins * spec.gap;
  const runs = arrows.map(arrow => {
    // Spacing differs per preset, so every copy is re-seated before each spin.
    // This inline transform is also what cancelling reverts to at the end.
    const base = Number(arrow.dataset.reelIndex) * spec.gap;
    arrow.style.transform = `translateX(${base}px)`;
    return arrow.animate(spinFrames(base, distance), {duration:spec.ms, easing:EASE, fill:'forwards'});
  });
  primary.dataset.spinning = '1';
  // Cancelling every copy at once returns the row to its resting offsets. The
  // arrows are identical and the travel is a whole number of spacings, so the
  // disc looks the same before and after and the reset cannot be seen. The
  // timeout is a backstop: a dropped finish event on a throttled page would
  // otherwise leave the row stranded mid-spin.
  const settle = () => {
    for (const run of runs) run.cancel();
    delete primary.dataset.spinning;
  };
  Promise.all(runs.map(run => run.finished)).then(settle, settle);
  setTimeout(settle, spec.ms + 140);
}

function bindSpin(primary, options) {
  if (primary.dataset.spinBound) return;
  primary.dataset.spinBound = '1';
  primary.addEventListener('pointerenter', () => runSpin(primary, options));
  primary.addEventListener('focus', () => runSpin(primary, options));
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
        <p class="cta-gallery-note">The reel again, but calmed right down: one curve from start to finish that eases in and eases out, with no change of pace in the middle and far fewer arrows crossing. One, two or three passes rather than three to five. Move the pointer over a card to play it, or <b>Play all</b> to run them together.</p>
      </div>
      <button type="button" class="cta-gallery-dismiss">Close</button>
    </header>
    ${reduced.matches ? `<p class="cta-motion-banner">
      <b>This device has reduced motion switched on.</b> The samples below spin anyway so you can judge them, but the real button on the page will not move until motion is released for the preview.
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
      <p class="cta-motion-note"${reduced.matches ? '' : ' hidden'}>Clicking a sample chooses it for the page; the spin itself plays on hover.</p>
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
    // Samples always spin: judging the movement is the only reason to be here.
    bindSpin(pick, {force:true});
    pick.addEventListener('click', event => { event.preventDefault(); choose(card); });
    pick.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(card); }
    });
    card.addEventListener('pointerenter', () => runSpin(pick, {force:true}));
  }
  dialog.querySelector('.cta-play-all').addEventListener('click', () => {
    for (const card of cards) runSpin(card.querySelector('.i-primary'), {force:true});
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
  for (const primary of buttons) bindSpin(primary);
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
