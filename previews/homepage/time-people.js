import {members,privateMember,periods,sum} from './time-diary.js';
import {fortnightDuration,buildUsageChartScale,formatUsageChartAxisDuration,averageSharedValues} from './time-app-charts.js';

export const svg=(path,w=20)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
let nextId=0;
function eye(visible){
  const id='tv-eye-'+nextId++;
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    ${visible?'':`<defs><mask id="${id}"><rect width="24" height="24" fill="white" stroke="none"/><path d="M3 3l18 18" stroke="black" stroke-width="6.4"/></mask></defs>`}
    <g ${visible?'':`mask="url(#${id})"`}><path d="M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12Z"/><circle cx="12" cy="12" r="3.3" fill="currentColor" stroke="none"/></g>
    ${visible?'':'<path d="M3 3l18 18"/>'}</svg>`;
}
const avatar=person=>`<i class="tv-avatar" style="--person:${person.color||'#69797b'}">${person.label[0].toUpperCase()}</i>`;
const unshared=`<div class="tv-private"><strong>Not sharing this chart</strong><div>${avatar(privateMember)}${privateMember.label}</div></div>`;
const action=(label,visible)=>`aria-pressed="${visible}" aria-label="${visible?'Hide':'Show'} ${label} on the graph"`;
const avg=rows=>averageSharedValues(rows,rows[0].length).values;
export function newComparison(){
  return {all:false,selected:true,include:true,shown:new Set()};
}
export function friendLines(settings,values){
  const rows=[...settings.shown].map(i=>({...members[i],values:values[i]}));
  const result=[...rows];
  if(settings.all)result.push({label:'Group average',values:avg(values),color:'#334155',dash:'7 5'});
  if(rows.length&&settings.selected)result.push({label:'Selected average',color:'#187361',dash:'2 4',
    values:avg([...(settings.include?[values[0]]:[]),...rows.map(r=>r.values)])});
  return result;
}
export function peoplePicker(container,settings,update){
  const draw=()=>{
    const hasFriends=!!settings.shown.size;
    const option=(id,label,visible,icon,disabled=false)=>`<button type="button" data-person="${id}" ${action(label,visible)} ${disabled?'disabled':''}>${icon}<span>${label}</span>${eye(visible)}</button>`;
    container.innerHTML=`<strong>People on the graph</strong>
      ${option('all','Group average',settings.all,'<i class="tv-average-line"></i>')}
      ${option('selected','Selected average',settings.selected&&hasFriends,'<i class="tv-average-line tv-dotted"></i>',!hasFriends)}
      ${hasFriends?`<label><input type="checkbox" ${settings.include?'checked':''}> Include me in selected average</label>`:''}
      ${members.slice(1).map((p,i)=>option(i+1,p.label,settings.shown.has(i+1),avatar(p))).join('')}
      ${unshared}`;
    for(const button of container.querySelectorAll('button'))button.onclick=()=>{
      const id=button.dataset.person;
      if(id==='all'||id==='selected')settings[id]=!settings[id];
      else if(settings.shown.has(+id))settings.shown.delete(+id);
      else settings.shown.add(+id);
      draw();update();
      container.querySelector(`[data-person="${id}"]`).focus({preventScroll:true});
    };
    const check=container.querySelector('input');
    if(check)check.onchange=()=>{settings.include=check.checked;update();};
  };
  draw();
}

export function groupState(){
  return {daily:false,period:periods.length-1,group:new Set(members.map(m=>m.id)),members:new Set(['you']),all:true,selected:true,marks:{}};
}
export function groupChart(board,mode,state,axis){
  const side=board.querySelector('.tt-side'),compare=mode==='members',shown=state[mode];
  const visible=members.filter(p=>shown.has(p.id));
  const hidden=members.filter(p=>!shown.has(p.id)).sort((a,b)=>a.label.localeCompare(b.label));
  const group={id:'all',label:'Group average',values:avg(members.map(p=>p.values)),color:'#334155',dash:'8 5'};
  const selected={id:'selected',label:'Selected average',values:visible.length?avg(visible.map(p=>p.values)):[],color:'#2b716d',dash:'2 5'};
  const lines=compare?[...(state.all?[group]:[]),...visible,...(visible.length&&state.selected?[selected]:[])]:visible;
  const unit=m=>fortnightDuration(m*60,state.daily);
  const total=periods.map((_,i)=>sum(visible.map(p=>p.values[i])));
  const ceiling=Math.max(1,...(compare?lines.flatMap(p=>p.values):total));
  const divisor=state.daily?14:1;
  const scale=buildUsageChartScale(ceiling*60/divisor,3600);
  const plot=axis(scale,compare?'Time per member':hidden.length?'Selected total':'Group total',state.daily?' per day':' per fortnight');
  let start;
  side.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null;};
  side.ontouchmove=e=>{
    if(!start)return;
    const touch=e.touches[0],dy=Math.abs(touch.clientY-start.clientY);
    if(e.touches.length!==1||(dy>10&&dy>=Math.abs(touch.clientX-start.clientX)))start=null;
  };
  side.ontouchcancel=()=>{start=null;};
  side.ontouchend=e=>{
    const from=start,touch=e.changedTouches[0];
    start=null;
    if(!from||e.touches.length||touch.identifier!==from.identifier)return;
    const dx=touch.clientX-from.clientX;
    if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(touch.clientY-from.clientY)*1.5)return;
    if(e.cancelable)e.preventDefault();
    inspect(Math.min(periods.length-1,Math.max(0,state.period+(dx<0?1:-1))));
  };
  const x=i=>i*600/(periods.length-1),y=m=>300-300*m*60/divisor/scale.maxValue;
  const path=values=>values.map((m,i)=>x(i)+','+y(m));
  let base=periods.map(()=>0);
  const positions=new Map();
  const layers=lines.map(p=>{
    let trace;
    if(compare)trace=`<polyline points="${path(p.values).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="${p.dash||'none'}" vector-effect="non-scaling-stroke"/>${p.values.map((m,i)=>`<circle cx="${x(i)}" cy="${y(m)}" r="4" fill="currentColor"/>`).join('')}`;
    else{
      const top=base.map((m,i)=>m+p.values[i]);
      trace=`<polygon points="${path(top).concat(path(base).reverse()).join(' ')}" fill="currentColor"/>`;
      base=top;
    }
    positions.set(p.id,compare?p.values:base);
    return `<g data-layer="${p.id}" style="color:${p.color}">${trace}</g>`;
  }).join('');
  const periodLabel=i=>periods[i].label+'. '+lines.map(p=>p.label+' '+unit(p.values[i])).join(', ');
  plot.innerHTML=`<svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true" class="tv-graph ${compare?'':'tv-area'}">${layers}</svg>
    ${periods.map(({end,label},i)=>`<button type="button" class="tv-point" data-point="${i}" style="left:${x(i)/6}%" aria-label="${periodLabel(i)}">${label.split(' – ')[1]}</button>`).join('')}
    ${lines.length?'':'<span class="tv-empty">Use the eyes in People to show someone on the graph.</span>'}
    <span class="tv-guide" hidden></span><span class="tv-marker" hidden></span><span role="tooltip" class="tv-detail" hidden></span>`;
  const tip=plot.querySelector('.tv-detail'),guide=plot.querySelector('.tv-guide'),marker=plot.querySelector('.tv-marker');
  const value=values=>{
    const m=values[state.period],delta=m-values[state.period-1];
    return `<span class="tv-value">${unit(m)}${state.period?`<small>${delta?(delta>0?'↑ ':'↓ ')+unit(Math.abs(delta)):'No change'}</small>`:''}</span>`;
  };
  function highlight(id){
    for(const el of board.querySelectorAll('[data-layer],[data-row-person]')){
      const key=el.dataset.layer||el.dataset.rowPerson;
      el.classList.toggle('tv-lit',key===id);
      el.classList.toggle('tv-pinned',key===state.marks[mode]);
      if(el.dataset.rowPerson)el.querySelector('button.tv-name')?.setAttribute('aria-pressed',key===state.marks[mode]);
    }
  }
  const redraw=()=>groupChart(board,mode,state,axis);
  function roster(){
    const index=state.period;
    const averageToggle=(p,enabled,disabled=false)=>`<button type="button" class="tv-mean" data-mean="${p.id}" ${action(p.label,enabled)} ${disabled?'disabled':''}>
      <span>${p.label}</span>${enabled?value(p.values):''}${eye(enabled)}</button>`;
    const people=[...visible].sort((a,b)=>b.values[index]-a.values[index]).concat(hidden);
    const scroll=side.querySelector('.tv-rows')?.scrollTop||0;
    side.innerHTML=`<div class="tv-side-head"><strong>People</strong>${!compare&&hidden.length?'<button type="button" data-everyone>Show everyone</button>':''}</div>
      <div class="tv-period"><button type="button" aria-label="Previous fortnight" ${index===0?'disabled':''}>‹</button>
      <b>${periods[index].label}</b>${compare?averageToggle(group,state.all):visible.length?value(total):''}
      <button type="button" aria-label="Next fortnight" ${index===periods.length-1?'disabled':''}>›</button></div>
      <div class="tv-rows">${compare?averageToggle(selected,state.selected&&!!visible.length,!visible.length):''}
      ${people.map(p=>{
        const on=shown.has(p.id),label=on?'button':'div';
        return `<div class="tv-person" data-row-person="${p.id}" data-hidden="${!on}">
          <${label} ${on?`type="button" aria-pressed="${p.id===state.marks[mode]}" aria-label="${p.label}"`:''} class="tv-name"><i style="background:${on?p.color:'transparent'}"></i>
            ${avatar(p)}<span>${p.label}</span>${on?value(p.values):''}</${label}>
          <button type="button" data-eye="${p.id}" ${action(p.label,on)}>${eye(on)}</button></div>`;
      }).join('')}${unshared}</div>`;
    side.querySelector('.tv-rows').scrollTop=scroll;
    for(const b of side.querySelectorAll('[data-mean],[data-eye],[data-everyone]'))b.onclick=()=>{
      const id=b.dataset.eye;
      if(b.dataset.mean)state[b.dataset.mean]=!state[b.dataset.mean];
      else if(!id)members.forEach(p=>shown.add(p.id));
      else if(shown.has(id)){shown.delete(id);if(state.marks[mode]===id)state.marks[mode]=null;}
      else shown.add(id);
      const keyboard=b.matches(':focus-visible');
      redraw();
      if(keyboard)side.querySelector(id?`[data-eye="${id}"]`:b.dataset.mean?`[data-mean="${b.dataset.mean}"]`:'[data-eye]')?.focus({preventScroll:true});
    };
    for(const row of side.querySelectorAll('.tv-person[data-hidden="false"]')){
      const id=row.dataset.rowPerson,b=row.querySelector('.tv-name');
      row.onpointerenter=()=>highlight(id);
      row.onpointerleave=()=>highlight(null);
      b.title='Highlight '+b.getAttribute('aria-label')+' on the graph';
      b.onfocus=()=>{if(b.matches(':focus-visible'))highlight(id);};
      b.onblur=()=>highlight(null);
      b.onclick=()=>{
        state.marks[mode]=state.marks[mode]===id?null:id;
        restore();
      };
    }
    const prev=side.querySelector('[aria-label="Previous fortnight"]'),next=side.querySelector('[aria-label="Next fortnight"]');
    prev.onclick=()=>inspect(index-1);
    next.onclick=()=>inspect(index+1);
    for(const b of plot.querySelectorAll('[data-point]'))b.setAttribute('aria-pressed',+b.dataset.point===index);
    highlight(null);
  }
  function inspect(i,line){
    if(i!==state.period){state.period=i;roster();}
    if(!lines.length)return;
    const value=line?positions.get(line.id)[i]:compare?Math.max(...lines.map(p=>p.values[i])):total[i];
    guide.hidden=tip.hidden=marker.hidden=false;
    guide.style.left=marker.style.left=x(i)/6+'%';
    marker.style.top=tip.style.top=y(value)/3+'%';
    marker.style.background=line?.color||'#102e3a';
    tip.innerHTML=`${line?line.label+' · '+unit(line.values[i])+'<br>':''}${periods[i].label}`;
    const half=tip.offsetWidth/2;
    tip.style.left=`clamp(${half}px,${guide.style.left},100% - ${half}px)`;
    highlight(line?.id);
  }
  function restore(){
    const selectedLine=lines.find(p=>p.id===state.marks[mode]);
    if(selectedLine)inspect(state.period,selectedLine);
    else{
      tip.hidden=guide.hidden=marker.hidden=true;
      highlight(null);
    }
  }
  plot.onpointermove=e=>{
    const rect=plot.getBoundingClientRect();
    const i=Math.max(0,Math.min(periods.length-1,Math.round((e.clientX-rect.left)/rect.width*(periods.length-1))));
    inspect(i,lines.find(p=>p.id===e.target.closest('[data-layer]')?.dataset.layer));
  };
  plot.onpointerleave=restore;
  plot.onpointerdown=e=>{if(e.pointerType!=='mouse')plot.onpointermove(e);};
  for(const b of plot.querySelectorAll('[data-point]')){
    b.onfocus=b.onclick=()=>inspect(+b.dataset.point);
    b.onblur=plot.onpointerleave;
  }
  roster();
  restore();
}
