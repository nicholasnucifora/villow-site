// Keep the normal page link available without scripting and for modified clicks.
// Do not load the explorer on the homepage until it is requested.
const trigger=document.querySelector('[data-habit-preview]');
const preview=document.querySelector('.habit-preview');
const frame=preview.querySelector('iframe');
const close=preview.querySelector('button');
const full=preview.querySelector('a');
close.onclick=()=>preview.close();
preview.addEventListener('click',event=>{
  if(event.target!==preview)return;
  const box=preview.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)preview.close();
});
preview.onclose=()=>trigger.focus({preventScroll:true});
frame.addEventListener('load',()=>{
  const doc=frame.contentDocument;
  if(!doc?.querySelector('.time-u .hb-desk'))return;
  doc.documentElement.setAttribute('data-habit-frame','');
  frame.contentWindow.scrollTo({top:0,behavior:'instant'});
  const syncLink=()=>{
    const sheet=doc.querySelector('[data-product="extension"][aria-current],.hb-tabs [aria-current]');
    const trends=sheet?.hash==='#history'&&doc.querySelector('#trends[aria-pressed="true"]');
    full.href=trigger.href+(trends?'#trends':sheet?.hash||'');
  };
  syncLink();
  // Use the sheet Villow is actually showing, including jumps from Daily use.
  new MutationObserver(syncLink).observe(doc.querySelector('.hb-desk'),{
    subtree:true,attributes:true,attributeFilter:['aria-current','aria-pressed']
  });
  doc.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.defaultPrevented&&!doc.querySelector('.tv-popup,.tl-pop:not([hidden])')){
      event.preventDefault();
      preview.close();
    }
  },true);
});
trigger.addEventListener('click',event=>{
  if(event.button!==0||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey||!preview.showModal)return;
  event.preventDefault();
  preview.showModal();
  if(!frame.hasAttribute('src'))frame.src=trigger.href;
});
