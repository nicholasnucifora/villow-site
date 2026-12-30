import {
  positionViewingActivityPreview,createViewingActivityPreviewMotion,
  followViewingActivityPreviewAnchor,observeViewingActivityPreviewDismissal,
  shouldOpenViewingActivityFocusPreview,
} from './time-app-charts.js';
import {duration} from './time-diary.js';

// Use the rendered Videos list so the episode title, art, and recorded rating
// agree even when a session straddles two hours or the list is filtered.
export function activityPreview(view,videos,motion){
  const library=new Map(videos.map(video=>[video.dataset.visit,video]));
  let active,restoring=false;
  function close(restore=false){
    if(!active)return;
    const {anchor,el,events,glide}=active;
    active=null;
    events.abort();
    glide.dispose();
    el.remove();
    for(const part of view.querySelectorAll('[data-inspected]'))part.removeAttribute('data-inspected');
    anchor.removeAttribute('aria-describedby');
    if(restore){
      restoring=true;
      anchor.focus({preventScroll:true});
      restoring=false;
    }
  }
  function place(pointerX,mode){
    const {anchor,el,glide}=active;
    const rect=anchor.getBoundingClientRect();
    const position=positionViewingActivityPreview({
      anchor:rect,width:256,height:el.querySelector('img')?280:76,
      viewportWidth:innerWidth,viewportHeight:innerHeight,pointerX,
    });
    active.attachment={anchor:rect,position};
    el.dataset.placement=position.placement;
    glide.move(position,mode);
  }
  function open(anchor,pinned,pointerX){
    close();
    const {visit,minutes,channel,grade}=anchor.dataset;
    const video=library.get(visit);
    const title=video?.querySelector('strong').textContent;
    const el=document.createElement('aside');
    el.id='vh-visit';
    el.className='vh-visit';
    el.setAttribute('role',pinned?'dialog':'tooltip');
    el.setAttribute('aria-label',video?'Viewing details for '+title:channel);
    const watched=duration(+minutes);
    const exit=pinned?'<button type="button" aria-label="Close viewing details"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l10 10M13 3 3 13"/></svg></button>':'';
    if(video){
      el.innerHTML=`<div><img width="232" height="131" alt="" decoding="async">${exit}</div>
        <strong class="vh-visit-title"></strong><p class="vh-visit-channel"></p>
        ${video.dataset.source==='Watch together'?'<p>Watch together</p>':''}
        <div class="vh-visit-info"><span><b>${watched}</b> watched</span>
        <strong data-result="${grade}">${video.dataset.rating}</strong></div>`;
      el.querySelector('img').src=video.querySelector('img').src;
      el.querySelector('.vh-visit-title').textContent=title;
      el.querySelector('.vh-visit-channel').textContent=channel;
    }else{
      el.innerHTML=`${exit}<strong class="vh-visit-title">${channel}</strong><p><b>${watched}</b>${channel==='Browsing Villow'?' without a video playing':''}</p>`;
    }
    document.body.append(el);
    anchor.setAttribute('aria-describedby',el.id);
    for(const part of view.querySelectorAll(`[data-visit="${visit}"]`))part.setAttribute('data-inspected','');
    const events=new AbortController();
    const glide=createViewingActivityPreviewMotion({
      render:({left,top})=>{el.style.transform=`translate3d(${left}px,${top}px,0)${el.dataset.placement==='above'?' translateY(-100%)':''}`;},
      requestFrame:fn=>requestAnimationFrame(fn),cancelFrame:id=>cancelAnimationFrame(id),
      now:()=>performance.now(),reducedMotion:()=>!motion(),
    });
    active={anchor,pinned,el,glide,events};
    place(pointerX,'instant');
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape')close(el.contains(document.activeElement));
    },{signal:events.signal});
    if(!pinned)return;
    const outside=e=>{if(e.target!==anchor&&!el.contains(e.target))close();};
    document.addEventListener('pointerdown',outside,{capture:true,signal:events.signal});
    document.addEventListener('focusin',outside,{signal:events.signal});
    const button=el.querySelector('button');
    button.onclick=()=>close(true);
    if(pointerX===undefined)button.focus({preventScroll:true});
  }
  observeViewingActivityPreviewDismissal({
    viewport:window,getPinned:()=>active?.pinned??null,dismiss:()=>close(),
    movePinned:()=>{
      const {anchor,attachment,glide}=active;
      glide.move(followViewingActivityPreviewAnchor(attachment,anchor.getBoundingClientRect()),'scroll');
    },
  });
  view.addEventListener('pointerover',e=>{
    const anchor=e.target.closest('[data-visit]');
    if(anchor&&e.pointerType==='mouse'&&!active?.pinned)open(anchor,false,e.clientX);
  });
  view.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&active?.anchor===e.target&&!active.pinned)place(e.clientX,'pointer');
  });
  view.addEventListener('focusin',e=>{
    if(!restoring&&e.target.matches('[data-visit]')&&shouldOpenViewingActivityFocusPreview(e.target))open(e.target,false);
  });
  for(const event of ['pointerout','focusout'])view.addEventListener(event,e=>{
    if(active?.anchor===e.target&&!active.pinned)close();
  });
  view.addEventListener('click',e=>{
    const anchor=e.target.closest('[data-visit]');
    if(!anchor)return;
    if(active?.pinned&&active.anchor===anchor)close();
    else open(anchor,true,e.detail?e.clientX:undefined);
  });
  return close;
}
