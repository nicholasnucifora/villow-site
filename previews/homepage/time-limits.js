import {popup} from './time-popups.js';
import {hourlyEditor} from './time-hours.js';

// Changes only live for this document. All boards on H share the same limits.
const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const weekdays=names.map((_,i)=>i);
const custom=new Map([[6,90]]);
let base=60;
const listeners=new Set();
export const limit=d=>custom.get(d)??base;
const duration=m=>[m>=60?Math.floor(m/60)+' hr':'',m%60||!m?m%60+' min':''].filter(Boolean).join(' ');
const icon=path=>`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const down=icon('m7 10 5 5 5-5'), up=icon('m7 14 5-5 5 5');
const reset=icon('M4 4v5h5M4 9a8 8 0 1 1 0 6');
// SettingSourceIcon in Villow uses a tilted link and offset knobs.
const sourceIcon=linked=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  ${linked?'<g transform="rotate(-40 12 12)"><path d="M8 17H7A5 5 0 0 1 7 7h3a5 5 0 0 1 5 5M16 7h1a5 5 0 0 1 0 10h-3a5 5 0 0 1-5-5"/></g>':
  '<path d="M3 7h4m6 0h8M3 17h10m6 0h2M13 7a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM19 17a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z"/>'}
</svg>`;
const nudges=name=>`<button type="button" data-delta="-1" aria-label="Decrease ${name} limit">${down}</button>
  <button type="button" data-delta="1" aria-label="Increase ${name} limit">${up}</button>`;

function row(name,day) {
  const isBase=day===-1;
  return `<div class="tl-row" data-row="${day}">
    <div class="tl-heading">
      <button type="button" class="tl-select" aria-pressed="false">${name}</button>
      <button type="button" class="tl-source" hidden></button>
    </div>
    ${isBase?'<button type="button" class="tl-value"></button>':'<span class="tl-value"></span>'}
    ${isBase?'':`<div class="tl-changes"><button type="button" data-reset aria-label="Reset ${name} to the default limit" title="Reset to default limit">${reset}</button>${nudges(name)}</div>`}
    <div class="tl-track"><i></i></div>
  </div>`;
}

export function practice(board) {
  const side=board.querySelector('.tt-side');
  const filters=new Set();
  let release;
  return ({mode,small,update,series})=>{
    release?.();
    if(!update)return;
    const hours=mode==='hours';
    board.classList.add('tl-editable');
    // Give the limits their own full-width query container. The previous
    // panel (People, Colour key or day details) has a padded content box.
    const frame=document.createElement('div');
    frame.className='tl-frame';
    const pane=document.createElement('div');
    pane.className='tl-limits';
    frame.append(pane);
    pane.innerHTML=`<div class="tl-top"><strong>Daily limits</strong>${hours&&small?'<button type="button" data-new-band>Add watch-free time</button>':''}</div>
      <div class="tl-rows">${row('Default limit',-1)}${names.map(row).join('')}</div>
      <div class="tl-pop" role="group" aria-label="Default limit" hidden>
        <label><input type="text" inputmode="numeric" maxlength="2" aria-label="Default limit hours"> hr</label>
        <label><input type="text" inputmode="numeric" maxlength="2" aria-label="Default limit minutes"> min</label>
        ${nudges('default')}<button type="button" data-close aria-label="Close default limit editor">×</button>
      </div>`;
    side.append(frame);
    const rows=[...pane.querySelectorAll('.tl-row')];
    const pop=pane.querySelector('.tl-pop');
    const [hr,min]=pop.querySelectorAll('input');
    const trigger=rows[0].querySelector('.tl-value');
    const inherited=()=>weekdays.filter(d=>!custom.has(d));
    const daysUsingBase=()=>filters.size>0 && filters.size===inherited().length && inherited().every(d=>filters.has(d));
    let editor,tip;
    function syncSource(r){
      const symbol=r.querySelector('.tl-source');
      const linked=!r.classList.contains('tl-custom');
      const label=linked?'Default':'Custom';
      const global=r===rows[0];
      symbol.hidden=!r.classList.contains('tl-selected')&&!(global&&!pop.hidden);
      if(symbol.hidden&&tip?.owner===symbol)tip.close();
      if(symbol.dataset.settingSource!==(linked?'global':'custom')){
        symbol.dataset.settingSource=linked?'global':'custom';
        symbol.setAttribute('aria-label',label+' limit source. Show explanation.');
        symbol.innerHTML=sourceIcon(linked);
      }
    }
    function bindSource(r){
      const symbol=r.querySelector('.tl-source');
      let blocked=false;
      const hide=()=>{if(tip?.owner===symbol)tip.close();};
      function reveal(){
        if(symbol.hidden||tip?.owner===symbol)return;
        tip?.close();
        tip=popup(symbol);
        tip.owner=symbol;
        tip.onclose=()=>{tip=null;};
        tip.el.classList.add('tl-tip');
        const clipped=r.querySelector('.tl-select');
        const suffix=clipped.scrollWidth>clipped.clientWidth?' for '+clipped.textContent:'';
        tip.el.textContent=r===rows[0]?'Default limit · Applies to every day without its own limit.':
          (symbol.dataset.settingSource==='global'?'Default':'Custom')+' limit'+suffix;
        const box=symbol.getBoundingClientRect();
        tip.position(box.left+box.width/2,box.top);
      }
      // A click can put a new badge directly under a stationary pointer.
      r.addEventListener('click',e=>{
        if(!e.detail||symbol.hidden||symbol.contains(e.target))return;
        const b=symbol.getBoundingClientRect();
        blocked=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;
      });
      symbol.onpointerenter=e=>{if(!blocked&&e.pointerType!=='touch'&&!e.buttons)reveal();};
      symbol.onpointerleave=e=>{blocked=false;if(e.pointerType!=='touch')hide();};
      symbol.onfocus=()=>{if(symbol.matches(':focus-visible'))reveal();};
      symbol.onblur=hide;
      symbol.onclick=e=>{if(e.pointerType==='touch'||!e.detail)tip?.owner===symbol?hide():reveal();};
    }
    function sync() {
      const max=Math.max(base,...custom.values(),1);
      for(const r of rows) {
        const d=Number(r.dataset.row), isBase=d===-1, value=limit(d);
        const linked=!custom.has(d);
        const pressed=isBase?daysUsingBase():filters.has(d);
        r.classList.toggle('tl-selected',pressed);
        r.classList.toggle('tl-custom',!linked);
        r.querySelector('.tl-track i').style.width=(100*value/max)+'%';
        const select=r.querySelector('.tl-select');
        select.setAttribute('aria-pressed',pressed);
        select.setAttribute('aria-label',isBase?'Select days using the default limit':
          `${names[d]}: ${duration(value)}. ${linked?'Default':'Custom'} limit. ${pressed?'Selected':'Not selected'}.`);
        syncSource(r);
        r.querySelector('.tl-value').textContent=duration(value);
        if(!isBase) {
          r.querySelector('[data-reset]').hidden=linked;
          r.querySelector('[data-delta="-1"]').disabled=value<=0;
          r.querySelector('[data-delta="1"]').disabled=value>=720;
        }
      }
      trigger.setAttribute('aria-label','Edit default limit, currently '+duration(base));
      trigger.setAttribute('aria-expanded',!pop.hidden);
      for(const [input,value] of [[hr,Math.floor(base/60)],[min,base%60]]){
        if(document.activeElement!==input)input.value=value;
      }
      update(filters,toggle,rows);
      editor?.update();
    }
    const notify=()=>listeners.forEach(update=>update());
    function close() {
      pop.hidden=true;
      syncSource(rows[0]);
      trigger.setAttribute('aria-expanded','false');
    }
    function toggle(d) {
      close();
      if(d===-1) {
        const all=daysUsingBase();
        filters.clear();
        if(!all)inherited().forEach(day=>filters.add(day));
      }else if(filters.has(d))filters.delete(d);
      else filters.add(d);
      if(filters.size===7)filters.clear();
      sync();
    }
    for(const r of rows) {
      const d=Number(r.dataset.row);
      r.addEventListener('click',e=>{
        if(!e.target.closest('.tl-changes,.tl-source')&&e.target!==trigger)toggle(d);
      });
      bindSource(r);
      r.querySelector('[data-reset]')?.addEventListener('click',()=>{
        custom.delete(d);notify();r.querySelector('.tl-select').focus({preventScroll:true});
      });
    }
    trigger.onclick=()=>{
      if(!pop.hidden){close();return;}
      pop.hidden=false;
      syncSource(rows[0]);
      trigger.setAttribute('aria-expanded','true');
      hr.focus({preventScroll:true});hr.select();
    };
    pop.querySelector('[data-close]').onclick=()=>{close();trigger.focus({preventScroll:true});};
    pop.onkeydown=e=>{if(['Escape','Enter'].includes(e.key))pop.querySelector('[data-close]').click();};
    for(const field of [hr,min]){
      field.onfocus=()=>field.select();
      field.oninput=()=>{
        field.value=field.value.replace(/\D/g,'');
        if(!field.value)return;
        base=Math.max(1,Math.min(720,Number(hr.value)*60+Math.min(59,Number(min.value))));
        notify();
      };
      field.onblur=()=>{field.value=field===hr?Math.floor(base/60):base%60;};
    }
    function outside(e){if(!pop.hidden&&!pop.contains(e.target)&&e.target!==trigger&&!e.target.closest('.tl-source'))close();}
    document.addEventListener('pointerdown',outside);
    let timer;
    function stop() {clearTimeout(timer);}
    for(const control of pane.querySelectorAll('[data-delta]')){
      const d=Number(control.closest('.tl-row')?.dataset.row??-1);
      const adjust=()=>{
        const value=Math.min(720,Math.max(d===-1?1:0,limit(d)+Number(control.dataset.delta)));
        if(d===-1)base=value;
        else custom.set(d,value);
        notify();
      };
      control.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        stop();
        control.setPointerCapture(e.pointerId);
        adjust();
        const start=performance.now();
        function repeat(){
          if(control.disabled)return;
          adjust();
          timer=setTimeout(repeat,performance.now()-start>1600?45:110);
        }
        timer=setTimeout(repeat,420);
      };
      control.onpointerup=control.onpointercancel=control.onlostpointercapture=stop;
      control.onclick=e=>{if(!e.detail)adjust();};
    }
    if(hours)editor=hourlyEditor(board,filters,small,pane,series);
    listeners.add(sync);
    sync();
    release=()=>{
      tip?.close();
      listeners.delete(sync);
      stop();
      document.removeEventListener('pointerdown',outside);
      editor?.destroy();
      board.classList.remove('tl-editable');
      frame.remove();
      release=null;
    };
    return sync;
  };
}
