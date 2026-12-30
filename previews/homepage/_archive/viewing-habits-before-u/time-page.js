import './time-examples.js';

const chapters = [...document.querySelectorAll('.time-chapter, .time-overview, .time-section')];
const presets = [...document.querySelectorAll('[data-study-page="time"] .preview-tabs a')].filter(a=>'ABCDEFG'.includes(a.querySelector('.study-letter').textContent)).map(link => ({
  link, original: ['A','B','C'].includes(link.querySelector('.study-letter').textContent)
}));
const requestedView = new URLSearchParams(location.search).get('view');

// Each arrangement has the same chapter and screenshot IDs. Link the other
// presets to the view being read, leaving the opening charts at page top.
function linkPresets() {
  const line = innerHeight * .4;
  const chapter = chapters.find(section => !section.hidden && section.getBoundingClientRect().bottom > line);
  const view = chapter?.querySelector('.time-choices [aria-pressed="true"]');
  const hash = chapter && chapter.id !== 'trends' ? '#' + chapter.id : '';
  const image = view?.getAttribute('aria-controls').slice(5);
  const regrouped = {channels:'#activity-mix', ratings:'#rate-recent'};
  for (const {link,original} of presets) {
    const search = original && image ? '?view=' + image : '';
    const target = original ? hash : regrouped[image] || hash;
    if (link.search !== search) link.search = search;
    if (link.hash !== target) link.hash = target;
  }
}
window.addEventListener('scroll', linkPresets, {passive:true});
window.addEventListener('resize', linkPresets);

for (const layout of document.querySelectorAll('.time-layout, .time-spread')) {
  const choices = layout.querySelector('.time-choices');
  const views = [...layout.querySelectorAll('.time-view')];
  if (choices) {
    const buttons = [...choices.querySelectorAll('button')];
    function select(active) {
      for (const [index, button] of buttons.entries()) {
        const selected = active === button;
        button.setAttribute('aria-pressed', String(selected));
        views[index].setAttribute('aria-hidden', String(!selected));
        views[index].inert = !selected;
      }
    }
    for (const button of buttons) button.addEventListener('click', () => {
      select(button);
      linkPresets();
    });
    select(buttons.find(button => button.getAttribute('aria-controls') === 'view-' + requestedView) || buttons[0]);
    choices.hidden = false;
  }
  layout.classList.add('is-ready');
}

// The explorer links remain ordinary chapter anchors without JavaScript.
const explorer = document.querySelector('.time-explorer');
if (explorer) {
  const links = [...explorer.querySelectorAll('.time-index a')];
  function choose(hash) {
    const requested = document.getElementById(hash.slice(1))?.closest('.time-pages > section');
    const active = requested || chapters[0];
    for (const section of chapters) section.hidden = section !== active;
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    linkPresets();
    return active;
  }
  for (const link of links) link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    const active = choose(link.hash);
    if (active.getBoundingClientRect().top < 80) active.scrollIntoView({block:'start'});
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  });
  window.addEventListener('hashchange', () => choose(location.hash));
  choose(location.hash);
}
linkPresets();
