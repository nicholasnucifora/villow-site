import './setup-legacy-links.js';

// Enhance the native disclosures without shifting the rows during comparison.
const table = document.querySelector('.ways-table');
const rail = document.querySelector('.study-navigation');
let active;
let pinned = false;

function position() {
  if (!active) return;
  const panel = active.querySelector(':scope > span');
  const anchor = active.getBoundingClientRect();
  // A newly opened panel may briefly extend the page on mobile. Measure
  // against the viewport before applying its final horizontal position.
  const {clientWidth,clientHeight} = document.documentElement;
  const left = Math.max(12,Math.min(clientWidth-panel.offsetWidth-12,anchor.left+(anchor.width-panel.offsetWidth)/2));
  panel.style.left = `${left-anchor.left}px`;
  const above = anchor.top - (rail?.getBoundingClientRect().bottom || 0) - 8;
  const below = clientHeight - anchor.bottom - 8;
  active.toggleAttribute('data-above', above >= panel.scrollHeight || above > below);
  panel.style.maxHeight = `${Math.max(above,below,80)}px`;
}

function closeTip() {
  if (active) active.open = false;
  active = null;
  pinned = false;
}

function show(tip, pin = false) {
  if (active !== tip) closeTip();
  active = tip;
  pinned = pin;
  tip.open = true;
  position();
}

for (const tip of table.querySelectorAll('.ways-tip')) {
  const summary = tip.querySelector('summary');
  tip.setAttribute('data-float','');
  tip.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !pinned) show(tip);
  });
  tip.addEventListener('pointerleave', () => {
    if (tip === active && !pinned && !summary.matches(':focus-visible')) closeTip();
  });
  summary.addEventListener('focus', () => {
    if (summary.matches(':focus-visible')) show(tip);
  });
  summary.addEventListener('click', event => {
    event.preventDefault();
    if (tip === active && pinned) closeTip();
    else show(tip,true);
  });
  tip.addEventListener('focusout', event => {
    if (tip === active && !tip.contains(event.relatedTarget)) closeTip();
  });
}

document.addEventListener('pointerdown', event => {
  if (active && !active.contains(event.target)) closeTip();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeTip();
});
window.addEventListener('resize',position);
window.addEventListener('scroll',position,{passive:true});
document.fonts?.ready.then(position);
