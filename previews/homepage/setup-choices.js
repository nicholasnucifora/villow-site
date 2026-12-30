import './setup-legacy-links.js';
import './setup-motion.js';
import {enableInlineSetup,scrollSetupTo} from './setup-inline.js';

// Enhance the native disclosures without shifting the rows during comparison.
const table = document.querySelector('.ways-table');
const rail = document.querySelector('.study-navigation');
enableInlineSetup(table, document.getElementById('setup-steps'));

// A native sticky thead is bounded by the whole table, including the action
// buttons. Retire it one row earlier so it can never cover Phones & tablets.
function pinComparisonHead() {
  const heading = table.tHead;
  const lastRow = table.tBodies[0].lastElementChild;
  const navigation = document.querySelector('.site-directory-header');
  const main = table.closest('main');
  table.setAttribute('data-sticky','');

  function update() {
    const bounds = heading.getBoundingClientRect();
    // On upward scroll the site navigation slides in. Allow for its final
    // position as well as the heading's current position during that slide.
    const showing = navigation?.matches('.n-header-floating:not(.n-header-hidden)');
    const top = (rail?.offsetHeight || 0) + (showing ? navigation.offsetHeight : 0);
    const edge = Math.max(bounds.bottom,top + bounds.height);
    heading.toggleAttribute('data-past-end',lastRow.getBoundingClientRect().top <= edge + 2);
  }
  const resize = new ResizeObserver(() => {
    main.style.setProperty('--rail-height',(rail?.offsetHeight || 0)+'px');
    update();
  });
  for (const element of [table,heading,lastRow,rail]) if (element) resize.observe(element);
  if (navigation) new MutationObserver(update).observe(navigation,{attributeFilter:['class']});
  heading.addEventListener('transitionend',update);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('pageshow',update);
  update();
}
pinComparisonHead();

// While comparing the invitations, keep the reader at that end of the page.
if (rail) {
  const invite = document.getElementById('setup-habits');
  const tabs = rail.querySelectorAll('.preview-tabs a');
  const devices = document.querySelector('.ways-steps .sg-devices');
  const jump = document.createElement('button');
  jump.className = 'ways-jump';
  jump.type = 'button';
  const tools = document.createElement('div');
  tools.className = 'ways-tools';
  const motion = rail.querySelector('.setup-motion-preview');
  motion.replaceWith(tools);
  tools.append(motion,jump);
  let atInvite, lastPath, lastDevice;
  function syncTabs() {
    const readingEnd = window.scrollY > 90 && invite.getBoundingClientRect().top < innerHeight * .7;
    const path = table.querySelector('tfoot [data-selected]')?.dataset.path;
    const device = path === 'extension' ? devices.querySelector('[aria-pressed=true]')?.dataset.device : undefined;
    if (atInvite === readingEnd && path === lastPath && device === lastDevice) return;
    atInvite = readingEnd;
    lastPath = path;
    lastDevice = device;
    jump.textContent = atInvite ? 'Comparison ↑' : 'Still unsure? ↓';
    for (const tab of tabs) {
      const url = new URL(tab.href);
      if (path) url.searchParams.set('path',path);
      else url.searchParams.delete('path');
      if (device && device !== 'computer') url.searchParams.set('device',device);
      else url.searchParams.delete('device');
      url.hash = atInvite ? invite.id : '';
      tab.href = url.href;
    }
  }
  const selection = new MutationObserver(syncTabs);
  selection.observe(table.tFoot,{subtree:true,attributeFilter:['data-selected']});
  selection.observe(devices,{subtree:true,attributeFilter:['aria-pressed']});
  jump.onclick = () => {
    const bounds = invite.getBoundingClientRect();
    scrollSetupTo(atInvite ? 0 : scrollY + bounds.top + (bounds.height - innerHeight)/2);
    syncTabs();
  };
  window.addEventListener('scroll',syncTabs,{passive:true});
  window.addEventListener('resize',syncTabs);
  window.addEventListener('pageshow',syncTabs);
  syncTabs();
}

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
