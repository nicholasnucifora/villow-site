import {limit,practice} from './time-limits.js';
import {today,origins,key,dayLabel,dateAt,recentDays,dayData,weekdays,duration,ratingStrip,sum,mean,members,pattern} from './time-diary.js';
import {svg,groupState,groupChart,friendLines,newComparison,peoplePicker} from './time-people.js';
import {activityMixPaint,buildUsageChartScale,formatUsageChartAxisDuration,getAvailableUsageRangeOptions,
  WEEKDAY_USAGE_DAYS,WEEKDAY_USAGE_RANGES,socialPath} from './time-app-charts.js';
import {popup,bindRange} from './time-popups.js';
import {limitLines,barRing} from './time-daily.js';
import {mixPlot} from './time-mix.js';

const ranges=getAvailableUsageRangeOptions(key(today-365),key(today));
const compact=matchMedia('(max-width:850px)');
const icons={
  people:`<svg viewBox="0 0 256 256" fill="currentColor" width="24" height="24" aria-hidden="true"><path d="${socialPath}"/></svg>`,
  share:'M12 15V2M6 8l6-6 6 6M2 14v5q0 3 3 3h14q3 0 3-3v-5',
  limits:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5 A8 8 0 1 0 5.87 7.36"/><path d="M5.18 4.43 L5.48 7.82 L8.87 7.52"/><path d="M12 8.5 V12.5 L14.8 14.2"/></svg>',
  swap:'M3 7h18l-4-4M21 17H3l4 4',
};
const tab=(mode,label,on)=>`<button type="button" data-tab="${mode}" aria-pressed="${on}">${label}</button>`;
const control=(id,title,extra='')=>`<button type="button" data-action="${id}" aria-label="${title}" title="${title}" ${extra}>${icons[id].startsWith('<')?icons[id]:svg(icons[id],23)}</button>`;
const rangeSelect=`<button type="button" aria-haspopup="listbox" aria-expanded="false" class="tv-range"><span></span>${svg('M19 9l-7 7-7-7',14)}</button>`;
const scaleFor=mins=>buildUsageChartScale(Math.max(...mins)*60,3600);
const fraction=(minutes,scale)=>100*minutes*60/scale.maxValue+'%';
const weekdayOrder=[1,2,3,4,5,6,0];
const tick=day=>key(day).slice(5).split('-').reverse().join('/');
// Villow's five light-mode chart shades for the preview's green primary.
const shades=['#a6c3c2','#6f9e9c','#2b716d','#1c4a47','#0f2927'];
function segmentStyle(label,index,count){
  const stop=count===1?4:Math.round(4*(count-1-index)/(count-1));
  const base='background-color:'+shades[stop];
  const id=origins.find(([,name])=>label===name)?.[0];
  if(id==='@browsing')return base+';background-image:'+activityMixPaint(id,false).backgroundImage;
  if(id==='@website:shorts')return base+';background-image:repeating-linear-gradient(135deg,transparent 0 4px,white 4px 5px)';
  if(id==='@website:video'||id==='@website:browsing'){
    const dots='radial-gradient(circle at center,rgba(15,23,42,.62) 0 1.7px,transparent 1.9px)';
    return base+`;background-image:${dots},${dots};background-position:0 0,5px 5px;background-size:10px 10px`;
  }
  return base;
}
function breakdown(day,days,monthly){
  const totals=new Map();
  const selected=monthly?days.filter(d=>key(d.date).slice(0,7)===key(day.date).slice(0,7)):[day];
  for(const d of selected)for(const e of d.events)totals.set(e.channel,(totals.get(e.channel)||0)+e.minutes/selected.length);
  return [...totals].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([label,m],i)=>({label,m,style:segmentStyle(label,i,totals.size)}));
}
function historySide(side,day,clear,timeline,days,monthly){
  const segments=breakdown(day,days,monthly);
  const label=monthly?dateAt(day.date).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}):dayLabel(day.date);
  const total=sum(segments.map(s=>s.m));
  side.innerHTML=`<div class="tv-side-head"><strong>${label}</strong>
    <button type="button" aria-label="Clear selected ${monthly?'month':'day'}">${svg('M6 6l12 12M6 18L18 6')}</button></div>
    <div class="tv-day-total"><span>${monthly?'Daily average':'Total'} <b>${duration(total)}</b></span>
    ${monthly?'':`<button type="button" aria-label="Timeline">Timeline ${svg('M4 12h16m-7-7 7 7-7 7',16)}</button>`}</div>
    ${monthly?'':ratingStrip(day)}<div class="tv-rows">${segments.map(({label,m,style},i)=>
      `<div class="tv-channel" data-segment="${i}"><i style="${style}"></i>${label}<b>${m<1?Math.round(m*60)+'s':duration(m)}</b></div>`).join('')||'No viewing on this day.'}</div>`;
  for(const row of side.querySelectorAll('[data-segment]')){
    const pieces=side.closest('.tt-board').querySelectorAll('.tv-fill [data-segment]');
    row.onpointerenter=()=>pieces.forEach(piece=>piece.style.opacity=piece.dataset.segment===row.dataset.segment?'1':'.32');
    row.onpointerleave=()=>pieces.forEach(piece=>piece.style.opacity='1');
  }
  side.querySelector('button').onclick=clear;
  if(!monthly)side.querySelector('[aria-label="Timeline"]').onclick=()=>timeline(day.date);
}
function dailyEntries(days,monthly){
  const groups=new Map();
  for(const day of days){
    const id=monthly?key(day.date).slice(0,7):key(day.date);
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(day);
  }
  return [...groups.values()].map(group=>{
    const {date,weekday}=group[0];
    return {date:key(date),index:date,weekday,total:mean(group.map(day=>day.total))*60,
      limit:mean(group.map(day=>limit(day.weekday))),past:mean(group.map(day=>day.pastLimit)),
      adjusted:group.some(day=>limit(day.weekday)!==(day.weekday===6?90:60))};
  });
}
function dailyPlot(axis,days,state,filters,pick){
  const monthly=state.range==='year';
  const entries=dailyEntries(days,monthly);
  const scale=scaleFor(entries.map(e=>Math.max(e.total/60,e.past,state.limits||e.adjusted?e.limit:0)));
  const plot=axis(scale,monthly?'Daily average per month':'');
  plot.classList.add('tv-daily');
  const step=Math.ceil(entries.length/(compact.matches?5:8));
  plot.innerHTML=entries.map((e,i)=>{
    const month=dateAt(e.index).toLocaleDateString('en-GB',{timeZone:'UTC',month:'short'});
    const text=(monthly?month+' average':dayLabel(e.index))+' · '+duration(e.total/60);
    const selected=state.day===e.index;
    const dim=!monthly&&filters.size&&!filters.has(e.weekday);
    const pieces=selected?breakdown(dayData(e.index),days,monthly):[];
    return `<button type="button" class="tv-bar" aria-label="${text}" data-calendar-${monthly?'month':'day'}="${e.index}" aria-pressed="${selected}">
      <div class="tv-painted" ${e.total?'':'data-empty'} style="height:${fraction(e.total/60,scale)}">
        <div class="tv-fill" style="opacity:${dim?.28:e.total/60>e.past?.58:1};background:${!e.total?'transparent':dim?'#d1d5db':'var(--night)'}">
          ${pieces.map(({m,style},j)=>`<i data-segment="${j}" style="flex:${m};${style}"></i>`).join('')}
        </div><b class="tv-ring"></b>
      </div>
      <span>${(entries.length-1-i)%step?'':monthly?month:tick(e.index)}</span></button>`;
  }).join('');
  for(const [i,b] of plot.querySelectorAll('.tv-bar').entries()){
    barRing(b,entries[i].index===state.day);
    b.onclick=()=>pick(entries[i].index);
  }
  return limitLines(plot,entries,scale,state,pick);
}
function weekdayPlot(axis,series,filters,toggle,rows,count){
  const order=[{label:'You',values:series.self,color:'#2b716d'},...series.others];
  const friends=series.others.filter(p=>!p.dash),averages=series.others.filter(p=>p.dash);
  const scale=scaleFor(order.flatMap(p=>p.values));
  const plot=axis(scale);
  plot.innerHTML=weekdayOrder.map(d=>{
    const tip=weekdays[d]+' · '+order.map(p=>p.label+' '+duration(p.values[d])).join(' · ')+' · Current limit '+duration(limit(d));
    const close=averages.length===2&&Math.abs(averages[0].values[d]-averages[1].values[d])*60/scale.maxValue*plot.clientHeight<12;
    return `<button type="button" class="tv-bar tv-week ${filters.size&&!filters.has(d)?'tv-dim':''}" data-weekday="${d}" aria-pressed="${filters.has(d)}" aria-label="${tip}" data-tip="${tip}">
      <i style="height:${fraction(series.self[d],scale)}"></i>
      ${averages.map((p,i)=>`<b class="tv-average ${p.label==='Group average'?'':'tv-selected'}" style="bottom:${fraction(p.values[d],scale)};${close?'inset-inline:'+(i?'55% 0':'0 55%'):''}"></b>`).join('')}
      ${friends.map((p,i)=>`<b class="tv-friend" style="background:${p.color};bottom:${fraction(p.values[d],scale)};left:${15+(i+.5)/friends.length*70}%"></b>`).join('')}
      <span>${weekdays[d].slice(0,3)}</span></button>`;
  }).join('');
  let tip;
  for(const b of plot.querySelectorAll('[data-weekday]')){
    const d=+b.dataset.weekday;
    b.onclick=()=>{
      const keyboard=b.matches(':focus-visible');
      rows[d+1].classList.remove('tl-highlight');
      toggle(d);
      if(keyboard)rows[0].closest('.tt-board').querySelector(`[data-weekday="${d}"]`).focus({preventScroll:true});
    };
    const inspect=()=>{
      tip?.close();
      const rect=b.querySelector('i').getBoundingClientRect();
      tip=popup(b);
      const values=[{label:'Your average',color:'#2b716d',values:series.self},...averages,...friends];
      tip.el.innerHTML=`<strong>${weekdays[d]}</strong><dl class="tv-values">
        ${values.map(p=>`<div><dt><i style="background:${p.color}"></i>${p.label}</dt><dd>${duration(p.values[d])}</dd></div>`).join('')}
        <div><dt>Current limit</dt><dd>${duration(limit(d))}</dd></div></dl>
        <small>Based on ${count/7} ${weekdays[d]}s</small>`;
      rows[d+1].classList.add('tl-highlight');
      tip.onclose=()=>rows[d+1].classList.remove('tl-highlight');
      tip.position(rect.left+rect.width/2,rect.top);
    };
    b.onfocus=()=>{if(b.matches(':focus-visible'))inspect();};
    b.onpointerenter=e=>{if(e.pointerType!=='touch')inspect();};
    b.onpointerleave=b.onblur=()=>tip?.close();
  }
  return ()=>tip?.close();
}

export function wireBoard(board,selectDate,copy){
  const chart=board.querySelector('.tt-chart'),side=board.querySelector('.tt-side');
  board.classList.add('tv-live');
  const edit=practice(board);
  const state={day:board.dataset.day?Number(board.dataset.day):null,range:'fortnight',week:'eight-weeks',limits:false,group:groupState(),
    hours:newComparison(),weekPeople:newComparison(),sources:new Set(),ratings:new Set()};
  let dismiss,detachRange,detachPlot,sharePreview;
  function render(mode){
    sharePreview?.close();
    dismiss?.();
    detachRange?.();
    detachPlot?.();
    detachRange=detachPlot=null;
    edit({});
    const mix=['sources','ratings'].includes(mode),ratings=mode==='ratings';
    const group=['group','members'].includes(mode),hourly=mode==='hours',when=hourly||mode==='week';
    const people=hourly?state.hours:state.weekPeople;
    if(mode!=='daily')state.day=null;
    board.dataset.mode=mode;
    board.dataset.day=state.day??'';
    const options=group?control('swap',state.group.daily?'Daily average':'Fortnight total'):
      mix?control('swap',ratings?'Ratings':'Sources'):rangeSelect;
    const sub=group?tab('group','Group total',mode==='group')+tab('members','Members',mode==='members'):
      when?tab('hours','Time of day',hourly)+tab('week','Day of week',!hourly):
      tab('daily',state.range==='year'?'Monthly use':'Daily use',!mix)+tab('sources','Activity mix',mix);
    board.querySelector('.tt-caption').textContent=copy.querySelector(`[data-mode="${mode}"]`).textContent;
    side.ontouchstart=side.ontouchmove=side.ontouchcancel=side.ontouchend=null;
    side.replaceChildren();
    chart.innerHTML=`<div class="tv-tools"><div class="tv-tabs">
      <div>${tab('daily','General',!group&&!when)}${tab('hours','When you watch',when)}${tab('group','Group usage',group)}</div>
      <div>${sub}${options}</div></div>
      <div class="tv-icons">${when?control('people','Friends’ activity','aria-haspopup="dialog" aria-expanded="false"'):mode==='daily'?control('limits',state.limits?'Hide current limits':'Show current limits',`aria-pressed="${state.limits}"`):''}
      ${group?'':control('share','Share chart','aria-expanded="false"')}</div>${when?'<div class="tv-picker" role="dialog" aria-label="People on the graph" hidden></div>':''}</div>
      <div class="tv-legend"></div><div class="tv-region"></div>`;
    const find=q=>chart.querySelector(q);
    const region=find('.tv-region');
    const share=find('[data-action=share]');
    if(share)share.onclick=()=>{
      if(sharePreview){sharePreview.close();return;}
      sharePreview=popup(share,'status');
      const {el}=sharePreview;
      el.classList.add('tv-share-preview');
      el.innerHTML='<strong>Share with friends</strong><p>In Villow, you can save this chart as an image or add a caption and share it through an app you choose.</p><small>Preview only. Nothing was sent.</small>';
      share.setAttribute('aria-expanded','true');
      share.setAttribute('aria-controls',el.id);
      sharePreview.onclose=()=>{
        share.setAttribute('aria-expanded','false');
        share.removeAttribute('aria-controls');
        sharePreview=null;
      };
      const rect=share.getBoundingClientRect();
      sharePreview.show();
      sharePreview.position(rect.right-el.offsetWidth,rect.bottom+8,'below');
    };
    function axis(scale,caption='',suffix=''){
      region.innerHTML=`${scale.tickValues.map(v=>`<div class="tv-rule" style="bottom:${v*100/scale.maxValue}%">
        <span>${hourly?v+'%':formatUsageChartAxisDuration(v)}</span></div>`).join('')}
        <div class="tv-plot"></div><span class="tv-axis-caption">${caption}${suffix}</span>`;
      return find('.tv-plot');
    }
    function rerender(selector,next=mode){
      const keyboard=document.activeElement?.matches(':focus-visible');
      render(next);
      if(keyboard)board.querySelector(selector)?.focus({preventScroll:true});
    }
    for(const b of chart.querySelectorAll('[data-tab]'))b.onclick=()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      const row=b.parentElement===find('.tv-tabs>div')?'first':'last';
      rerender(`.tv-tabs>div:${row}-child [data-tab="${b.dataset.tab}"]`,b.dataset.tab);
    };
    const swap=find('[data-action=swap]'),select=find('.tv-range');
    if(swap){
      swap.className='tt-swap';
      swap.prepend(swap.title);
      swap.title='Switch to '+(group?state.group.daily?'Fortnight total':'Daily average':ratings?'Sources':'Ratings');
      swap.setAttribute('aria-label',swap.textContent+'. '+swap.title);
      swap.onclick=()=>{
        if(group)state.group.daily=!state.group.daily;
        rerender('.tt-swap',group?mode:ratings?'sources':'ratings');
      };
    }
    if(select){
      const prop=mode==='week'?'week':'range';
      detachRange=bindRange(select,mode==='week'?WEEKDAY_USAGE_RANGES:ranges,state[prop],value=>{
        state[prop]=value;
        state.day=null;
        render(mode);
        find('.tv-range').focus({preventScroll:true});
      });
    }
    if(group)groupChart(board,mode,state.group,axis);
    else if(mix)detachPlot=mixPlot(axis,side,ratings,state[mode],compact.matches);
    else{
      const count=mode==='week'?WEEKDAY_USAGE_DAYS[state.week]:ranges.find(r=>r.id===state.range).days;
      const days=recentDays(count);
      const pick=index=>{
        const prev=state.day;
        state.day=prev===index?null:index;
        rerender(`[data-calendar-${state.range==='year'?'month':'day'}="${index??prev}"]`);
      };
      const series=filters=>{
        const selected=hourly&&filters.size?days.filter(d=>filters.has(d.weekday)):days;
        const values=members.map((_,i)=>pattern(i,selected,hourly));
        const self=values[0];
        // The shared weekday averages exclude website usage.
        if(!hourly)values[0]=pattern(0,selected.map(day=>({...day,total:sum(day.events.filter(e=>e.source<7).map(e=>e.minutes))})),false);
        return {self,others:friendLines(people,values)};
      };
      if(hourly){
        const plot=axis({maxValue:100,tickValues:[0,25,50,75,100]});
        plot.innerHTML=['12am','4am','8am','12pm','4pm','8pm','12am'].map((t,i)=>
          `<span class="tv-hour" style="left:${i*100/6}%">${t}</span>`).join('');
      }
      const update=(filters,toggle,rows)=>{
        detachPlot?.();
        if(!when){detachPlot=dailyPlot(axis,days,state,filters,pick);return;}
        const data=series(filters);
        const legend=find('.tv-legend');
        const enabled=people.all||people.shown.size>0;
        find('[data-action=people]').setAttribute('aria-pressed',enabled);
        legend.innerHTML=`<span><i style="background:${hourly?'#111':'#2b716d'}"></i>You</span>`;
        if(hourly)legend.innerHTML+=data.others.map(p=>`<span><i style="background:${p.color}"></i>${p.label}</span>`).join('');
        else{
          if(people.all)legend.innerHTML+='<span><b class="tv-average"></b> Group avg</span>';
          if(people.selected&&people.shown.size)legend.innerHTML+='<span><b class="tv-average tv-selected"></b> Selected avg</span>';
          if(people.shown.size)legend.innerHTML+='<span>● Friends</span>';
          if(enabled)legend.innerHTML+='<span>· Villow only</span>';
        }
        if(!hourly)detachPlot=weekdayPlot(axis,data,filters,toggle,rows,count);
      };
      let sync;
      if(state.day!==null){
        update(new Set());
        historySide(side,dayData(state.day),()=>pick(null),selectDate,days,state.range==='year');
      }else sync=edit({mode,small:compact.matches,update,series});
      if(when){
        const picker=find('.tv-picker'),trigger=find('[data-action=people]');
        const close=()=>{picker.hidden=true;trigger.setAttribute('aria-expanded','false');};
        trigger.onclick=()=>{
          if(!picker.hidden){close();return;}
          if(!people.all&&!people.shown.size){people.all=true;sync();}
          picker.hidden=false;
          trigger.setAttribute('aria-expanded','true');
          peoplePicker(picker,people,sync);
        };
        chart.onkeydown=e=>{if(e.key==='Escape'&&!picker.hidden){close();trigger.focus();}};
        chart.onfocusout=e=>{if(e.relatedTarget&&!e.relatedTarget.closest('.tv-tools'))close();};
        const outside=e=>{if(!picker.contains(e.target)&&!trigger.contains(e.target))close();};
        document.addEventListener('pointerdown',outside);
        dismiss=()=>{
          document.removeEventListener('pointerdown',outside);
          chart.onkeydown=chart.onfocusout=null;
          dismiss=null;
        };
      }else{
        const b=find('[data-action=limits]');
        b.onclick=()=>{state.limits=!state.limits;rerender('[data-action=limits]');};
      }
    }
    board.dispatchEvent(new CustomEvent('time-view',{detail:{mode,day:board.dataset.day,monthly:mode==='daily'&&state.range==='year'}}));
  }
  render(board.dataset.mode);
  compact.addEventListener('change',()=>render(board.dataset.mode));
  return render;
}
