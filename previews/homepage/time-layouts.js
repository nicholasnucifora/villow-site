import {viewCopy} from './time-guide-copy.js';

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

export function wireHabits(root,show){
  const sheets=[...root.querySelectorAll('[data-sheet]')];
  const links=[...root.querySelectorAll('.hb-tabs a')];
  const products=root.querySelector('.hb-products');
  let lastAppPage=0;
  const board=root.querySelector('.tt-board');
  const diary=root.querySelector('.tt-history');
  const charts=[...root.querySelectorAll('[data-view]')];
  const tabs=[...diary.querySelectorAll('[data-view-tab]')];
  const guide=root.querySelector('.tj-main .hb-guide');
  const notes=diary.querySelector('.hb-guide');
  writeGuide(guide,'daily');
  writeGuide(notes,'timeline');

  function showSheet(index){
    sheets.forEach((sheet,i)=>sheet.hidden=i!==index);
    const extension=sheets[index].dataset.sheet==='extension';
    if(!extension)lastAppPage=index;
    root.querySelector('.hb-tabs').hidden=extension;
    for(const product of products.querySelectorAll('[data-product]')){
      if((product.dataset.product==='extension')===extension)product.setAttribute('aria-current','page');
      else product.removeAttribute('aria-current');
    }
    links.forEach((link,i)=>{
      if(i===index)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
  }
  charts.forEach(b=>b.onclick=()=>show(b.dataset.view));
  board.addEventListener('time-view',({detail:{mode,monthly,day}})=>{
    for(const step of charts){
      if(step.dataset.view===mode)step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    }
    writeGuide(guide,monthly?(day?'month':'monthly'):mode==='daily'&&day?'day':mode);
  });
  diary.addEventListener('history-view',event=>writeGuide(notes,historyKeys[event.detail]));

  const desk=root.querySelector('.hb-desk');
  function fromHash(){
    const target=document.getElementById(location.hash.slice(1));
    const sheet=target?.closest('.hb-page');
    showSheet(Math.max(0,sheets.indexOf(sheet)));
    if(tabs.includes(target))target.click();
    if(target?.id==='channels')tabs[historyKeys.indexOf('channels')].click();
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
    const link=e.target.closest('.hb-tabs a,.hb-products a');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    showSheet(link.dataset.product==='app'?lastAppPage:sheets.findIndex(sheet=>'#'+sheet.dataset.sheet===link.hash));
    if(desk.getBoundingClientRect().top<document.querySelector('.preview-rail').offsetHeight){
      desk.scrollIntoView({block:'start',behavior:'instant'});
    }
  });
  window.addEventListener('hashchange',fromHash);
}
