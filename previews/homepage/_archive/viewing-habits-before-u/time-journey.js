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

function indicate(board,mode) {
  // Point to the actual tab, including the Sources / Ratings switch which
  // looks like a label until someone tries it.
  const tabs=board.querySelectorAll('.tt-chart [data-tab="'+mode+'"]');
  const control=mode==='ratings'?board.querySelector('.tt-swap'):tabs[mode==='daily'?1:0];
  if(!control)return;
  const ring=document.createElement('span');
  ring.className='tj-ring';
  control.append(ring);
  if(!motionAllowed()){
    control.classList.add('tj-cue');
    setTimeout(()=>control.classList.remove('tj-cue'),1250);
    ring.remove();
    return;
  }
  ring.animate([
    {transform:'translate(-50%,-50%) scale(.4)',opacity:.95},
    {transform:'translate(-50%,-50%) scale(2.2)',opacity:0}
  ],{duration:750,iterations:2,easing:'ease-out'}).onfinish=()=>ring.remove();
}

export function journey(demo,show){
  const stage=demo.querySelector('.tj-stage');
  const board=stage.querySelector('.tt-board');
  const steps=[...stage.querySelectorAll('[data-view]')];
  const title=stage.querySelector('h2');
  const hint=stage.querySelector('.tj-hint p');
  const play=stage.querySelector('[data-run]');
  const follow=stage.querySelector('[data-follow]');
  const next=stage.querySelector('[data-next]');
  const prev=stage.querySelector('[data-prev]');
  const position=stage.querySelector('[data-position]');
  const guided=document.body.classList.contains('time-l');
  const rail=document.querySelector('.preview-rail');
  let current=0,scrollStep=0,paused=false,wide=false;
  let timer,frame;
  const end=steps.length-1;
  const pace=()=>Math.round(Math.max(225,innerHeight*.38));
  // Ignore expanded editors when measuring the space needed for the tour.
  const height=()=>board.offsetWidth*.525+(innerWidth>=1300?0:105);
  const inset=()=>rail.offsetHeight+Math.max(18,Math.round((innerHeight-rail.offsetHeight-height())/2));
  const start=()=>demo.getBoundingClientRect().top+demo.clientTop+parseFloat(getComputedStyle(demo).paddingTop);
  const offset=()=>Math.max(0,inset()-start());

  function heading(mode,day,monthly){
    current=steps.findIndex(step=>step.dataset.view===mode);
    const active=steps[current];
    title.textContent=monthly?'Monthly use':active.textContent;
    const monthlyHelp=day?'This breakdown shows which channels account for the monthly average. Select the green line to return to Daily limits.':'Each bar shows your daily average for a month. Pick a month to see which channels took up the most time.';
    const dailyHelp=guided?'Choose Timeline to see each visit. Select the green line on the chart to return to Daily limits.':'See which channels took up the day and how you rated that time. Open Timeline for each visit, or select the green line to return to Daily limits.';
    hint.textContent=monthly?monthlyHelp:mode==='daily'&&day?dailyHelp:active.dataset.help;
    steps.forEach((step,i)=>{
      if(i===current)step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    });
    if(position)position.textContent=(current+1)+' of '+steps.length;
    if(!guided){
      const label=(current===end?'Back to ':'Next · ')+steps[(current+1)%steps.length].textContent;
      next.querySelector('span').textContent=label;
      next.setAttribute('aria-label',label);
      prev.setAttribute('aria-label','Previous · '+steps[(current+end)%steps.length].textContent);
    }else next.setAttribute('aria-label',current===end?'Back to Daily use':'Next view');
  }
  heading(board.dataset.mode,board.dataset.day);
  board.addEventListener('time-view',e=>heading(e.detail.mode,e.detail.day,e.detail.monthly));
  function change(index) {
    const key=steps[index].dataset.view;
    show(key);
    if(guided)indicate(board,key);
  }
  function stop(){
    if(!play)return;
    clearTimeout(timer);
    timer=null;
    play.querySelector('span').textContent='Take a tour';
    play.querySelector('path').setAttribute('d','M7 4L20 12L7 20Z');
  }
  function advance(){
    timer=setTimeout(()=>{
      if(current===end){stop();return;}
      change(current+1);
      advance();
    },5200);
  }
  if(play)play.onclick=()=>{
    if(timer){stop();return;}
    play.querySelector('span').textContent='Pause tour';
    play.querySelector('path').setAttribute('d','M6 4H10V20H6ZM14 4H18V20H14Z');
    if(current===end)change(0);
    else indicate(board,steps[current].dataset.view);
    advance();
  };
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)stop();
  });
  observer.observe(board);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});

  // Taking control releases the remaining scroll distance, so visitors can
  // continue straight to history without passing through a frozen panel.
  function explore(){
    stop();
    if(!wide||paused)return;
    demo.style.setProperty('--travel',Math.min(offset(),pace()*end)+'px');
    paused=true;
    follow.hidden=false;
    demo.classList.add('tj-paused');
  }
  board.addEventListener('pointerdown',explore,true);
  board.addEventListener('keydown',explore,true);
  board.addEventListener('click',explore,true);
  function seek(i){
    stop();
    if(wide&&!paused){
      const top=scrollY+start()-inset()+pace()*i;
      // Skip intermediate views when jumping directly between two chapters.
      const pinned=offset()>0&&offset()<=pace()*end;
      window.scrollTo({top,behavior:!pinned&&motionAllowed()?'smooth':'instant'});
    }else change(i);
  }
  steps.forEach((step,i)=>step.addEventListener('click',()=>seek(i)));
  next.onclick=()=>seek((current+1)%steps.length);
  if(prev)prev.onclick=()=>seek((current+end)%steps.length);

  function readPosition(){
    frame=null;
    if(!wide||paused)return;
    const i=Math.min(end,Math.floor(offset()/pace()+.46));
    if(i===scrollStep)return;
    scrollStep=i;
    change(i);
  }
  function monitor(){if(!frame)frame=requestAnimationFrame(readPosition);}
  function layout(){
    wide=guided&&innerWidth>=1080&&innerHeight>height()+rail.offsetHeight+36;
    demo.classList.toggle('tj-following',wide);
    play.hidden=wide;
    follow.hidden=!(wide&&paused);
    if(!wide){scrollStep=-1;return;}
    stop();
    demo.style.setProperty('--stick',inset()+'px');
    if(!paused)demo.style.setProperty('--travel',pace()*end+'px');
    monitor();
  }
  follow.onclick=()=>{
    demo.classList.remove('tj-paused');
    paused=false;
    scrollStep=-1;
    layout();
  };
  if(guided){
    addEventListener('scroll',monitor,{passive:true});
    addEventListener('resize',layout);
    new ResizeObserver(layout).observe(rail);
    layout();
  }
}
