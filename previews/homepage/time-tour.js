import './time-examples.js';
import {wireHistory} from './time-history.js';
import {wireExamples} from './time-journey.js';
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
// Reuse each bundled illustration across history, ratings and the extension.
const portraits=document.querySelector('[data-portraits]').content;
const pictures=new Map(), stills=new Map();
for(const img of portraits.children){
  pictures.set(img.dataset.channel,img.src);
  stills.set(img.dataset.still,img.src);
}
for(const img of document.querySelectorAll('.habits img[data-still]')){
  img.src=stills.get(img.dataset.still);
}
const selectDate=wireHistory({visit,pictures});
const show=wireBoard(document.querySelector('.tt-board'),selectDate,copy);
wireExamples(document.querySelector('.tj-advice'));
wireHabits(document.querySelector('.habits'),show);
