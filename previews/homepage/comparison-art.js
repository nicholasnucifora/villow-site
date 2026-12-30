// Direct links for reviewing a comparison.
const requested = new URLSearchParams(location.search).get('comparison')
  || location.hash.match(/^#xl-topic-(\w+)$/)?.[1];
const topic = requested === 'timer' ? 'usage' : requested;
if (['streaks', 'usage', 'sidebar', 'social'].includes(topic)) {
  document.querySelector(`[data-l-topic="${topic}"]`)?.click();
}

const note = document.querySelector('.sharing-note');
if (note) {
  const trigger = note.querySelector('button');
  const tip = note.querySelector('[role="tooltip"]');
  const panel = note.closest('.xl-pair');

  function show() {
    tip.hidden = false;
    // The word can land at either end of a wrapped line on phones.
    const bounds = panel.getBoundingClientRect();
    const centre = trigger.getBoundingClientRect().left + trigger.offsetWidth / 2;
    const inset = tip.offsetWidth / 2 + 8;
    const target = Math.max(bounds.left + inset, Math.min(bounds.right - inset, centre));
    tip.style.setProperty('--tip-shift', (target - centre) + 'px');
  }
  function hide() { tip.hidden = true; }
  note.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') show();
  });
  note.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !trigger.matches(':focus-visible')) hide();
  });
  trigger.addEventListener('focus', () => {
    if (trigger.matches(':focus-visible')) show();
  });
  trigger.addEventListener('blur', hide);
  trigger.addEventListener('click', event => {
    if (event.pointerType === 'touch' && !tip.hidden) hide();
    else show();
  });
  document.addEventListener('pointerdown', event => {
    if (!note.contains(event.target)) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hide();
  });
  window.addEventListener('resize', () => { if (!tip.hidden) show(); });
}
