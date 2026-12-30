const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.hasAttribute('data-setup-preview-motion');

export function wireExamples(root){
  const cards=[...root.querySelectorAll('figure')];
  const choices=[...root.querySelectorAll('[data-choice-index]')];
  const panel=root.querySelector('.tj-cards');
  const pause=root.querySelector('[data-pause-examples]');
  let current=0,timer,visible=false,paused=false,hover=false,focus=false;
  function schedule(){
    clearTimeout(timer);
    pause.hidden=!motionAllowed();
    const playing=visible&&!pause.hidden&&!paused&&!hover&&!focus&&!document.hidden;
    panel.setAttribute('aria-live',playing?'off':'polite');
    if(playing)timer=setTimeout(()=>show(current+1),8500);
  }
  function show(next){
    const forward=next>current;
    current=(next+cards.length)%cards.length;
    cards.forEach((card,i)=>{
      card.setAttribute('aria-hidden',i!==current);
      choices[i].setAttribute('aria-pressed',i===current);
    });
    if(motionAllowed())cards[current].animate([
      {opacity:.2,transform:`translateX(${forward?14:-14}px)`},
      {opacity:1,transform:'none'},
    ],{duration:260,easing:'ease-out'});
    schedule();
  }
  function playback(stop){
    paused=stop;
    pause.setAttribute('aria-label',paused?'Play examples':'Pause examples');
    pause.innerHTML=`<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="${paused?'M4 2v12l10-6Z':'M3 2h4v12H3ZM9 2h4v12H9Z'}"/></svg>`;
    schedule();
  }
  function choose(i){playback(true);show(i);}
  choices.forEach((b,i)=>{
    b.onclick=()=>choose(i);
    b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      choose(i+(e.key==='ArrowLeft'?-1:1));
      choices[current].focus({preventScroll:true});
    };
  });
  pause.onclick=()=>playback(!paused);
  root.onpointerenter=e=>{hover=e.pointerType==='mouse';schedule();};
  root.onpointerleave=()=>{hover=false;schedule();};
  root.addEventListener('focusin',e=>{focus=e.target!==pause;schedule();});
  root.addEventListener('focusout',e=>{focus=root.contains(e.relatedTarget)&&e.relatedTarget!==pause;schedule();});
  let start;
  panel.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null;};
  panel.ontouchend=e=>{
    if(!start)return;
    const touch=e.changedTouches[0],dx=touch.clientX-start.clientX;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(touch.clientY-start.clientY)*1.5)choose(current+(dx<0?1:-1));
    start=null;
  };
  new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.5;schedule();},{threshold:.5}).observe(root);
  window.addEventListener('setup-motion-change',schedule);
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  playback(false);
}
