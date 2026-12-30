import {viewCopy} from './time-guide-copy.js';
import {dayData,shortDate,duration} from './time-diary.js';

const historyKeys=['timeline','videos','channels','trends'];

// The sidebar and the rings control one preview. Keep the actual inputs in
// place when switching examples so focus and the Shorts choice survive.
function wireYouTubeExamples(picker){
  const choices=[...picker.querySelectorAll('input[name="youtube-example"]')];
  const rings=picker.querySelectorAll('[data-ring]');
  const scenes=picker.querySelectorAll('[data-limit]');
  function select(key){
    for(const choice of choices)choice.checked=choice.value===key;
    for(const ring of rings)ring.setAttribute('aria-pressed',ring.dataset.ring===key);
    for(const scene of scenes)scene.inert=scene.dataset.limit!==key;
  }
  for(const choice of choices)choice.onchange=()=>select(choice.value);
  for(const ring of rings)ring.onclick=()=>select(ring.dataset.ring);
  select(choices.find(choice=>choice.checked).value);

  const minutes=picker.querySelectorAll('[data-minutes]');
  const custom=picker.querySelector('.vx-minutes input');
  const caption=picker.querySelector('#vx-shorts');
  const prompt=caption.textContent;
  function setMinutes(button){
    for(const option of minutes)option.setAttribute('aria-pressed',option===button);
    if(button)custom.value='';
    const n=button?Number(button.dataset.minutes):custom.valueAsNumber;
    if(!button&&!custom.validity.valid){
      caption.textContent='Enter a whole number of minutes from 1 to 1,440.';
    }else if(!n){
      caption.textContent=prompt;
    }else{
      const amount=n===1?'1 minute':n.toLocaleString('en-AU')+' minutes';
      caption.textContent=`You can scroll for up to ${amount} today. Once that time is up, scrolling stops until tomorrow.`;
    }
  }
  for(const button of minutes)button.onclick=()=>setMinutes(button);
  custom.oninput=()=>setMinutes(null);
  if(custom.value)setMinutes(null);
}

function writeGuide(guide,key){
  if(guide.dataset.guide===key)return;
  guide.dataset.guide=key;
  const [title,body]=viewCopy[key];
  guide.querySelector('h2').textContent=title;
  guide.querySelector('p').textContent=body;
}

// One sequence on R, including navigation via Villow's own tabs. Move the
// existing buttons, keeping the history filters and all their listeners.
function pathControls(root,charts,history,showSheet){
  const strip=root.querySelector('.hb-stops');
  const review=strip.querySelector('[data-review]');
  const steps=[...charts,...history,review];
  const back=root.querySelector('[data-back]');
  const forward=root.querySelector('[data-forward]');
  const progress=root.querySelector('[data-progress]');
  const name=i=>steps[i].textContent.trim();
  const last=steps.length-1;
  let current=0;

  for(const nav of root.querySelectorAll('.tj-index'))nav.remove();
  strip.prepend(...charts,...history);
  review.onclick=()=>showSheet(2);
  back.onclick=()=>steps[current-1]?.click();
  forward.onclick=()=>steps[(current+1)%steps.length].click();
  return index=>{
    current=index;
    steps.forEach((step,i)=>{
      if(i===current)step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
      if(step.hasAttribute('aria-pressed'))step.setAttribute('aria-pressed',i===current);
    });
    progress.textContent=`${index+1} of ${steps.length}`;
    back.disabled=index===0;
    back.setAttribute('aria-label',index?'Back to '+name(index-1):'Previous view');
    forward.querySelector('span').textContent=index===last?'Back to start':name(index+1);
    forward.setAttribute('aria-label',index===last?'Back to start':'Next view, '+name(index+1));
  };
}

function trial(guide,key,board,charts,tabs,visit){
  const action=guide.querySelector('[data-try]');
  if(!action)return;
  const jump=target=>()=>{
    target.tabIndex=-1;
    visit(target,()=>{});
  };
  const chart=mode=>()=>charts.find(b=>b.dataset.view===mode).click();
  const review=jump(document.getElementById('rate-recent'));
  // On phones the breakdown sits below the chart. Leave the selected
  // bar in view while bringing the channel list and Timeline into reach.
  const inspect=bar=>()=>{
    bar.click();
    const side=board.querySelector('.tt-side');
    if(side.getBoundingClientRect().top>innerHeight-200){
      jump(matchMedia('(max-width:850px)').matches?side:guide)();
    }
  };
  let choice={
    day:['Open this day’s timeline',()=>board.querySelector('[aria-label="Timeline"]').click()],
    month:['Show daily limits',()=>board.querySelector('.tv-side-head button').click()],
    sources:['See time by rating',chart('ratings')],
    ratings:['Rate recent videos',review],
    hours:['Compare weekdays',chart('week')],
    week:['See hours of the day',chart('hours')],
    group:['Compare members',chart('members')],
    members:['See the group total',chart('group')],
    timeline:['Find a video',()=>tabs[1].click()],
    videos:['Explore channels',()=>tabs[2].click()],
    channels:['Rate recent videos',review],
  }[key];
  if(key==='daily'){
    // Use the longest day in the selected range, including ranges that
    // extend into the previous month. The bar handles the selection itself.
    const bars=[...board.querySelectorAll('[data-calendar-day]')];
    const total=b=>dayData(Number(b.dataset.calendarDay)).total;
    const peak=bars.reduce((best,b)=>total(b)>total(best)?b:best);
    choice=[`See ${shortDate(Number(peak.dataset.calendarDay))} · ${duration(total(peak))}`,inspect(peak)];
  }
  if(key==='monthly'){
    const month=[...board.querySelectorAll('[data-calendar-month]')].at(-1);
    choice=['See the latest month',inspect(month)];
  }
  action.hidden=!choice;
  if(!choice)return;
  if(action.textContent!==choice[0])action.textContent=choice[0];
  action.onclick=choice[1];
}

// S follows ordinary scrolling. Its links don't change the selected chart.
function sectionIndex(root){
  const links=[...root.querySelectorAll('.hb-contents a')];
  const sections=links.map(a=>root.querySelector(a.hash));
  function position(){
    const current=sections.findLastIndex(section=>section.getBoundingClientRect().top<innerHeight*.4);
    links.forEach((link,i)=>{
      if(i===Math.max(0,current))link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  let observer;
  function observe(){
    observer?.disconnect();
    const line=Math.round(innerHeight*.4);
    observer=new IntersectionObserver(position,{rootMargin:`-${line-1}px 0px -${innerHeight-line-1}px 0px`});
    sections.forEach(el=>observer.observe(el));
    position();
  }
  addEventListener('resize',observe);
  observe();
}

export function wireHabits(root,show,visit){
  const preset=root.dataset.layout;
  const sheets=[...root.querySelectorAll('[data-sheet]')];
  const links=[...root.querySelectorAll('.hb-tabs a')];
  const products=root.querySelector('.hb-products');
  let lastAppPage=0;
  const board=root.querySelector('.tt-board');
  const diary=root.querySelector('.tt-history');
  const charts=[...root.querySelectorAll('[data-view]')];
  const tabs=[...diary.querySelectorAll('[data-view-tab]')];
  const outline=root.querySelector('.hb-route .hb-guide');
  const guide=outline||root.querySelector('.tj-main .hb-guide');
  const notes=outline||diary.querySelector('.hb-guide');
  let page=0;
  let chartKey='daily',chartIndex=0;
  let historyIndex=Number(tabs.find(b=>b.getAttribute('aria-pressed')==='true').dataset.viewTab);
  const path=outline?pathControls(root,charts,tabs,showSheet):null;

  function explain(){
    if(!guide)return;
    if(path){
      const key=[chartKey,historyKeys[historyIndex],'review'][page];
      writeGuide(guide,key);
      path([chartIndex,charts.length+historyIndex,charts.length+tabs.length][page]);
      return;
    }
    const historyKey=historyKeys[historyIndex];
    writeGuide(guide,chartKey);
    writeGuide(notes,historyKey);
    trial(guide,chartKey,board,charts,tabs,visit);
    trial(notes,historyKey,board,charts,tabs,visit);
  }
  function showSheet(index){
    page=index;
    sheets.forEach((sheet,i)=>sheet.hidden=i!==index);
    if(products){
      const extension=sheets[index].dataset.sheet==='extension';
      if(!extension)lastAppPage=index;
      root.querySelector('.hb-tabs').hidden=extension;
      for(const product of products.querySelectorAll('[data-product]')){
        if((product.dataset.product==='extension')===extension)product.setAttribute('aria-current','page');
        else product.removeAttribute('aria-current');
      }
    }
    links.forEach((link,i)=>{
      if(i===index)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    explain();
  }
  if(preset!=='m'){
    charts.forEach(b=>b.onclick=()=>{
      if(path)showSheet(0);
      show(b.dataset.view);
    });
    board.addEventListener('time-view',({detail:{mode,monthly,day}})=>{
      chartIndex=charts.findIndex(b=>b.dataset.view===mode);
      chartKey=monthly?(day?'month':'monthly'):mode==='daily'&&day?'day':mode;
      if(!path)charts.forEach((step,i)=>{
        if(i===chartIndex)step.setAttribute('aria-current','step');
        else step.removeAttribute('aria-current');
      });
      explain();
    });
    diary.addEventListener('history-view',event=>{
      historyIndex=event.detail;
      if(path)showSheet(1);
      else explain();
    });
  }
  if(!sheets.length){
    if(preset==='s')sectionIndex(root);
    explain();
    return;
  }
  const desk=root.querySelector('.hb-desk');
  function fromHash(){
    const target=document.getElementById(location.hash.slice(1));
    const sheet=target?.closest('.hb-page');
    showSheet(Math.max(0,sheets.indexOf(sheet)));
    if(tabs.includes(target))target.click();
    if(charts.includes(target))show(target.dataset.view);
  }
  fromHash();
  const picker=root.querySelector('.vx-picker');
  if(picker)wireYouTubeExamples(picker);
  root.addEventListener('timeline-request',()=>showSheet(1));
  root.querySelector('[data-youtube-sources]')?.addEventListener('click',()=>{
    showSheet(0);
    const sources=charts.find(chart=>chart.dataset.view==='sources');
    show(sources.dataset.view);
    sources.focus({preventScroll:true});
    desk.scrollIntoView({block:'start',behavior:'instant'});
  });
  root.addEventListener('click',e=>{
    const link=e.target.closest('.hb-tabs a,.hb-link,.hb-products a');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    showSheet(link.dataset.product==='app'?lastAppPage:sheets.findIndex(sheet=>'#'+sheet.dataset.sheet===link.hash));
    if(link.closest('.hb-tabs,.hb-products')){
      if(desk.getBoundingClientRect().top<document.querySelector('.preview-rail').offsetHeight){
        desk.scrollIntoView({block:'start',behavior:'instant'});
      }
    }else{
      desk.tabIndex=-1;
      visit(desk,()=>{});
    }
  });
  window.addEventListener('hashchange',fromHash);
}
