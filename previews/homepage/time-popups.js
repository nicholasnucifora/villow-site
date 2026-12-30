import {dailyLimitTooltipPosition} from './time-app-charts.js';

let nextId=0;
const clamp=(value,max)=>Math.max(8,Math.min(value,max-8));

// Body-level popups stay aligned with the painted mark even when a preview
// has its own scroll container, sticky header or animated section.
export function popup(owner,kind='tooltip'){
  const el=document.createElement('div');
  el.className='tv-popup';
  el.id='usage-popup-'+nextId++;
  el.setAttribute('role',kind);
  const events=new AbortController();
  const listen=(node,type,handler,capture=false)=>node.addEventListener(type,handler,{capture,signal:events.signal});
  function close(){
    if(!el.isConnected)return;
    el.remove();
    events.abort();
    if(owner.getAttribute('aria-describedby')===el.id)owner.removeAttribute('aria-describedby');
    api.onclose?.();
  }
  function show(){
    if(el.isConnected)return;
    document.body.append(el);
    if(kind==='tooltip')owner.setAttribute('aria-describedby',el.id);
    listen(window,'scroll',e=>{if(!el.contains(e.target))close();},true);
    listen(window,'resize',close);
    listen(document,'pointerdown',e=>{if(!owner.contains(e.target)&&!el.contains(e.target))close();},true);
    listen(document,'keydown',e=>{
      if(e.key!=='Escape')return;
      close();
      if(kind==='listbox')owner.focus({preventScroll:true});
    });
  }
  function position(x,y,type='above'){
    show();
    const {width,height}=el.getBoundingClientRect();
    const pos=type==='limit'?dailyLimitTooltipPosition(x,width,height,innerWidth):
      {left:clamp(type==='above'?x-width/2:x,innerWidth-width),top:clamp(type==='above'?y-height-12:y,innerHeight-height)};
    Object.assign(el.style,{left:pos.left+'px',top:pos.top+'px'});
  }
  const api={el,close,show,position};
  return api;
}

export function bindRange(button,options,current,change){
  const label=options.find(o=>o.id===current).label;
  button.setAttribute('aria-label',label+'. Change usage range.');
  button.querySelector('span').textContent=label;
  let menu;
  function open(){
    if(menu)return;
    menu=popup(button,'listbox');
    const {el,close}=menu;
    menu.onclose=()=>{
      menu=null;
      button.setAttribute('aria-expanded','false');
      button.removeAttribute('aria-controls');
    };
    const rect=button.getBoundingClientRect();
    const width=Math.min(Math.max(176,rect.width),innerWidth-16);
    el.style.width=width+'px';
    el.style.maxHeight=Math.max(0,innerHeight-rect.bottom-16)+'px';
    el.setAttribute('aria-label','Usage range');
    el.innerHTML=options.map(o=>`<button type="button" role="option" aria-selected="${current===o.id}">${o.label}</button>`).join('');
    const buttons=[...el.children];
    buttons.forEach((option,i)=>{
      option.onclick=()=>{close();change(options[i].id);};
      option.onkeydown=e=>{
        const n=buttons.length;
        const to={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key];
        if(to===undefined)return;
        e.preventDefault();
        buttons[to].focus();
      };
    });
    el.onfocusout=e=>{if(!el.contains(e.relatedTarget)&&!button.contains(e.relatedTarget))close();};
    button.setAttribute('aria-expanded','true');
    button.setAttribute('aria-controls',el.id);
    menu.position(rect.left,rect.bottom+8,'below');
    el.querySelector('[aria-selected=true]').focus({preventScroll:true});
  }
  button.onclick=()=>{if(menu)menu.close();else open();};
  button.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}
  };
  return ()=>menu?.close();
}
