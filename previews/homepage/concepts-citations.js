// Source links work without JavaScript. Enhanced citations open a small,
// non-modal summary on hover/focus/tap, with the full paper one click away.
let activeCitation;
export function closeActiveCitation() { activeCitation?.close(); }
for (const citation of document.querySelectorAll('.cb-citation')) {
 const trigger = citation.querySelector('[data-citation-trigger]');
 const popup = citation.querySelector('.cb-citation-popover');
 const closeButton = popup.querySelector('.cb-citation-close');
 let closeTimer, pinned = false, restoringFocus = false;
 trigger.setAttribute('role', 'button');
 trigger.setAttribute('aria-haspopup', 'dialog');
 trigger.setAttribute('aria-expanded', 'false');
 trigger.setAttribute('aria-controls', popup.id);

 const position = () => {
  const anchor = trigger.getBoundingClientRect();
  const gutter = 12, gap = 8;
  const map = popup.dataset.avoidAnchor === 'true' && popup.querySelector('.cb-record-map');
  const expandedRecord = popup.dataset.recordExpanded === 'true';
  if (map && !expandedRecord) {
   // Keep a growing history from covering the icon that opens/pins it.
   const available = Math.max(anchor.top-gap-gutter, innerHeight-anchor.bottom-gap-gutter);
   const chrome = popup.scrollHeight-map.getBoundingClientRect().height;
   map.style.maxHeight = `${Math.max(84,Math.min(340,available-chrome-1))}px`;
  }
  const box = popup.getBoundingClientRect();
  if (expandedRecord) {
   // Grow from the existing lower/right edge. Only move an edge when the
   // viewport requires it; never turn an expansion into a recentered popup.
   const right = Math.min(innerWidth-gutter, Number(popup.dataset.recordRight) || anchor.right);
   const bottom = Math.min(innerHeight-gutter, Number(popup.dataset.recordBottom) || anchor.bottom);
   popup.style.left = `${Math.max(gutter,right-box.width)}px`;
   popup.style.top = `${Math.max(gutter,bottom-box.height)}px`;
   return;
  }
  const centeredAbove = popup.dataset.placement === 'above';
  const preferredLeft = popup.dataset.alignment === 'end' ? anchor.right - box.width
   : centeredAbove ? (anchor.left + anchor.right - box.width) / 2 : anchor.left;
  const left = Math.max(gutter, Math.min(preferredLeft, innerWidth - box.width - gutter));
  const below = anchor.bottom + gap;
  const above = anchor.top - box.height - gap;
  const maxTop = Math.max(gutter, innerHeight - box.height - gutter);
  let top = below;
  if (centeredAbove) top = Math.max(gutter, Math.min(above, maxTop));
  else if (below > maxTop) top = above >= gutter ? above : maxTop;
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
 };
 const close = (restoreFocus = false) => {
  clearTimeout(closeTimer);
  if (popup.hidden) return;
  if (popup.hidePopover && popup.matches(':popover-open')) popup.hidePopover();
  popup.hidden = true;
  pinned = false;
  trigger.setAttribute('aria-expanded', 'false');
  if (activeCitation === controller) activeCitation = null;
  if (restoreFocus) {
   restoringFocus = true;
   trigger.focus({preventScroll:true});
   restoringFocus = false;
  }
 };
 const show = () => {
  clearTimeout(closeTimer);
  if (activeCitation !== controller) activeCitation?.close();
  activeCitation = controller;
  if (popup.hidden) {
   popup.hidden = false;
   popup.showPopover?.();
   trigger.setAttribute('aria-expanded', 'true');
  }
  position();
 };
 const scheduleClose = () => {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
   if (!pinned && !citation.contains(document.activeElement) && !trigger.matches(':hover') && !popup.matches(':hover')) close();
  }, 180);
 };
 const togglePinned = () => {
  if (pinned) close();
  else {show(); pinned = true;}
 };
 const controller = {close, position, citation};
 if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(() => {if (!popup.hidden) position();}).observe(popup);
 }
 trigger.addEventListener('pointerenter', event => {if (event.pointerType !== 'touch') show();});
 trigger.addEventListener('pointerleave', scheduleClose);
 popup.addEventListener('pointerenter', () => clearTimeout(closeTimer));
 popup.addEventListener('pointerleave', scheduleClose);
 trigger.addEventListener('focus', () => {if (!restoringFocus) show();});
 citation.addEventListener('focusout', event => {
  if (!citation.contains(event.relatedTarget)) {pinned = false; scheduleClose();}
 });
 trigger.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  togglePinned();
 });
 trigger.addEventListener('keydown', event => {
  if (event.key === ' ') {event.preventDefault(); togglePinned();}
 });
 closeButton.addEventListener('click', () => close(true));
}
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && activeCitation) {
  event.preventDefault();
  activeCitation.close(true);
 }
});
document.addEventListener('pointerdown', event => {
 if (activeCitation && !activeCitation.citation.contains(event.target)) activeCitation.close();
});
// Radio-key navigation can hide a citation trigger without a pointer event.
document.addEventListener('change', event => {
 if (event.target.name === 'cb-video-view' || event.target.name === 'cb-action-example') activeCitation?.close();
});
window.addEventListener('resize', () => activeCitation?.position());
window.addEventListener('scroll', () => activeCitation?.position(), {passive:true,capture:true});
