import {previewPageURL} from './preview-pages.js';

const guide = document.querySelector('.manual-page');
const panels = [...guide.querySelectorAll('.manual-step')];
const index = guide.querySelector('.manual-index details');
const stepLinks = [...index.querySelectorAll('a')];
const narrow = matchMedia('(max-width: 760px)');
const path = new URLSearchParams(location.search).get('path');

if (path === 'web' || path === 'both') {
 for (const link of guide.querySelectorAll('[data-setup-return]')) {
  link.href = `${previewPageURL('setup-instructions')}?path=${path}#create`;
 }
}

function showStep(navigate) {
 const current = panels.find(panel => '#' + panel.id === location.hash) || panels[0];
 for (const panel of panels) panel.hidden = panel !== current;
 for (const link of stepLinks) {
  if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'step');
  else link.removeAttribute('aria-current');
 }
 if (navigate) {
  if (narrow.matches) index.open = false;
  current.querySelector('h2').focus({preventScroll:true});
  current.scrollIntoView({block:'start', behavior:'instant'});
 }
}

index.open = !narrow.matches;
narrow.addEventListener('change', () => { index.open = !narrow.matches; });
showStep(panels.some(panel => '#' + panel.id === location.hash));
window.addEventListener('hashchange', () => {
 // Leave the shared skip link and any other page landmarks in charge of focus.
 showStep(!location.hash || panels.some(panel => '#' + panel.id === location.hash));
});

const status = guide.querySelector('[data-copy-status]');
for (const button of guide.querySelectorAll('[data-copy]')) {
 button.hidden = false;
 button.addEventListener('click', async () => {
  const code = button.closest('.manual-snippet').querySelector('code');
  try {
   await navigator.clipboard.writeText(code.textContent);
   status.textContent = 'Copied to clipboard.';
   button.textContent = 'Copied';
   setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  } catch {
   const range = document.createRange();
   range.selectNodeContents(code);
   const selection = window.getSelection();
   selection.removeAllRanges();
   selection.addRange(range);
   status.textContent = 'Text selected. Use your device’s copy command.';
  }
 });
}
