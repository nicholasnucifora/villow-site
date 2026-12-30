import {dayData,dayCard,recentDays,today,dayLabel,duration,ratingStrip,origins,names,mean,sum} from './time-diary.js';
import {sourceMarks,USAGE_SOURCE_DETAILS} from './time-app-charts.js';
import {activityPreview} from './time-visit-preview.js';

// Reuse the same diary, artwork and sort for initial markup and range changes.
export function historyRows(days,labels,col=0,ascending=false,pictures=null){
  const channels=Boolean(pictures);
  const events=days.flatMap(d=>d.events);
  const sets=new Map();
  for(const e of events){
    if(channels&&e.source>=6)continue;
    const name=channels?e.channel:origins[e.source===8?1:e.source][1];
    if(!sets.has(name))sets.set(name,[]);
    sets.get(name).push(e);
  }
  const stats=[...sets].map(([name,rows])=>{
    const watched=rows.filter(e=>e.source<6),rated=watched.filter(e=>e.rating<2);
    const skips=sum(watched.map(e=>e.skips));
    const first=rows[0].source;
    const source=channels?null:origins[first===8?1:first][2];
    const details=[];
    // Only Villow playback has individual videos and ratings.
    const mixed=watched.length>0&&watched.length<rows.length;
    if(USAGE_SOURCE_DETAILS[source]&&(source!=='extension'||mixed))details.push(USAGE_SOURCE_DETAILS[source]);
    const icon=channels?`<img alt="" src="${pictures.get(name)}">`:sourceMarks[source];
    return {name,icon,details,samples:[watched.length,watched.length,rated.length,watched.length+skips],values:[sum(rows.map(e=>e.minutes)),watched.length?Math.round(mean(watched.map(e=>e.watched))):null,
      rated.length?Math.round(100*rated.filter(e=>!e.rating).length/rated.length):null,
      watched.length?Math.round(100*skips/(watched.length+skips)):null]};
  }).sort((a,b)=>{
    const left=a.values[col],right=b.values[col];
    if(left===null||right===null)return Number(left===null)-Number(right===null);
    return (ascending?1:-1)*(left-right)||b.samples[col]-a.samples[col]||b.values[0]-a.values[0];
  });
  return stats.map(({name,icon,details,values})=>`<tr>
    <th scope="row"><span aria-hidden="true">${icon}</span><div>${name}${details.map(line=>`<small>${line}</small>`).join('')}</div></th>
    ${values.map((v,i)=>`<td data-value="${v??-1}" data-label="${labels[i]}">${v===null?'—':i?v+'%':duration(v)}</td>`).join('')}</tr>`).join('');
}

function summary(table,days,channels,pictures){
  const labels=[...table.querySelectorAll('[data-column]')].map(b=>b.textContent);
  const sorted=table.querySelector('[aria-sort]');
  table.tBodies[0].innerHTML=historyRows(days,labels,sorted.cellIndex-1,sorted.getAttribute('aria-sort')==='ascending',channels?pictures:null);
  if(!channels)table.classList.add('tu-all');
  const expand=table.parentElement.querySelector('[data-all-channels]');
  if(expand&&!table.classList.contains('tu-all'))expand.textContent='Show all '+table.tBodies[0].rows.length+' channels';
}

function timeline(day){
  const clock=m=>Math.floor(m/60).toString().padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const rows=new Map();
  for(const event of day.events){
    const end=event.time+event.minutes;
    for(let t=event.time;t<end;){
      const hour=Math.floor(t/60)*60,to=Math.min(hour+60,end);
      if(!rows.has(hour))rows.set(hour,[]);
      const label=`${clock(event.time)} – ${clock(end)} · ${event.channel} · ${duration(event.minutes)}${event.source<6?' · '+names[event.rating]:''}`;
      rows.get(hour).push(`<button type="button" data-visit="${day.date}/${event.time}" data-minutes="${event.minutes}" data-channel="${event.channel}" aria-label="${label}" data-grade="${event.source<6?event.rating:4}"
        style="left:${(t-hour)*100/60}%;width:${(to-t)*100/60}%"></button>`);
      t=to;
    }
  }
  let last;
  return `<div class="vh-summary"><strong>${dayLabel(day.date)}</strong><b>${duration(day.total)}</b>
    <span>${day.events.filter(e=>e.source<6).length} videos</span><span>Limit ${duration(day.pastLimit)}</span></div>
    ${ratingStrip(day)}
    <div class="vh-key">${[...names,'Browsing & YouTube'].map((label,i)=>`<span><i data-grade="${i}"></i>${label}</span>`).join('')}</div>
    ${[...rows].map(([hour,events])=>{
      const gap=last!==undefined&&hour>last+60?`<div class="vh-gap">${duration(hour-last-60)} away</div>`:'';
      last=hour;
      return `${gap}<div class="vh-hour"><b>${clock(hour)}</b><div>${events.join('')}</div></div>`;
    }).join('')||'<div class="vh-empty">No viewing on this day.</div>'}`;
}
const motion=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.hasAttribute('data-setup-preview-motion');

export function wireHistory({visit,pictures}){
  const root=document.getElementById('viewing-history');
  const view=root.querySelector('.tt-history-view');
  const strip=root.querySelector('.vh-days');
  strip.insertAdjacentHTML('beforeend',recentDays(30).slice(0,16).reverse().map(dayCard).join(''));
  const cards=[...strip.children];
  const tabs=[...root.querySelectorAll('[data-view-tab]')];
  const panels=root.querySelectorAll('[data-view-panel]');
  const [newer,earlier]=root.querySelectorAll('.vh-arrow');
  const range=root.querySelector('[data-history-range]');
  const tablesOnly=panels[2].contains(range);
  const hint=root.querySelector('.vh-top > p');
  let current=today,frame;

  function arrows(){
    newer.hidden=strip.scrollLeft<1;
    earlier.hidden=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-1;
  }
  function centre(animate){
    const card=cards.find(item=>Number(item.dataset.date)===current);
    // On desktop leave enough space to go directly three days further back.
    const anchor=strip.clientWidth>=900 ? .28 : .5;
    slide(card.offsetLeft+(card.offsetWidth-strip.clientWidth)*anchor,animate);
  }
  function slide(left,animate){
    cancelAnimationFrame(frame);
    const from=strip.scrollLeft;
    const to=Math.max(0,Math.min(left,strip.scrollWidth-strip.clientWidth));
    if(!animate||Math.abs(from-to)<2){strip.scrollLeft=to;arrows();return;}
    // Keep the same elements in the scroller, including during
    // navigation from Daily use. A second click continues from this position.
    const start=performance.now(),duration=Math.min(660,380+Math.abs(to-from)*.24);
    function tick(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration));
      strip.scrollLeft=from+(to-from)*t*t*(3-2*t);
      if(t<1)frame=requestAnimationFrame(tick);
      else arrows();
    }
    frame=requestAnimationFrame(tick);
  }
  strip.addEventListener('scroll',arrows,{passive:true});
  for(const type of ['pointerdown','wheel'])strip.addEventListener(type,()=>cancelAnimationFrame(frame),{passive:true});
  new ResizeObserver(()=>{if(strip.clientWidth)centre(false);}).observe(strip);
  function tab(index){
    closePreview();
    if(hint)hint.textContent=tabs[index].dataset.historyHelp;
    const returning=panels[0].hidden&&index===0;
    tabs.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
    panels.forEach((panel,i)=>panel.hidden=i!==index);
    if(returning)centre(false);
    root.dispatchEvent(new CustomEvent('history-view',{detail:index}));
  }
  tabs.forEach((button,i)=>button.addEventListener('click',()=>tab(i)));
  const filters=[...root.querySelectorAll('[data-filter]')];
  const videos=[...panels[1].querySelectorAll('article')];
  // A visit spanning two hours still opens the very same video and verdict.
  const closePreview=activityPreview(view,videos,motion);
  const pageSize=Number(panels[1].dataset.pageSize);
  let count=pageSize;
  const more=root.querySelector('.vh-more');
  function filterVideos(){
    let matches=0;
    for(const video of videos){
      const match=(tablesOnly||+video.dataset.videoDate>today-Number(range.value))&&filters.every(f=>!f.value||video.dataset[f.dataset.filter]===f.value);
      video.hidden=!match||++matches>count;
    }
    more.hidden=matches<=count;
    root.querySelector('.vh-empty').hidden=matches>0;
  }
  for(const filter of filters)filter.onchange=()=>{count=pageSize;filterVideos();};
  more.onclick=()=>{count+=pageSize;filterVideos();};
  function updateTables(){
    const days=recentDays(+range.value);
    panels[2].querySelectorAll('table').forEach((table,i)=>summary(table,days,i===1,pictures));
  }
  for(const button of panels[2].querySelectorAll('[data-column]')){
    button.onclick=()=>{
      const direction=button.parentElement.getAttribute('aria-sort')==='descending'?'ascending':'descending';
      // One ordering for both breakdowns, as in the app.
      for(const table of panels[2].querySelectorAll('table')){
        table.querySelector('[aria-sort]')?.removeAttribute('aria-sort');
        table.querySelector('[data-column="'+button.dataset.column+'"]').parentElement.setAttribute('aria-sort',direction);
      }
      updateTables();
    };
  }
  function updateRange(){
    updateTables();
    if(!tablesOnly)for(const [i,card] of cards.entries())card.hidden=i>=Number(range.value);
    count=pageSize;
    filterVideos();
    arrows();
  }
  range.onchange=()=>{
    if(tablesOnly)return updateTables();
    updateRange();
    choose(current<=today-Number(range.value)?today:current);
  };
  function details(date,animate){
    const day=dayData(date);
    closePreview();
    view.innerHTML=timeline(day);
    root.querySelector('.tt-sr').textContent=dayLabel(date)+' · '+duration(day.total);
    if(animate)view.animate([{opacity:.3},{opacity:1}],{duration:280,easing:'ease-out'});
  }
  function choose(date){
    if(!tablesOnly&&date<=today-Number(range.value)){range.value='30';updateRange();}
    const animate=motion();
    if(date!==current){
      current=date;
      for(const card of cards)card.setAttribute('aria-pressed',Number(card.dataset.date)===current);
      details(date,animate);
    }
    centre(animate);
  }
  const step=()=>cards[1].offsetLeft-cards[0].offsetLeft;
  // Touch uses native horizontal scrolling. Keep mouse dragging distinct
  // from choosing a day, even on a long drag that ends over the same card.
  let drag;
  strip.onpointerdown=e=>{
    if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:strip.scrollLeft};
  };
  strip.onpointermove=e=>{
    if(!drag||!e.buttons)return;
    const delta=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(delta)<5)return;
    if(!drag.moved)strip.setPointerCapture(e.pointerId);
    drag.moved=true;
    strip.scrollLeft=drag.left-delta;
  };
  strip.onpointercancel=strip.onpointerup=()=>{
    if(drag?.moved)slide(Math.round(strip.scrollLeft/step())*step(),motion());
    drag=null;
  };
  for(const card of cards)card.onclick=()=>choose(Number(card.dataset.date));
  strip.onkeydown=e=>{
    const change={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!change)return;
    e.preventDefault();
    const next=cards[cards.indexOf(e.target)+change];
    if(next?.hidden)return;
    next?.focus({preventScroll:true});
    next?.click();
  };
  for(const button of [newer,earlier])button.onclick=()=>{
    const count=Math.max(1,Math.floor(strip.clientWidth/step()));
    slide(strip.scrollLeft+Number(button.dataset.advance)*step()*count,motion());
  };
  updateRange();
  details(current,false);

  return date=>{
    root.dispatchEvent(new Event('timeline-request',{bubbles:true}));
    tab(0);
    visit(root,()=>choose(date));
  };
}
