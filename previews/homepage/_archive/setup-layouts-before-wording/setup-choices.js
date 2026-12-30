import './setup-legacy-links.js';
import './setup-motion.js';

const chooser = document.querySelector('[data-chooser]');
const preset = chooser.dataset.chooser;
const question = chooser.querySelector('#setup-question');
const buttons = [...question.querySelectorAll(':scope > .ways-answers button')];
const followUp = question.querySelector('.ways-follow');
const watchButtons = [...question.querySelectorAll('.ways-follow button')];
const reset = question.querySelector('.ways-reset');
const status = question.querySelector('[role="status"]');
const options = chooser.querySelector('#compare-options');
const cards = [...options.querySelectorAll('.ways-card')];
const stacked = matchMedia('(max-width: 820px)');
const filter = preset==='c' || preset==='d';
let answer;
let watch;

function arrange() {
  // Keep the tab order in step with the visible order.
  const priority = answer==='yes' && (stacked.matches || preset==='e' || preset==='f');
  const order = priority ? [...cards].reverse() : [...cards];
  if (watch==='extension') [order[0],order[1]] = [order[1],order[0]];
  if (options.firstElementChild===order[0]) return;
  const focused = options.contains(document.activeElement) ? document.activeElement : null;
  options.prepend(...order);
  focused?.focus({preventScroll:true});
}

function present(value,where) {
  answer = value==='all' && preset!=='d' ? null : value;
  watch = followUp && answer==='yes' && ['both','extension'].includes(where) ? where : null;
  const answered = answer==='yes' || answer==='no';
  const waiting = preset==='d' && !answer;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.value===(answer || 'all')));
  if (followUp) followUp.hidden = answer!=='yes';
  for (const button of watchButtons) button.setAttribute('aria-pressed', String(button.value===watch));
  if (reset) reset.hidden = answer==='all';
  options.hidden = waiting;
  chooser.toggleAttribute('data-answered',answered);
  for (const entry of cards) {
    const path = entry.dataset.path;
    const match = watch ? path===watch : answered && (path==='web' ? answer==='no' : answer==='yes');
    const badge = entry.querySelector('.ways-match');
    if (badge) {
      badge.hidden = !match;
      if (path==='extension') badge.querySelector('span').textContent = watch ? 'Recommended' : 'Quick start';
    }
    entry.toggleAttribute('data-match',match);
    entry.hidden = filter && answered && !match;
  }
  arrange();
  const messages = {
    extension:'Villow extension recommended for watching on YouTube.',
    both:'Villow app and extension recommended for watching your picks in Villow.',
    yes:'Villow app and extension recommended. For a quick start, try the extension alone.',
    no:'Villow app recommended.',
  };
  status.textContent = waiting ? '' : messages[watch || answer] || 'Showing all three options.';

  // Retain this comparison on reload and browser Back.
  const url = new URL(location.href);
  if (answer) url.searchParams.set('choice',answer);
  else url.searchParams.delete('choice');
  if (followUp) {
    if (watch) url.searchParams.set('watch',watch);
    else url.searchParams.delete('watch');
  }
  if (url.href!==location.href) history.replaceState(history.state,'',url);
}

for (const button of buttons) {
  button.addEventListener('click',()=>present(button.value===answer?'all':button.value));
}
for (const button of watchButtons) {
  button.addEventListener('click',()=>present(answer,button.value===watch ? null : button.value));
}
reset?.addEventListener('click',()=>{
  buttons[0].focus({preventScroll:true});
  present('all');
});
stacked.addEventListener('change',arrange);
const params = new URLSearchParams(location.search);
const choice = params.get('choice');
present(['yes','no','all'].includes(choice) ? choice : null, params.get('watch'));
question.hidden = false;

// Let pointer users reach the explanation and let a tap keep it open.
// Position it relative to the prompt, even when the question spans two lines.
const help = question.querySelector('.ways-help');
const trigger = help.querySelector('button');
const tip = help.querySelector('[role=tooltip]');
let pinned = false;

function placeTip() {
  if (tip.hidden) return;
  const anchor = trigger.getBoundingClientRect();
  const width = tip.offsetWidth;
  const x = Math.max(12,Math.min(innerWidth-width-12,anchor.left+(anchor.width-width)/2));
  tip.style.left = `${x-help.getBoundingClientRect().left}px`;
  tip.toggleAttribute('data-above',anchor.top>tip.offsetHeight+12);
}
function explain(open) {
  tip.hidden = !open;
  if (!open) pinned = false;
  trigger.setAttribute('aria-expanded',String(open));
  placeTip();
}
help.addEventListener('pointerenter',event=>{if (event.pointerType==='mouse') explain(true);});
help.addEventListener('pointerleave',()=>{if (!pinned && !trigger.matches(':focus-visible')) explain(false);});
trigger.addEventListener('focus',()=>{if (trigger.matches(':focus-visible')) explain(true);});
trigger.addEventListener('click',()=>{
  pinned = !pinned;
  explain(pinned);
});
trigger.addEventListener('blur',()=>explain(false));
document.addEventListener('keydown',event=>{if (event.key==='Escape') explain(false);});
document.addEventListener('pointerdown',event=>{if (!help.contains(event.target)) explain(false);});
window.addEventListener('resize',placeTip);
document.fonts?.ready.then(placeTip);
