import {rateKeyboardAction,RATE_LETTERS} from './time-app-charts.js';
import {popup} from './time-popups.js';

// Keep the demonstration's preferences separate from the signed-in app.
const prefix='villow_preview_rating_';
function preference(key,value){
  try{
    if(value===undefined)return localStorage.getItem(prefix+key);
    localStorage.setItem(prefix+key,value);
  }catch{ /* Shortcuts still work with storage disabled. */ }
}

export function ratingControls({rating,undo,options,cards,history,badge}){
  const [dislike,unsure,like]=options;
  const buttons={undo,dislike,unsure,like};
  const directions={undo:'up',dislike:'left',unsure:'down',like:'right'};
  const mobile=matchMedia('(max-width:639px), (pointer:coarse) and (max-width:1023px)');
  let panel,timer,restoring=false,dismissed=preference('dismissed')==='true';
  rating.dataset.keys=preference('keys')==='wasd'?'wasd':'arrows';

  function close(){
    clearTimeout(timer);
    panel?.close();
  }
  function leave(){
    clearTimeout(timer);
    timer=setTimeout(close,140);
  }
  function restore(button){
    close();
    restoring=true;
    button.focus({preventScroll:true});
    restoring=false;
  }
  for(const [action,button] of Object.entries(buttons)){
    const direction=directions[action],letter=RATE_LETTERS[direction];
    button.setAttribute('aria-keyshortcuts','Arrow'+direction[0].toUpperCase()+direction.slice(1)+' '+letter);
    button.querySelector('i').dataset.letter=letter;
    button.onmouseenter=()=>show(button);
    button.onmouseleave=leave;
    button.onfocus=()=>{if(!restoring&&button.matches(':focus-visible'))show(button,true);};
    button.onblur=e=>{if(!panel?.el.contains(e.relatedTarget))leave();};
    button.onkeydown=e=>{
      if(e.key==='Tab'&&!e.shiftKey&&panel?.owner===button){
        e.preventDefault();
        panel.el.querySelector('button').focus({preventScroll:true});
      }
    };
  }
  const label=button=>button.textContent.trim();
  function keys(){
    const layout=family=>`<div data-keys="${family}">${family==='arrows'?'Arrow keys':'W A S D'}
      <div class="tu-diagram" aria-hidden="true">
        <span>${undo.querySelector('i').outerHTML}Undo</span>
        ${options.map(b=>`<span data-answer="${b.dataset.answer}">${b.querySelector('i').outerHTML}</span>`).join('')}
      </div></div>`;
    return `<strong>Use arrow keys or WASD</strong>
      <div class="tu-layouts">${layout('arrows')}${layout('wasd')}</div>
      <div class="tu-legend">
        ${[...options,undo].map((b,i)=>`<span data-answer="${b.dataset.answer??''}">${['Left','Down','Right','Up'][i]} / ${b.querySelector('i').dataset.letter} · ${label(b)}</span>`).join('')}
      </div>
      <button type="button">Got it</button>`;
  }
  function show(button,immediate=false){
    close();
    if(mobile.matches||button.disabled||(button!==undo&&dismissed))return;
    if(!immediate){timer=setTimeout(()=>show(button,true),300);return;}
    if(!button.getClientRects().length)return;
    panel=popup(button,'dialog');
    panel.owner=button;
    const {el}=panel;
    el.classList.add('tu-hint');
    el.onmouseenter=el.onfocusin=()=>clearTimeout(timer);
    el.onmouseleave=leave;
    el.onfocusout=e=>{if(!el.contains(e.relatedTarget)&&e.relatedTarget!==button)close();};
    el.onkeydown=e=>{
      if(e.key!=='Tab')return;
      if(e.shiftKey){e.preventDefault();restore(button);}
      else restore(button);
    };
    panel.onclose=()=>{
      panel=null;
      button.removeAttribute('aria-controls');
      button.setAttribute('aria-expanded','false');
    };
    button.setAttribute('aria-expanded','true');
    button.setAttribute('aria-controls',el.id);
    if(button===undo){
      const answer=history.at(-1),card=cards[history.length-1];
      const action='Undo '+label(options.find(b=>Number(b.dataset.answer)===answer));
      el.classList.add('tu-undo-hint');
      el.setAttribute('aria-label',action);
      el.innerHTML=`${card.innerHTML}<button type="button" data-answer="${answer}">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5-5 5 5 5M4 10h10a6 6 0 0 1 0 12"/></svg>
        ${badge(answer)}${action}</button>`;
      el.querySelector('button').onclick=()=>{restore(undo);undo.click();};
    }else{
      el.setAttribute('aria-label','Rating keyboard controls');
      el.innerHTML=keys();
      el.querySelector('button').onclick=()=>{
        dismissed=true;
        preference('dismissed','true');
        restore(button);
      };
    }
    panel.show();
    const anchor=button.getBoundingClientRect();
    const {width,height}=el.getBoundingClientRect();
    const above=anchor.top-height-8;
    panel.position(anchor.left+(anchor.width-width)/2,above>=12?above:anchor.bottom+8,'below');
  }

  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&panel){
      event.preventDefault();
      restore(panel.owner);
      return;
    }
    if(event.defaultPrevented||event.isComposing||event.repeat||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
    if(event.target.closest('input,textarea,select,[contenteditable],dialog'))return;
    // Unlike the full app this is an inline deck. Keep page scrolling and
    // other controls' arrow keys intact until the visitor engages with it.
    const engaged=rating.contains(event.target)||panel?.el.contains(event.target)||
      (event.target===document.body&&rating.matches(':hover'))||
      event.target.matches('.hb-tabs a[href="#rate-recent"][aria-current]');
    if(!engaged)return;
    const key=rateKeyboardAction(event.key);
    if(!key)return;
    const button=buttons[key.action];
    if(button.disabled||button.getAttribute('aria-disabled')==='true'||!button.getClientRects().length)return;
    const box=button.getBoundingClientRect();
    if(box.bottom<0||box.top>innerHeight)return;
    event.preventDefault();
    rating.dataset.keys=key.family;
    preference('keys',key.family);
    if(panel?.el.contains(event.target))restore(panel.owner);
    button.click();
  });
  return close;
}
