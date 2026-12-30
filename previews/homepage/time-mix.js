import {names,verdictIds,origins,sum,byCategory,periods,shortDate} from './time-diary.js';
import {activityDuration,activityMixPaint,buildUsageChartScale,getBarOverlayStyle} from './time-app-charts.js';
import {popup} from './time-popups.js';

const swatch=id=>{
  const {backgroundColor,backgroundImage,backgroundSize}=activityMixPaint(id,false);
  return `background-color:${backgroundColor};background-image:${backgroundImage||'none'};background-size:${backgroundSize||'auto'}`;
};
function mixValues(column,source,filtered){
  const rows=column.rows.filter(row=>row.value>0);
  return `<dl class="tv-values">${rows.map(({id,label,value})=>`<div ${source===id?'aria-current="true"':source?'data-muted':''}>
    <dt><i style="${swatch(id)}"></i>${label}</dt><dd>${activityDuration(value)}</dd></div>`).join('')}
    <div class="tv-sum"><dt>${filtered?'Selected daily average':'Daily average'}</dt><dd>${activityDuration(column.total)}</dd></div></dl>`;
}

// Match ActivityMixChart's side placement. On a phone the same information
// replaces the colour key on tap, leaving the columns clear.
export function mixPlot(axis,side,ratings,hidden,compact){
  const ids=ratings?verdictIds:origins.map(([id])=>id);
  const stats=periods.map(p=>byCategory(p.events,ratings));
  if(!ratings)for(const values of stats)values[1]+=values[8];
  const categories=ids.map((id,i)=>({id,i,label:ratings?names[i]:origins[i][1],total:sum(stats.map(p=>p[i]))})).filter(c=>c.id!=='@website:video');
  if(!ratings)categories.sort((a,b)=>b.total-a.total);
  let tip,pinned,buttons,columns,inspected;
  function highlight(source){
    for(const segment of side.closest('.tt-pair').querySelectorAll('[data-color]')){
      segment.style.opacity=source&&segment.dataset.color!==source?'.32':'1';
    }
  }
  function legend(){
    side.innerHTML=`<div class="tv-side-head"><strong>Colour key</strong></div>
      <div class="tv-rows tv-key">${categories.map(({label,id})=>`<button type="button" class="tv-channel" data-category="${id}" aria-pressed="${!hidden.has(id)}">
        <i style="${hidden.has(id)?'border:2px dashed '+activityMixPaint(id,false).backgroundColor+';background:none':swatch(id)}"></i>${label}</button>`).join('')}</div>`;
    for(const button of side.querySelectorAll('[data-category]')){
      const id=button.dataset.category;
      button.onpointerenter=button.onfocus=()=>{if(!hidden.has(id))highlight(id);};
      button.onblur=button.onpointerleave=()=>highlight(null);
      button.onclick=()=>{
        if(hidden.has(id))hidden.delete(id);
        else hidden.add(id);
        draw();
        side.querySelector(`[data-category="${id}"]`).focus({preventScroll:true});
      };
    }
    for(const b of buttons)b.setAttribute('aria-pressed','false');
  }
  function openPanel(index){
    const column=columns[index];
    side.innerHTML=`<div class="tv-side-head"><strong tabindex="-1">${column.label}</strong>
      <button type="button">Colour key</button></div>${mixValues(column,null,hidden.size>0)}`;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',index===i));
    side.querySelector('button').onclick=()=>{
      legend();
      buttons[index].focus({preventScroll:true});
    };
    side.querySelector('strong').focus({preventScroll:true});
  }
  function inspect(index,source,lock=false,pointerX){
    const same=pinned&&pinned.index===index&&pinned.source===source;
    tip?.close();
    if(same&&lock)return;
    const column=columns[index],button=buttons[index];
    if(!column.total)return;
    const bar=button.querySelector('.tv-painted'),overlay=bar.querySelector('.tv-ring');
    const bounds=bar.getBoundingClientRect(),rect=button.getBoundingClientRect();
    const left=Math.min(bounds.left,pointerX??bounds.left)-10,right=Math.max(bounds.right,pointerX??bounds.right)+10;
    const space=innerWidth-right-8,width=Math.min(290,Math.max(left-8,space));
    if(width<210){openPanel(index);return;}
    if(lock)pinned={index,source};
    inspected=source;
    tip=popup(button);
    tip.el.innerHTML=`<strong>${column.label}</strong>${mixValues(column,source,hidden.size>0)}`;
    tip.el.style.width=width+'px';
    tip.show();
    tip.position(space>=width?right:left-width,rect.top+(rect.height-tip.el.offsetHeight)/2,'side');
    Object.assign(overlay.style,getBarOverlayStyle(lock,true));
    button.setAttribute('aria-pressed',lock);
    for(const segment of button.querySelectorAll('[data-color]'))segment.style.opacity=source&&segment.dataset.color!==source?'.32':'1';
    tip.onclose=()=>{
      pinned=inspected=null;
      button.setAttribute('aria-pressed','false');
      overlay.removeAttribute('style');
      highlight(null);
    };
  }
  function draw(){
    tip?.close();
    const shown=categories.filter(c=>!hidden.has(c.id));
    columns=periods.map(({label},i)=>{
      const rows=shown.map(({id,i:index,label})=>({id,label,value:stats[i][index]*60/14}));
      return {label,rows,total:sum(rows.map(r=>r.value))};
    });
    const scale=buildUsageChartScale(Math.max(...columns.map(c=>c.total)),60);
    const plot=axis(scale,'Daily average per fortnight');
    plot.innerHTML=columns.map((c,i)=>`<button type="button" class="tv-bar tv-stack" data-period="${i}" aria-label="${c.label}, ${activityDuration(c.total)} per day">
      <div class="tv-painted" style="height:${100*c.total/scale.maxValue}%">
        <div class="tv-fill">${c.rows.filter(r=>r.value>0).map(({id,value})=>`<i data-color="${id}" style="${swatch(id)};flex:${value}"></i>`).join('')}</div>
        <b class="tv-ring"></b></div>
      <span>${compact?shortDate(periods[i].start):c.label.replace(/(\d+) (\w+) – (\d+) \2/,'$1–$3 $2')}</span></button>`).join('');
    if(!shown.length)plot.insertAdjacentHTML('beforeend','<div class="tv-empty">Choose a category in the colour key.</div>');
    buttons=[...plot.querySelectorAll('button')];
    buttons.forEach((b,i)=>{
      let touch=false;
      const source=e=>e.target.closest('[data-color]')?.dataset.color??null;
      b.onpointerdown=e=>{touch=e.pointerType!=='mouse';};
      b.onpointerover=e=>{
        if(!compact&&e.pointerType==='mouse'&&!(pinned?.index===i&&pinned.source===source(e)))inspect(i,source(e),false,e.clientX);
      };
      b.onpointerleave=()=>{if(!pinned)tip?.close();};
      b.onfocus=()=>{if(!compact&&!touch&&b.matches(':focus-visible'))inspect(i,null);};
      b.onblur=()=>tip?.close();
      b.onclick=e=>{
        if(compact||touch){if(b.getAttribute('aria-pressed')==='true')legend();else openPanel(i);}
        else inspect(i,source(e),true,e.detail?e.clientX:undefined);
      };
      b.onkeydown=e=>{
        touch=false;
        const horizontal={ArrowLeft:-1,ArrowRight:1}[e.key];
        if(horizontal){e.preventDefault();buttons[i+horizontal]?.focus();return;}
        if(!compact&&['ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault();
          const choices=[null,...columns[i].rows.filter(r=>r.value>0).map(r=>r.id)];
          inspect(i,choices[(choices.indexOf(inspected??null)+(e.key==='ArrowUp'?-1:1)+choices.length)%choices.length]);
        }
      };
    });
    legend();
  }
  draw();
  return ()=>tip?.close();
}
