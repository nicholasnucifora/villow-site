import {closeActiveCitation} from './concepts-citations.js';

const record = document.querySelector('#cb-channel-record');
const dialog = document.querySelector('.cb-channel-note-dialog');
const preview = document.querySelector('#cb-channel-note-preview');
if (record && dialog && preview) {
 const recordTrigger = document.querySelector('.cb-channel-note-trigger');
 const title = dialog.querySelector('#cb-channel-dialog-title');
 const history = dialog.querySelector('[data-channel-history]');
 const details = [...dialog.querySelectorAll('[data-channel-note-detail]')];
 const map = record.querySelector('.cb-record-map');
 const older = record.querySelector('[data-record-older]');
 const expandButton = record.querySelector('[data-record-expand]');
 const historySections = [...history.querySelectorAll('[data-history-start]')];
 const overviewYears = [...history.querySelectorAll('[data-overview-year]')];
 let previewTarget, returnTarget;
 let expansionAnimation;
 let jumpedYear, jumpScrollTop;

 const updateHistoryOverview = () => {
  if (!dialog.open || history.hidden || !historySections.length) return;
  const readingLine = dialog.getBoundingClientRect().top + dialog.querySelector('.cb-dialog-head').getBoundingClientRect().height + 16;
  let current = historySections[0];
  for (const section of historySections) {
   if (section.getBoundingClientRect().top <= readingLine) current = section;
  }
  if (dialog.scrollTop + dialog.clientHeight >= dialog.scrollHeight - 2) current = historySections.at(-1);
  // A year near the end may not scroll all the way to the reading line. Keep
  // the clicked year selected until the reader actually moves through history.
  if (jumpedYear && Math.abs(dialog.scrollTop-jumpScrollTop)<1) current = jumpedYear;
  else jumpedYear = null;
  for (const year of overviewYears) {
   const value = Number(year.dataset.overviewYear);
   const active = value === Number(current.dataset.historyStart);
   year.toggleAttribute('data-current', active);
   const button = year.querySelector('[data-history-jump]');
   if (active) button.setAttribute('aria-current','location');
   else button.removeAttribute('aria-current');
  }
 };
 const jumpToYear = (value, focusSection = false) => {
  const year = history.querySelector(`[data-channel-history-year="${value}"]`);
  if (!year) return;
  history.querySelector('[data-jump-target]')?.removeAttribute('data-jump-target');
  if (focusSection) year.focus({preventScroll:true});
  year.scrollIntoView({block:'start',behavior:'instant'});
  jumpedYear = year;
  jumpScrollTop = dialog.scrollTop;
  updateHistoryOverview();
 };
 const jumpToNote = (id, opener) => {
  open(null, opener);
  const entry = history.querySelector(`[data-history-note="${id}"]`);
  if (!entry) return;
  history.querySelector('[data-jump-target]')?.removeAttribute('data-jump-target');
  entry.setAttribute('data-jump-target','');
  entry.querySelector('button').focus({preventScroll:true});
  entry.scrollIntoView({block:'start',behavior:'instant'});
  jumpedYear = entry.closest('[data-history-start]');
  jumpScrollTop = dialog.scrollTop;
  updateHistoryOverview();
 };

 const hidePreview = () => {
  previewTarget?.removeAttribute('aria-describedby');
  previewTarget = null;
  if (preview.hidePopover && preview.matches(':popover-open')) preview.hidePopover();
  preview.hidden = true;
 };
 const showPreview = button => {
  if (dialog.open || record.hidden) return;
  const template = document.querySelector(`[data-channel-preview="${button.dataset.channelNote}"]`);
  if (!template) return;
  hidePreview();
  preview.replaceChildren(template.content.cloneNode(true));
  previewTarget = button;
  button.setAttribute('aria-describedby', preview.id);
  preview.hidden = false;
  preview.showPopover?.();
  const anchor = button.getBoundingClientRect();
  const box = preview.getBoundingClientRect();
  const left = Math.max(12, Math.min(anchor.left + anchor.width / 2 - box.width / 2, innerWidth - box.width - 12));
  const below = anchor.bottom + 8;
  const top = below + box.height <= innerHeight - 12 ? below : Math.max(12, anchor.top - box.height - 8);
  preview.style.left = `${left}px`;
  preview.style.top = `${top}px`;
 };

 const open = (id, opener) => {
  const detail = id && details.find(item => item.dataset.channelNoteDetail === id);
  if (id && !detail) return;
  hidePreview();
  history.hidden = !!id;
  history.querySelector('[data-jump-target]')?.removeAttribute('data-jump-target');
  jumpedYear = null;
  dialog.classList.toggle('is-history', !id);
  for (const item of details) item.hidden = item !== detail;
  title.textContent = id ? 'Community note' : 'Channel timeline';
  if (!dialog.open) {
   returnTarget = opener;
   closeActiveCitation();
   dialog.showModal();
  }
  dialog.scrollTop = 0;
  title.focus({preventScroll:true});
  updateHistoryOverview();
 };

 for (const button of document.querySelectorAll('[data-channel-note]')) {
  button.addEventListener('click', () => button.hasAttribute('data-note-preview')
   ? jumpToNote(button.dataset.channelNote, button)
   : open(button.dataset.channelNote, button));
  if (!button.hasAttribute('data-note-preview')) continue;
  button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') showPreview(button); });
  button.addEventListener('pointerleave', hidePreview);
  button.addEventListener('focus', () => showPreview(button));
  button.addEventListener('blur', hidePreview);
 }
 for (const button of document.querySelectorAll('[data-channel-year]')) {
  button.addEventListener('click', () => {
   open(null, button);
   jumpToYear(button.dataset.channelYear, true);
  });
 }
 for (const button of history.querySelectorAll('[data-history-jump]')) {
  button.addEventListener('click', () => {
   jumpToYear(button.dataset.historyJump);
   // Retain focus in the year index so keyboard users can keep browsing it.
  });
 }
 record.querySelector('[data-channel-history-open]').addEventListener('click', event => open(null, event.currentTarget));
 const resetMap = () => {
  expansionAnimation?.cancel();
  expansionAnimation = null;
  delete record.dataset.recordExpanded;
  delete record.dataset.recordRight;
  delete record.dataset.recordBottom;
  map.scrollTo({top:0,behavior:'instant'});
  map.style.height = '';
  older.hidden = true;
  expandButton.hidden = false;
  expandButton.setAttribute('aria-expanded','false');
  map.classList.remove('is-expanded');
  map.setAttribute('aria-label','Channel corrections by year. Most recent three years shown.');
  map.scrollTop = 0;
 };
 expandButton.addEventListener('click', () => {
  hidePreview();
  const previous = record.getBoundingClientRect();
  record.dataset.recordRight = String(previous.right);
  record.dataset.recordBottom = String(previous.bottom);
  older.hidden = false;
  expandButton.hidden = true;
  expandButton.setAttribute('aria-expanded','true');
  map.classList.add('is-expanded');
  record.dataset.recordExpanded = 'true';
  map.style.maxHeight = '';
  map.setAttribute('aria-label','Channel corrections by year, from creation in 2011 to 2026.');
  map.scrollTo({top:0,behavior:'instant'});
  record.scrollTop = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches && !document.body.hasAttribute('data-setup-preview-motion');
  if (!reduced && older.animate) {
   expansionAnimation = older.animate({height:['0px',`${older.scrollHeight}px`]}, {duration:360,easing:'cubic-bezier(.22,.7,.25,1)'});
  }
  map.focus({preventScroll:true});
 });
 record.addEventListener('beforetoggle', event => {
  if(event.newState!=='open') return;
  resetMap();
  requestAnimationFrame(() => {if(!record.hidden && !map.classList.contains('is-expanded')) map.scrollTop=map.scrollHeight;});
 });
 dialog.querySelector('[data-channel-dialog-close]').addEventListener('click', () => dialog.close());
 dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
 dialog.addEventListener('close', () => {
  recordTrigger.focus({preventScroll:true});
  if (returnTarget && record.contains(returnTarget) && !returnTarget.closest('[hidden]')) returnTarget.focus({preventScroll:true});
 });
 record.addEventListener('toggle', event => {
  if (event.newState !== 'closed') return;
  expansionAnimation?.cancel();
  hidePreview();
 });
 // The preview is anchored to its dot; scrolling or resizing dismisses it.
 window.addEventListener('scroll', hidePreview, {passive:true,capture:true});
 window.addEventListener('resize', hidePreview);
 dialog.addEventListener('scroll', updateHistoryOverview, {passive:true});
 window.addEventListener('resize', updateHistoryOverview);
}
