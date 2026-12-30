import './concepts-b-interactions.js';

const picker = document.querySelector('.theme-picker');
const tabs = [...document.querySelectorAll('.theme-picker button')];
const groups = [...document.querySelectorAll('.idea-theme')];

function showTheme(active) {
  for (const [index, group] of groups.entries()) {
    group.hidden = group !== active;
    tabs[index].setAttribute('aria-pressed', String(group === active));
  }
  document.dispatchEvent(new Event('concept-idea-change'));
}

function hashTarget(hash) {
  try {return document.getElementById(decodeURIComponent(hash.slice(1)));}
  catch {return null;}
}

// Reveal a topic before the browser follows an existing deep link. The AI,
// API and channel readers retain their own keyboard and selection logic.
function reveal(target) {
  const entry = target?.closest('.ideas-entry');
  if (entry) entry.open = true;
  if (picker) showTheme(target?.closest('.idea-theme') || groups[0]);
}

function readLocation() {
  const target = hashTarget(location.hash);
  reveal(target);
  if (target) requestAnimationFrame(() => {
    const section = target.closest('.cb-section');
    const destination = target === section ? section.closest('.ideas-entry') || section : target;
    destination.scrollIntoView({block:'start', behavior:'instant'});
  });
}

if (picker) {
  picker.hidden = false;
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => {
      const group = groups[index];
      if (!group.hidden) return;
      showTheme(group);
      history.pushState(null, '', '#' + group.id);
    });
  }
}

document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = hashTarget(anchor.hash);
  if (!target?.closest('.ideas-study')) return;
  if (anchor.hasAttribute('data-next-theme')) {
    event.preventDefault();
    const button = tabs[groups.indexOf(target.closest('.idea-theme'))];
    button.click();
    button.focus({preventScroll:true});
    picker.scrollIntoView({block:'start'});
  } else {
    reveal(target);
  }
});

for (const entry of document.querySelectorAll('.ideas-entry')) {
  entry.addEventListener('toggle', () => {
    if (!entry.open && entry.contains(hashTarget(location.hash))) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });
}
window.addEventListener('hashchange', readLocation);
readLocation();
