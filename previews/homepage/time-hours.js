const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const all=names.map((_,i)=>i);
const minutes=1440;
const pct=m=>m/minutes*100+'%';
const clamp=(n,low,high)=>Math.max(low,Math.min(n,high));
const clock=m=>`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')} ${m>=720&&m<1440?'PM':'AM'}`;
const label=range=>clock(range.start)+' – '+clock(range.end);

// Piecewise cubic interpolation keeps peaks inside the observed range.
// The tooltip, shaded line and selected share all use the same curve.
function profile(hours) {
  const values=[...hours,hours[0]];
  const slopes=values.map((v,i)=>{
    const a=v-values[i-1],b=values[i+1]-v;
    return a*b>0?(a+b)/2:0;
  });
  // Limit adjacent slopes together, following the app's monotone spline.
  for(let h=0;h<24;h++){
    const delta=values[h+1]-values[h];
    const magnitude=Math.hypot(slopes[h],slopes[h+1]);
    if(magnitude>3*Math.abs(delta)){
      const scale=3*Math.abs(delta)/magnitude;
      slopes[h]*=scale;
      slopes[h+1]*=scale;
    }
  }
  function at(m) {
    const i=Math.min(23,Math.floor(m/60)),t=m/60-i,u=1-t;
    return (1+2*t)*u*u*values[i]+t*u*u*slopes[i]+(1+2*u)*t*t*values[i+1]-u*t*t*slopes[i+1];
  }
  const total=[0];
  for(let i=1;i<=minutes;i++) total.push(total[i-1]+(at(i-1)+at(i))/2);
  const share=(a,b)=>Math.round(100*(total[b]-total[a])/(total[minutes]||1));
  return {at,share};
}

// Each day owns its intervals. Merging an overlap on Thursday must never
// extend Friday's watch-free time.
let saved=[];
export function updateBands(current,original,next) {
  const remaining=current.filter(b=>b!==original);
  if(!next)return remaining;
  const grouped=new Map();
  for(const day of all) {
    const parts=[];
    for(const band of [...remaining,next].filter(b=>b.days.includes(day)).sort((a,b)=>a.start-b.start)){
      const tail=parts.at(-1);
      if(tail&&band.start<tail.end)tail.end=Math.max(tail.end,band.end);
      else parts.push({start:band.start,end:band.end});
    }
    for(const part of parts) {
      const key=part.start+'-'+part.end;
      if(!grouped.has(key))grouped.set(key,{...part,days:[]});
      grouped.get(key).days.push(day);
    }
  }
  return [...grouped.values()];
}

let nextCurve=0;
export function hourlyEditor(board,filters,small,pane,series) {
  const chart=board.querySelector('.tt-chart');
  const plot=document.createElement('div');
  plot.className='th-plot';
  plot.tabIndex=0;
  plot.setAttribute('role','group');
  plot.setAttribute('aria-label','Time of day. Drag to select a watch-free time or use the arrow keys and Enter.');
  plot.innerHTML=`<svg viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"></svg>
    <i class="th-now" aria-hidden="true"></i><div class="th-bands"></div><div class="th-key"></div><div class="th-cursor" aria-hidden="true" hidden></div><div class="th-tip" hidden></div>`;
  chart.querySelector('.tv-plot').append(plot);
  const svg=plot.querySelector('svg');
  const id='watch-curve-'+nextCurve++;
  const tip=plot.querySelector('.th-tip'),point=plot.querySelector('.th-cursor');
  const stopInspecting=()=>{tip.hidden=point.hidden=true;};
  const bands=plot.querySelector('.th-bands');
  const tray=document.createElement('div');
  tray.className='th-tray';
  tray.setAttribute('role','region');
  tray.setAttribute('aria-label','Watch-free time editor');
  tray.hidden=true;
  chart.after(tray);
  let draft,original,drag,curve,confirming=false,cursor=720;
  let friends=[];
  const selected=()=>filters.size?[...filters]:all;
  const visible=()=>saved.filter(b=>b!==original&&b.days.some(d=>selected().includes(d)));
  const minute=e=>{
    const r=plot.getBoundingClientRect();
    return clamp(Math.round((e.clientX-r.left)/r.width*minutes),0,minutes);
  };
  const snap=m=>Math.round(m/15)*15;
  function inspect(m){
    tip.hidden=point.hidden=false;
    const value=curve.at(m),width=Math.min(plot.clientWidth,friends.length?208:160);
    const nearNow=Math.abs(m-867)*plot.clientWidth/minutes<8;
    point.style.left=pct(m);
    point.style.height=value+'%';
    tip.style.width=width+'px';
    tip.style.left=`clamp(${width/2}px,${pct(m)},100% - ${width/2}px)`;
    tip.textContent=friends.length?clock(m):clock(m)+' - '+Math.round(value)+'%';
    if(friends.length){
      for(const f of [{label:'You',color:'#111',curve},...friends]){
        const row=document.createElement('div'),stat=document.createElement('span');
        row.style.setProperty('--dot',f.color);
        stat.textContent=Math.round(f.curve.at(m))+'%';
        row.append(f.label,stat);
        tip.append(row);
      }
    }
    if(nearNow)tip.insertAdjacentHTML('beforeend','<br><strong>Current time</strong>');
    tip.style.top=Math.max(8,(1-value/100)*plot.clientHeight-tip.offsetHeight-16)+'px';
  }
  function draw(){
    stopInspecting();
    const active=visible();
    const partial=band=>!selected().every(d=>band.days.includes(d));
    const segments=[...active,...(draft?[draft]:[])];
    const edges=[...new Set([0,minutes,...segments.flatMap(b=>[b.start,b.end])])].sort((a,b)=>a-b);
    const gradient=(key,tint,top,bottom)=>`<linearGradient id="${id}-${key}" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="${tint}" stop-opacity="${top}"/><stop offset="100%" stop-color="${tint}" stop-opacity="${bottom}"/></linearGradient>`;
    let paths=`<defs>${gradient('open','#000',.12,.06)}${gradient('blocked','#64748b',.18,.06)}${gradient('partial','#91d8c8',.24,.08)}</defs>`;
    for(let i=1;i<edges.length;i++) {
      const a=edges[i-1],b=edges[i];
      const band=segments.findLast(s=>s.start<=a&&s.end>=b);
      const tone=!band?'open':partial(band)&&band!==draft?'partial':'blocked';
      const hue=tone==='partial'?'#91d8c8':'#000';
      const opacity=tone==='open'?1:tone==='partial'?.58:.18;
      let path=`M ${a},${100-curve.at(a)}`;
      for(let x=a+5;x<=b;x+=5)path+=` L ${x},${(100-curve.at(x)).toFixed(2)}`;
      paths+=`<path d="${path} L ${b},100 L ${a},100 Z" fill="url(#${id}-${tone})"/>
        <path d="${path}" data-band="${band?active.indexOf(band):''}" vector-effect="non-scaling-stroke" stroke="${hue}" stroke-width="3" opacity="${opacity}" fill="none" ${band?'stroke-dasharray="8 6"':'stroke-linecap="round"'}/>`;
    }
    for(const line of friends){
      const path=Array.from({length:289},(_,i)=>i*5+','+(100-line.curve.at(i*5)).toFixed(2)).join(' ');
      paths+=`<polyline points="${path}" stroke="${line.color}" fill="none" stroke-width="2.6" vector-effect="non-scaling-stroke" stroke-dasharray="${line.dash||'none'}"/>`;
    }
    svg.innerHTML=paths;
    const now=plot.querySelector('.th-now');
    now.style.left=pct(867);
    now.style.bottom=curve.at(867)+'%';
    plot.querySelector('.th-key').textContent=[
      active.some(b=>!partial(b))?'All selected days':'',
      active.some(partial)?'Some selected days':''
    ].filter(Boolean).join(' · ');
    bands.innerHTML=active.map((b,i)=>`<button type="button" class="th-band" data-index="${i}" style="left:${pct(b.start)};width:${pct(b.end-b.start)}" aria-label="Watch-free time ${label(b)} on ${b.days.map(d=>names[d]).join(', ')}"></button>`).join('');
    for(const b of bands.children){
      const line=svg.querySelector(`[data-band="${b.dataset.index}"]`);
      if(!line)continue;
      b.onpointerenter=()=>line.classList.add('th-inspect');
      b.onpointerleave=()=>line.classList.remove('th-inspect');
    }
    if(draft) {
      bands.insertAdjacentHTML('beforeend',`<div class="th-draft" style="left:${pct(draft.start)};width:${pct(draft.end-draft.start)}"></div>`+
        ['start','end'].map(edge=>`<button type="button" class="th-handle" role="slider" aria-label="Adjust ${edge} time" aria-valuetext="${clock(draft[edge])}" aria-valuenow="${draft[edge]}" aria-valuemin="${edge==='start'?0:draft.start+15}" aria-valuemax="${edge==='end'?minutes:draft.end-15}" data-edge="${edge}" style="left:${pct(draft[edge])};bottom:${curve.at(draft[edge])}%"></button>`).join(''));
      tray.querySelector('time').textContent=label(draft);
      tray.querySelector('output').textContent=curve.share(draft.start,draft.end)+'% of your activity';
    }
  }
  function editor(){
    tray.hidden=!draft;
    board.classList.toggle('th-open',Boolean(draft));
    if(!draft){tray.replaceChildren();draw();return;}
    tray.innerHTML=`<div class="th-title"><b><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m5.75 5.75 12.5 12.5"/></svg>${original?'Watch-free time':'New watch-free time'}</b><time></time><output></output>
      <button type="button" data-cancel aria-label="Close watch-free time editor without saving">×</button></div>
      <div class="th-days">${names.map((name,i)=>`<button type="button" aria-pressed="${draft.days.includes(i)}" data-weekday="${i}" aria-label="${name}">${name.slice(0,3)}</button>`).join('')}</div>
      <div class="th-actions">${confirming?
        '<span>Remove this watch-free time?</span><button type="button" data-delete>Remove</button><button type="button" data-keep>Cancel</button>':
        (original?'<button type="button" data-remove aria-label="Remove watch-free time">Remove</button>':'')+
        `<button type="button" data-save aria-label="${original?'Save changes':'Add watch-free time'}">${original?'Save changes':'Add watch-free time'}</button>`}</div>`;
    const save=tray.querySelector('[data-save]');
    if(save)save.disabled=!draft.days.length;
    draw();
  }
  function select(band){
    original=band;
    draft=band?{...band,days:[...band.days]}:null;
    confirming=false;
    stopInspecting();
    editor();
  }
  function begin(start,end) {
    original=null;
    draft={start,end,days:[...selected()]};
    confirming=false;
    tip.hidden=true;
    editor();
  }
  function hour(m) {
    const start=Math.floor(Math.min(1439,m)/60)*60;
    begin(start,start+60);
  }
  pane.querySelector('[data-new-band]')?.addEventListener('click',()=>hour(cursor));
  tray.addEventListener('click',event=>{
    const el=event.target.closest('button');
    if(!el||!draft)return;
    if(el.hasAttribute('data-weekday')){
      const d=Number(el.dataset.weekday);
      if(draft.days.includes(d))draft.days=draft.days.filter(day=>day!==d);
      else draft.days.push(d);
      el.setAttribute('aria-pressed',draft.days.includes(d));
      const save=tray.querySelector('[data-save]');
      if(save)save.disabled=!draft.days.length;
      draw();
    }else if(el.matches('[data-remove],[data-keep]')){
      confirming=!confirming;
      editor();
      tray.querySelector('.th-actions button').focus({preventScroll:true});
    }else{
      if(el.matches('[data-delete]'))saved=updateBands(saved,original,null);
      if(el.matches('[data-save]'))saved=updateBands(saved,original,draft);
      select(null);
      plot.focus({preventScroll:true});
    }
  });
  function adjust(edge,m) {
    if(edge==='start')draft.start=clamp(m,0,draft.end-15);
    else draft.end=clamp(m,draft.start+15,minutes);
    draw();
  }
  plot.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    const pos=minute(e);
    const hit=e.target.closest('[data-index]');
    const band=hit?visible()[Number(hit.dataset.index)]:null;
    drag={x:e.clientX,at:snap(pos),band,edge:e.target.dataset.edge,
      move:e.target.classList.contains('th-draft'),previous:draft&&{...draft},source:original};
    plot.setPointerCapture(e.pointerId);
    tip.hidden=true;
  };
  plot.onpointermove=e=>{
    const m=minute(e);
    if(!drag){
      if(e.pointerType==='mouse')inspect(m);
      return;
    }
    if(!drag.moved&&Math.abs(e.clientX-drag.x)<4)return;
    const pos=snap(m);
    if(drag.edge)adjust(drag.edge,pos);
    else if(drag.move||drag.band){
      if(!drag.moved&&drag.band)select(drag.band);
      const b=drag.band||drag.previous;
      const delta=clamp(pos-drag.at,-b.start,minutes-b.end);
      draft.start=b.start+delta;
      draft.end=b.end+delta;
      draw();
    }else if(pos!==drag.at){
      const start=Math.min(drag.at,pos),end=Math.max(drag.at,pos);
      if(!drag.moved)begin(start,end);
      else{draft.start=start;draft.end=end;draw();}
    }else return;
    drag.moved=true;
  };
  plot.onpointerup=e=>{
    if(!drag)return;
    cursor=minute(e);
    if(!drag.moved) {
      if(drag.band)select(drag.band);
      else if(!drag.edge&&!drag.move)hour(cursor);
    }
    drag=null;
  };
  plot.onpointercancel=()=>{
    if(drag){draft=drag.previous;original=drag.source;drag=null;editor();}
  };
  plot.onpointerleave=plot.onblur=stopInspecting;
  plot.onkeydown=e=>{
    if(e.key==='Escape'){select(null);plot.focus({preventScroll:true});return;}
    if(e.target.hasAttribute('data-index'))return;
    const edge=e.target.dataset.edge;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      const delta=['ArrowLeft','ArrowDown'].includes(e.key)?-15:15;
      if(edge) {
        adjust(edge,draft[edge]+delta);
        bands.querySelector('[data-edge="'+edge+'"]').focus({preventScroll:true});
      } else {cursor=clamp(cursor+delta,0,1439);inspect(cursor);}
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(!edge)hour(cursor);
    }
  };
  bands.onclick=e=>{
    if(e.detail===0&&e.target.hasAttribute('data-index'))select(visible()[Number(e.target.dataset.index)]);
  };
  return {
    update(){
      const {self,others}=series(filters);
      curve=profile(self);
      friends=others.map(line=>({...line,curve:profile(line.values)}));
      draw();
    },
    destroy(){tray.remove();plot.remove();board.classList.remove('th-open');}
  };
}
