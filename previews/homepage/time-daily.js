import {formatUsageChartAxisDuration,buildDailyLimitComparison,buildHistoricLimitGeometry,getBarOverlayStyle} from './time-app-charts.js';
import {dateAt} from './time-diary.js';
import {popup} from './time-popups.js';

let next=0;
export function barRing(button,selected){
  const overlay=button.querySelector('.tv-ring');
  function paint(hover){
    overlay.removeAttribute('style');
    Object.assign(overlay.style,getBarOverlayStyle(selected,hover));
    button.style.zIndex=selected?'3':hover?'2':'';
  }
  button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')paint(true);});
  button.addEventListener('pointerleave',()=>paint(false));
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))paint(true);});
  button.addEventListener('blur',()=>paint(false));
  paint(false);
}

function allowance(seconds){
  if(Math.abs(seconds)<60)return formatUsageChartAxisDuration(Math.abs(seconds));
  const m=Math.round(Math.abs(seconds)/60);
  return [m>=60?Math.floor(m/60)+' hr':'',m%60||!m?m%60+' min':''].filter(Boolean).join(' ');
}
function description(section,monthly){
  const first=section.changes[0],last=section.changes.at(-1);
  const diff=first.current-first.historic;
  let period=first===last?first.label:first.label+' – '+last.label;
  if(!monthly&&first!==last){
    const from=new Date(first.date),to=new Date(last.date);
    const weekday=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'UTC'});
    const dates=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC',
      ...(from.getUTCFullYear()!==to.getUTCFullYear()?{year:'numeric'}:{})});
    const end=first.date.slice(0,7)===last.date.slice(0,7)?to.getUTCDate():dates.format(to);
    period=`${weekday.format(from)}-${weekday.format(to)}, ${dates.format(from)}-${end}`;
  }
  const when=monthly?'in':first===last?'on':'during';
  return `Your ${monthly?'average ':''}limit is now ${allowance(diff)} ${diff>0?'higher':'lower'} than ${when} ${period}.`;
}

// Use the app's geometry in CSS pixels. Historic joins, dashed endpoints and
// comparison bands must all share the same bar widths on resize.
export function limitLines(plot,entries,scale,state,pick){
  const monthly=state.range==='year';
  const editing=state.day===null;
  const changes=entries.flatMap((e,index)=>{
    if(!(state.limits||e.adjusted)||e.past===e.limit)return [];
    const label=dateAt(e.index).toLocaleDateString('en-US',{timeZone:'UTC',...(monthly?
      {month:'short',year:'numeric'}:{month:'short',day:'numeric',weekday:'short'})});
    return [{date:e.date,index,label,historic:e.past*60,current:e.limit*60,isAdjustment:e.adjusted}];
  });
  const adjusted=editing&&changes.some(c=>c.isAdjustment);
  const compared=changes.some(c=>!c.isAdjustment);
  const legend=plot.closest('.tt-chart').querySelector('.tv-legend');
  legend.innerHTML=changes.length?`<span class="tv-past">Past limit</span>
    ${!adjusted||compared?'<span class="tv-current">Current limit</span>':''}
    ${adjusted?'<span class="tv-current">Your adjustment</span>':''}`:'';
  const id='tv-comparison-'+next++;
  let tip,pinned;
  function paint(){
    tip?.close();
    plot.querySelector('.tv-limit-line')?.remove();
    const width=plot.clientWidth,height=plot.clientHeight;
    if(!width||!height)return;
    const gap=3,slot=(width+gap)/entries.length;
    const {path}=buildHistoricLimitGeometry(entries.map(e=>e.past*60),height,scale.maxValue,slot,slot-gap);
    const geometry=buildDailyLimitComparison(changes,height,scale.maxValue,slot,slot-gap,entries.length);
    const mask=clearance=>`<mask id="${id}-${clearance}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="${width+16}" height="${height+16}">
      <rect x="-8" y="-8" width="${width+16}" height="${height+16}" fill="white"/>
      <path d="${path}" stroke="black" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${clearance}"/></mask>`;
    const lines=(paths,clearance)=>`<g mask="url(#${id}-${clearance})" fill="none" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round">
      ${paths.map(d=>`<path d="${d}" stroke="var(--mist)" stroke-width="6"/><path d="${d}" stroke="var(--app-usage-selection)" stroke-width="3"/>`).join('')}</g>`;
    plot.insertAdjacentHTML('beforeend',`<svg class="tv-limit-line" width="100%" height="100%">
      ${!changes.length?'':`<defs>${[4,6,8].map(mask).join('')}
        <pattern id="${id}-stripe" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M-2,2 L2,-2 M0,8 L8,0 M6,10 L10,6" stroke="var(--mist)" stroke-width="1.5"/></pattern></defs>
        ${geometry.sections.map(section=>{
          const {left,right,currentY,historicY}=section;
          const top=Math.min(historicY,currentY),h=Math.abs(historicY-currentY);
          const hit=Math.max(16,h);
          const attrs=`x="${left}" y="${top}" width="${right-left}" height="${h}"`;
          return `<g data-adjustment role="button" tabindex="0" aria-pressed="false" aria-label="${section.changes[0].isAdjustment?'Your adjustment. ':''}${description(section,monthly)}">
            <g mask="url(#${id}-6)">
              <rect ${attrs} fill="var(--app-usage-selection)" class="tv-shade"/>
              <rect ${attrs} fill="url(#${id}-stripe)" class="tv-stripe"/>
            </g><rect x="${left}" y="${Math.max(0,Math.min(height-hit,top-(hit-h)/2))}" width="${right-left}" height="${hit}" fill="transparent" pointer-events="all"/>
          </g>`;
        }).join('')}${lines(geometry.outlinePaths,8)}${lines(geometry.endpointPaths,4)}`}
      <path class="tv-history-line" data-active="${editing}" d="${path}" fill="none" stroke="#91d8c8"/>
      <path data-clear d="${path}" fill="none" stroke="transparent" stroke-width="18" role="button" tabindex="0" aria-label="Edit daily limits"/>
    </svg>`);
    const svg=plot.querySelector('.tv-limit-line');
    const keyboard=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();e.currentTarget.onclick();}
    };
    const back=svg.querySelector('[data-clear]');
    back.onclick=()=>{if(!editing)pick(null);};
    back.onkeydown=keyboard;
    for(const [i,group] of svg.querySelectorAll('[data-adjustment]').entries()){
      function inspect(pin){
        const same=tip?.el.isConnected&&pinned===group;
        tip?.close();
        if(same&&pin)return;
        const section=geometry.sections[i];
        tip=popup(group);
        pinned=pin?group:null;
        group.setAttribute('aria-pressed',pin);
        group.classList.add('tv-active');
        tip.onclose=()=>{
          group.classList.remove('tv-active');
          group.setAttribute('aria-pressed','false');
          pinned=null;
        };
        if(section.changes[0].isAdjustment)tip.el.innerHTML='<strong class="tv-adjustment">Your adjustment</strong>';
        tip.el.append(description(section,monthly));
        tip.position(group.querySelector('.tv-shade').getBoundingClientRect(),0,'limit');
      }
      group.onpointerenter=e=>{if(e.pointerType!=='touch')inspect(false);};
      group.onpointerleave=()=>{if(!pinned)tip?.close();};
      group.onfocus=()=>{if(group.matches(':focus-visible'))inspect(false);};
      group.onblur=()=>tip?.close();
      group.onclick=()=>inspect(true);
      group.onkeydown=keyboard;
    }
  }
  let lastWidth,lastHeight;
  function resize(){
    if(plot.clientWidth===lastWidth&&plot.clientHeight===lastHeight)return;
    lastWidth=plot.clientWidth;
    lastHeight=plot.clientHeight;
    paint();
  }
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(plot);
  return ()=>{observer.disconnect();tip?.close();};
}
