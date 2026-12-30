import './setup-motion.js';
import {ratingControls} from './time-rate-keys.js';

for (const plot of document.querySelectorAll('.tu-mix')) {
  const periods = plot.querySelectorAll('[data-period]');
  for (const period of periods) period.addEventListener('click', () => {
    for (const other of periods) other.setAttribute('aria-pressed', String(period===other));
    for (const key of plot.querySelectorAll('[data-key]')) key.hidden = key.dataset.key !== period.dataset.period;
  });
}

for (const table of document.querySelectorAll('.tu-channels table')) {
  const body = table.tBodies[0];
  const expand=table.parentElement.querySelector('[data-all-channels]');
  expand?.addEventListener('click',()=>{
    const all=table.classList.toggle('tu-all');
    expand.setAttribute('aria-expanded',all);
    expand.textContent=all ? 'Show fewer channels' : 'Show all '+body.rows.length+' channels';
    if(!all && expand.getBoundingClientRect().bottom<120) expand.scrollIntoView({block:'center'});
  });
  if(table.closest('#channels'))continue; // The paired history tables share one sort.
  for (const control of table.querySelectorAll('[data-column]')) control.addEventListener('click', () => {
    const heading = control.closest('th');
    const ascending = heading.getAttribute('aria-sort') === 'descending';
    table.querySelector('[aria-sort]')?.removeAttribute('aria-sort');
    heading.setAttribute('aria-sort',ascending ? 'ascending':'descending');
    const col = Number(control.dataset.column) + 1;
    const value = row => Number(row.cells[col].dataset.value);
    body.append(...[...body.rows].sort((a,b) => (ascending ? 1 : -1)*(value(a)-value(b))));
  });
}

// This practice deck never changes a visitor's account or the reference charts.
for (const rating of document.querySelectorAll('.tu-rate')) {
  const cards = [...rating.querySelectorAll('.tu-clip')];
  const deck = rating.querySelector('.tu-deck');
  const replay = rating.querySelector('[data-replay]');
  const undo = rating.querySelector('[data-undo]');
  const history = [];
  const options = [...rating.querySelectorAll('[data-answer]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hand='M4 12.2 6.5 12c1.4-2.1 2.2-4.5 2.6-7.2.1-1 1-1.6 1.9-1.3 1.8.6 2.4 2.5 1.9 4.5l-.5 2.1 4.6.3c2 .1 3 1.6 2.6 3.4l-1 4.2c-.4 1.9-1.8 2.8-3.7 2.6l-3.6-.4c-1.7-.2-2.7-1.1-4.1-1.5L4 18.4Z';
  function badge(answer){
    return `<div class="tu-verdict" data-choice="${answer}"><svg viewBox="0 0 24 24" width="54" height="54" fill="currentColor" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path transform="rotate(${answer===1?180:0} 12 12)" d="${answer===2?'M5 12h14':hand}"/></svg></div>`;
  }

  // Match rateRecentDesktopMotion. The desktop verdict is an immediate
  // response to a choice, independent of the preview's automatic motion.
  const closeHint=ratingControls({rating,undo,options,cards,history,badge});
  let finish;
  function transition(card,answer,back=false) {
    finish?.();
    const still=reduced.matches&&matchMedia('(pointer:coarse)').matches&&!document.body.hasAttribute('data-setup-preview-motion');
    if(!back)for(const button of options){
      button.setAttribute('aria-disabled','true');
      button.toggleAttribute('data-selected',Number(button.dataset.answer)===answer);
    }
    const face=card.cloneNode(true);
    face.setAttribute('aria-hidden','true');
    face.hidden=false;
    face.classList.add('tu-moving');
    face.querySelector('img').loading='eager';
    if(!back)face.insertAdjacentHTML('beforeend',badge(answer));
    deck.append(face);
    if(back)card.style.visibility='hidden';
    const sign=answer===0?1:-1;
    const pose=(x=0,y=0,angle=0)=>`translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(1)`;
    const frames=[
      {transform:pose(),opacity:1,filter:'blur(0px)',clipPath:'inset(0% round 16px)',offset:0},
      {transform:answer===2?pose(0,8):pose(18*sign,0,2*sign),opacity:1,offset:.3},
      {transform:answer===2?pose(0,38):pose(115*sign,0,5*sign),opacity:0,offset:1}
    ];
    const effect=still ? [{opacity:1},{opacity:1}] :
      back ? frames.reverse().map(f=>({...f,offset:1-f.offset})) : frames;
    const animation=face.animate(effect,{
      duration:still?150:280,easing:back?'cubic-bezier(.2,.8,.2,1)':'cubic-bezier(.3,0,.25,1)',fill:'both'
    });
    finish=animation.onfinish=()=>{
      animation.onfinish=null;
      animation.cancel();
      face.remove();
      for(const button of options){
        button.removeAttribute('data-selected');
        button.removeAttribute('aria-disabled');
      }
      card.style.visibility='';
      finish=null;
    };
  }
  function show() {
    const index = history.length;
    const done = index===cards.length;
    cards.forEach((card,i) => card.hidden=i!==index);
    rating.querySelector('.tu-rated').hidden=!done;
    rating.querySelector('.tu-position').textContent = done ? 'Complete' : (index+1)+' of '+cards.length;
    rating.querySelector('.tu-answers').hidden=done;
    replay.hidden=!done;
    undo.disabled=index===0;
    const last=options.find(button=>Number(button.dataset.answer)===history.at(-1));
    undo.setAttribute('aria-label',index?`Undo ${last.textContent} for ${cards[index-1].querySelector('strong').textContent}`:'Undo the last rating');
  }
  show();
  function rate(option) {
    closeHint();
    if (history.length===cards.length || option.hasAttribute('aria-disabled')) return;
    finish?.();
    const answer=Number(option.dataset.answer);
    transition(cards[history.length],answer);
    history.push(answer);
    show();
    if (!replay.hidden) replay.focus({preventScroll:true});
  }
  undo.addEventListener('click', () => {
    closeHint();
    finish?.();
    const answer=history.pop();
    show();
    transition(cards[history.length],answer,true);
    if (undo.disabled||document.activeElement===replay) options[0].focus({preventScroll:true});
  });
  replay.addEventListener('click', () => {
    finish?.();
    history.length=0;
    show();
    options[0].focus({preventScroll:true});
  });
  options.forEach(button => button.addEventListener('click', () => rate(button)));
  // Horizontal gestures leave vertical page scrolling to the browser.
  let start;
  deck.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button!==0 || !replay.hidden) return;
    start = event;
    deck.setPointerCapture(event.pointerId);
  });
  deck.addEventListener('pointerup', event => {
    if (!start || start.pointerId!==event.pointerId) return;
    const dx=event.clientX-start.clientX, dy=event.clientY-start.clientY;
    start=null;
    if (Math.abs(dx)>Math.max(45,Math.abs(dy)*1.4)) rate(options[dx<0 ? 0 : 2]);
  });
  deck.addEventListener('pointercancel', () => {start=null;});
}
