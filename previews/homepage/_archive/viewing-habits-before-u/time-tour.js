import './time-examples.js';
import {wireHistory} from './time-history.js';
import {journey,wireExamples} from './time-journey.js';
import {wireBoard} from './time-board.js';
import {wireHabits} from './time-layouts.js';

const copy = document.getElementById('tt-descriptions').content;
const rail = document.querySelector('.preview-rail');
const syncRail = () => document.body.style.setProperty('--tt-rail',rail.offsetHeight+'px');
new ResizeObserver(syncRail).observe(rail);
syncRail();

// Some browsers also suppress native smooth scrolling at the OS level.
// Respect that preference unless the visitor opted in on the preview rail.
let scrollVisit;
function visit(el,arrive) {
  scrollVisit?.abort();
  let target=el;
  if(el.matches('.tt-history')){
    target=el.closest('.hb-desk')||el.closest('#history')||el;
  }
  el.focus({preventScroll:true});
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.hasAttribute('data-setup-preview-motion');
  const distance=target.getBoundingClientRect().top-(parseFloat(getComputedStyle(target).scrollMarginTop)||0);
  if(!motion||Math.abs(distance)<5){
    target.scrollIntoView({block:'start',behavior:'instant'});
    arrive();
    return;
  }
  const controller=scrollVisit=new AbortController();
  const {signal}=controller;
  // Vertical travel and the day carousel begin in the same frame.
  arrive();
  for(const type of ['wheel','pointerdown','keydown','setup-motion-change']){
    window.addEventListener(type,()=>controller.abort(),{signal,passive:true});
  }
  const start=performance.now(),from=scrollY;
  const duration=Math.min(740,320+Math.abs(distance)*.27);
  function frame(now){
    if(signal.aborted)return;
    const t=Math.min(1,Math.max(0,(now-start)/duration));
    window.scrollTo({top:from+distance*t*t*(3-2*t),behavior:'instant'});
    if(t<1)requestAnimationFrame(frame);
    else controller.abort();
  }
  requestAnimationFrame(frame);
}
const selectDate=wireHistory({visit});
const habits=document.querySelector('.habits');
const boards=[...document.querySelectorAll('.tt-board')];
const initialModes=boards.map(el=>el.dataset.mode);
const renderers=boards.map(board=>wireBoard(board,selectDate,copy));
const demo=document.querySelector('.tj-demo');
const examples=document.querySelector('.tj-advice');
if(examples)wireExamples(examples);
if(habits)wireHabits(habits,renderers[0],visit);
if(demo&&demo.querySelector('.tj-hint'))journey(demo,renderers[0]);
const trendButtons=[...document.querySelectorAll('[data-trend]')];
trendButtons.forEach((button,i)=>button.addEventListener('click',()=>{
  trendButtons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  document.querySelectorAll('.tt-trend-view img').forEach((img,k)=>img.hidden=k!==i);
}));

// H fits local links into the shared header. The brand, actions and directory
// are all still the site's normal controls.
if(document.body.classList.contains('time-h')) {
  const nav=document.createElement('nav');
  nav.className='tt-nav';
  nav.setAttribute('aria-label','Time usage sections');
  const items=[['trends','Overview'],['daily-use','Daily use'],['history','History'],['when-you-watch','Patterns'],['activity-mix','Activity mix'],['rate-recent','Ratings'],['group-usage','Group']];
  const menuLinks=nav.cloneNode(false);
  menuLinks.className='tt-menu-links';
  const links=items.map(([id,name])=>{
    const anchor=document.createElement('a');
    anchor.href='#'+id;
    anchor.textContent=name;
    const menuLink=anchor.cloneNode(true);
    for (const control of [anchor,menuLink]) control.addEventListener('click',()=>{
      const index=boards.findIndex(board=>board.closest('section')?.id===id);
      if(index>=0 && boards[index].dataset.mode!==initialModes[index])renderers[index](initialModes[index]);
    });
    menuLinks.append(menuLink);
    nav.append(anchor);
    return anchor;
  });
  document.querySelector('[data-directory-standard]').prepend(nav);
  document.querySelector('[data-directory-content]').prepend(menuLinks);
  const select=document.createElement('select');
  select.setAttribute('aria-label','Go to Time usage section');
  items.forEach(([id,label])=>select.add(new Option(label,id)));
  nav.append(select);
  select.addEventListener('change',()=>links[select.selectedIndex].click());
  function locate(){
    const active=items.findLastIndex(([id])=>document.getElementById(id).getBoundingClientRect().top<=Math.max(180,innerHeight*.32));
    links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    select.selectedIndex=Math.max(0,active);
  }
  addEventListener('scroll',locate,{passive:true});
  locate();
}

const steps=[...document.querySelectorAll('[data-step]')];
if(steps.length){
  const wide=matchMedia('(min-width: 1100px) and (min-height: 720px)');
  let last=0;
  const stage=document.querySelector('.tt-stage');
  function show(i){
    steps.forEach((step,j)=>step.setAttribute('aria-pressed',i===j));
    renderers[0](steps[i].dataset.step);
    last=i;
  }
  steps.forEach((step,i)=>step.addEventListener('click',()=>show(i)));
  function follow(){
    if(!wide.matches||stage.querySelector(':focus-visible'))return;
    const y=stage.getBoundingClientRect().top+stage.offsetHeight*.52;
    const i=steps.findLastIndex(step=>step.parentElement.getBoundingClientRect().top<=y);
    if(i>=0 && last!==i)show(i);
  }
  addEventListener('scroll',follow,{passive:true});
  follow();
}
