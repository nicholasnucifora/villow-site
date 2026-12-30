import './time-tour.js';

// The sticky strip shares space with the site header as it reappears on scroll.
const guide = document.querySelector('.tu-guide');
const rail = document.querySelector('.preview-rail');
const nav = document.querySelector('.tu-nav');
const links = [...document.querySelectorAll('.tu-nav a')];
const presets = [...rail.querySelectorAll('.preview-tabs a')].filter(a=>'ABCDEFG'.includes(a.querySelector('.study-letter').textContent));
const chapters = [...guide.querySelectorAll('.tu-part')];
const overview = guide.querySelector('#trends');
const single = document.body.classList.contains('time-e');
const compact = document.body.classList.contains('time-g');
const topics = [overview,...chapters];
const findTopic = hash => topics.find(part => '#'+part.id===hash);
const sizeRail = () => {
  guide.style.setProperty('--rail',rail.offsetHeight+'px');
  if (nav) guide.style.setProperty('--topic-height',nav.offsetHeight+'px');
};
sizeRail();
const measure = new ResizeObserver(sizeRail);
measure.observe(rail);
if (nav) measure.observe(nav);
let lastTopic;
function markTopic(active) {
  if (active===lastTopic) return;
  lastTopic=active;
  for (const link of links) {
    if (link.hash==='#'+active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  if (nav) {
    const strip=nav.firstElementChild;
    const current=nav.querySelector('[aria-current]');
    if (current && strip.scrollWidth>strip.clientWidth) strip.scrollLeft=current.offsetLeft-(strip.clientWidth-current.offsetWidth)/2;
  }
}
let lastTarget;
function track() {
  const line = Math.max(rail.offsetHeight+90, innerHeight*.4);
  const current = topics.find(part => !part.hidden && (!compact || part.open || part===overview) && part.getBoundingClientRect().bottom>line);
  const active = single ? chapters.find(part=>!part.hidden) : current;
  if (active) markTopic(active);
  const hash = current && current!==overview ? '#'+current.id : '';
  if (hash===lastTarget) return;
  lastTarget=hash;
  for (const link of presets) link.hash=hash;
}
function reveal(target) {
  if (single) {
    const active = !target || target===overview ? chapters[0] : target;
    for (const chapter of chapters) chapter.hidden=chapter!==active;
    markTopic(active);
  }
  if (compact && target?.matches('details')) target.open=true;
  track();
}
// Keep the new title underneath both bars, even if the previous topic was
// several screens tall. Scrolling up also brings back the site header.
function alignTopic(target) {
  const top = target.getBoundingClientRect().top;
  const belowStrip = rail.offsetHeight + nav.offsetHeight;
  const header = document.querySelector('.site-directory-header');
  const headerVisible = header?.matches('.n-header-floating:not(.n-header-hidden)');
  const returning = top < belowStrip-2 || (headerVisible && top < belowStrip+header.offsetHeight+2);
  const offset = belowStrip + (returning ? header?.offsetHeight || 0 : 0);
  if (target===overview) window.scrollTo({top:0,behavior:'instant'});
  else if (Math.abs(top-offset)>2) window.scrollBy({top:top-offset,behavior:'instant'});
}
function followLocation() {
  const target = findTopic(location.hash);
  reveal(target);
  if (target && (single || compact)) target.scrollIntoView({block:'start',behavior:'instant'});
}
guide.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
  const target = findTopic(link.hash);
  if (!target) return;
  if (single) {
    event.preventDefault();
    const fromNext = link.matches('.tu-next');
    reveal(target);
    if (location.hash!==link.hash) history.pushState(null,'',link.hash);
    const fromPanel = fromNext;
    if (fromPanel) links.find(item=>item.hash===link.hash)?.focus({preventScroll:true});
    alignTopic(target);
  }
});
window.addEventListener('hashchange', followLocation);
window.addEventListener('scroll', track, {passive:true});
window.addEventListener('resize', track);
guide.addEventListener('toggle', track, true);
followLocation();
guide.addEventListener('timeline-request',()=>reveal(chapters[0]));
