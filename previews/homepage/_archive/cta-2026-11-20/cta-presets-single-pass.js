// Local design study for the hero "Get started" action: the arrow pass, at
// several speeds. Adds a preset picker to the private preview rail and a gallery
// that plays them side by side. Progressive enhancement: without this module the
// page keeps the button exactly as it is, hover and all.
// The choice lives in sessionStorage for this tab only and is never published.
const KEY = 'villow-cta-preset';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

const presets = [
  {key:'a', name:'Current', group:'now', note:'The button as it stands. The pill darkens and the mint disc brightens the instant the pointer arrives, and the arrow stays where it is.'},
  {key:'b', name:'Pass, quick', group:'pass', note:'240ms end to end. The arrow accelerates out through the right of the disc and decelerates back in from the left. The snappiest version that still reads as one movement.'},
  {key:'c', name:'Pass', group:'pass', note:'320ms. The same curve with a little more room to be seen. My guess at the right speed.'},
  {key:'d', name:'Pass, smooth', group:'pass', note:'420ms. Noticeably smoother, and the point at which it starts to feel like something you are waiting for rather than watching.'},
  {key:'e', name:'Pass with fade', group:'pass', note:'320ms, with the arrow fading as it leaves and lifting back in. Softens the moment it meets the edge of the disc, at the cost of a little crispness.'},
  {key:'f', name:'Long pass', group:'wide', note:'The arrow clears the whole pill rather than just the disc, crossing behind the label on its way back, over 440ms. The most eye-catching, and the one most likely to be too much.'},
];
const groups = [
  {id:'now', title:'Where it stands', blurb:'No arrow movement at all — the settled hover, for reference.'},
  {id:'pass', title:'Out of the disc and back', blurb:'The arrow leaves through the right of the mint disc and returns from the left. Same movement, four timings.'},
  {id:'wide', title:'Further', blurb:'The same idea given the width of the whole button.'},
];

// Each pass is one run of the Web Animations API, started when the pointer
// arrives and then left entirely alone. It cannot be cut short by the pointer
// leaving, so the arrow always lands back where it started; a fresh trigger is
// ignored while one is in flight. This is also why the pass survives the page's
// `*{animation:none!important}` reduced-motion rule, and therefore why that
// preference is enforced here in script instead.
const passes = {
  b: {ms:240},
  c: {ms:320},
  d: {ms:420},
  e: {ms:320, fade:true},
  f: {ms:440, wide:true},
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stillRequired = () => reduced.matches && !document.body.hasAttribute('data-r-preview-motion');

function runPass(primary, {force = false} = {}) {
  const spec = passes[primary.closest('[data-cta]')?.dataset.cta];
  if (!spec || primary.dataset.passing || (!force && stillRequired())) return;
  const svg = primary.querySelector('span svg');
  if (!svg?.animate) return;
  let out = 26, back = -26;
  if (spec.wide) {
    const pill = primary.getBoundingClientRect(), arrow = svg.getBoundingClientRect();
    out = pill.right - arrow.left + 12;
    back = pill.left - arrow.right - 12;
  }
  const dim = spec.fade ? 0 : 1;
  const run = svg.animate([
    // Out: gathering speed, so the exit does not look like a shove.
    {offset:0, transform:'translateX(0)', opacity:1, easing:'cubic-bezier(.55,0,.85,.3)'},
    // Held out of sight across the jump, so the switch of sides is never seen.
    {offset:0.46, transform:`translateX(${out}px)`, opacity:dim, easing:'steps(1,end)'},
    // Back: slowing into place, which is the half that carries the whole thing.
    {offset:0.54, transform:`translateX(${back}px)`, opacity:dim, easing:'cubic-bezier(.2,.85,.3,1)'},
    {offset:1, transform:'translateX(0)', opacity:1},
  ], {duration:spec.ms, fill:'none'});
  primary.dataset.passing = '1';
  // Belt and braces: the finish event can be delayed or dropped on a throttled
  // or backgrounded page, and a lost event would strand the button for good.
  const clear = () => { delete primary.dataset.passing; };
  run.finished.then(clear, clear);
  setTimeout(clear, spec.ms + 80);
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
        <p class="cta-gallery-note">One idea at five speeds: the arrow leaves to the right, out of sight, and comes back from the left. Move the pointer over a card to play that one, or <b>Play all</b> to run them together, which is the only honest way to compare timings. Each pass always finishes, so leaving the button part-way through cannot strand the arrow.</p>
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
    // Samples always play: judging the movement is the only reason to be here.
    bindPass(pick, {force:true});
    pick.addEventListener('click', event => { event.preventDefault(); choose(card); });
    pick.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(card); }
    });
    // Hovering a 39px disc to catch a 300ms move is a poor way to judge one.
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
