import {topics} from './time-studies.mjs';
import {timeEnding} from './time-page.mjs';
import {board, historyView, screens, descriptions} from './time-tour.mjs';
import {rateRecent} from './time-examples.mjs';

const pages = [
  {
    id:'daily-use', label:'Daily use', title:'Inside a single day.', question:'Where did the time go?',
    hint:'Daily use and viewing history', intro:'',
    content:()=>`${board('daily')}<div class="tu-sub"><h3>Viewing history</h3>
      <p>Timeline opens that day’s visits, including the breaks between videos.</p></div>${historyView()}`,
  },
  {
    id:'when-you-watch', label:'When you watch', title:'A pattern in your week.', question:'When do I watch most?',
    hint:'Weekdays, hours and daily limits', intro:'', content:()=>board('hours'),
  },
  {
    id:'activity-mix', label:'Activity mix', title:'What filled that time?', question:'What filled that time?',
    hint:'Sources and ratings', intro:'', content:()=>board('sources'),
  },
  {
    id:'rate-recent', label:'Rate recent', title:'Missed a few?', question:'How do I catch up on ratings?',
    hint:'Rate recent and suggested adjustments', intro:'',
    content:()=>`<div class="tu-practice">
      <div class="tu-sub"><h3>Rate recent</h3><p>Catch up on unrated videos. Choose an answer or swipe left or right.</p>
      <p>In Villow, your feedback helps shape <strong>Suggested adjustments</strong>. If you skip most of a channel’s uploads, you can decide whether to see fewer of them.</p></div>
      ${rateRecent()}</div>`,
  },
  {
    id:'group-usage', label:'Group usage', title:'How about your friends?', question:'How do I compare with friends?',
    hint:'Group total and individual members', intro:'', content:()=>board('group'),
  },
];

function icon(id) {
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${topics[id][1]}"/></svg>`;
}

function navigation(preset) {
  const links = preset==='e' ? pages : [{id:'trends',label:'Overview'}, ...pages];
  return `<nav class="tu-nav" aria-label="Time usage topics"><div>
    ${links.map(({id,label})=>`<a href="#${id}">${icon(id)}${label}</a>`).join('')}
  </div></nav>`;
}

// The journal's clock follows the same ink and paper palette as its chapter marks.
const clock = `<svg viewBox="0 0 296 164" class="tu-watch" fill="none" stroke="#285848" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M31 136c41 18 185 16 240-2-25-6-179-8-240 2Z" fill="#d6e2bc" stroke="none"/>
  <path d="M128 109l-6 26m64-29 9 28m-87-85 19 10m63-3 21-15"/>
  <path d="M96 56c-9-19 12-42 33-31Zm91-34c21-12 43 7 39 24Z" fill="#f7c674"/>
  <circle cx="158" cy="78" r="55" fill="#90c5aa"/>
  <circle cx="156" cy="77" r="45" fill="#fffff7"/>
  <path d="m156 43 .2-5m34 39h5m-39 34v5m-34-39h-5m17-23-3-3m47 3 3-3m-47 49-3 3m47-3 3 3M138 62l18 15 21-22" stroke-width="3.5"/>
  <circle cx="156" cy="77" r="4.8" fill="#faab70"/>
  <path d="M102 128C76 95 55 87 45 85c10 24 28 38 57 43Zm4 3c-23-8-51-5-67 1 21 6 45 5 67-1Zm-7-11c-15-13-18-30-16-44 14 12 17 24 16 44Z" fill="#a9ce8c"/>
  <path d="M209 128q6-35 37-58-7 40-37 58Zm4 4q22-28 62-23-16 23-62 23Z" fill="#77b09a"/>
  <path d="M58 59 43 55m25-12L58 32m22-1-5-15m165 16 9-9m1 25 18-6m-11 21 12 2" stroke="#d38740"/>
</svg>`;

const headings = {
  d:'Where does <em>your time</em> go?',
  e:'Your time on YouTube.',
  f:'A closer look at <em>your time.</em>',
  g:'Time well spent?',
};
const leads = {
  d:'How much do you watch each day? And how often does it feel worth your time?',
  e:'Follow your viewing habits over time, then choose what to explore.',
  f:'A day can look quite different up close. Start with the bigger picture, then follow the details down to a single video.',
  g:'Start with two trends. Open any question to see what’s behind them.',
};

function overview(preset) {
  return `<section id="trends" class="tu-intro" aria-labelledby="trends-title">
    <div class="tu-width">
      <div class="tu-lead">
        <span class="tu-kicker">Time usage</span>
        <h1 id="trends-title">${headings[preset]}</h1><p>${leads[preset]}</p>${preset==='f'?clock:''}
      </div>
      <div class="tu-trends"><img src="assets/time-usage/tour/average.png" alt="Average time spent per day over rolling 30-day periods"><img src="assets/time-usage/tour/worth.png" alt="Percentage of videos rated worth it in watch order"></div>
    </div>
    ${preset==='g'?'<svg viewBox="0 0 1000 40" preserveAspectRatio="none" class="tu-lip" aria-hidden="true"><path fill="currentColor" d="M0 0H1000V11Q680 50 0 23Z"/></svg>':''}
  </section>`;
}
function chapter(page,index,preset) {
  const {id,label,title,intro,question,hint,content} = page;
  const next = pages[index+1];
  if (preset==='g') return `<details id="${id}" class="tu-part">
    <summary><span class="tu-symbol">${icon(id)}</span><strong>${question}</strong><span>${hint}</span><i aria-hidden="true"></i></summary>
    <div class="tu-open"><p>${intro}</p>${content()}</div>
  </details>`;
  return `<section id="${id}" class="tu-part" aria-label="${label}">
    <header class="tu-heading">
      ${preset==='f' ? `<span class="tu-number">0${index+1}</span>`:''}
      <h2>${title}</h2><p>${intro}</p>
    </header>${content()}
    ${preset==='e' ? `<a class="tu-next" href="#${next?.id||'trends'}">${next ? 'Next · '+next.label : 'Back to overview'} <span aria-hidden="true">${next?'→':'↑'}</span></a>`:''}
  </section>`;
}

export function timeGuideBody(preset) {
  return `<div class="tu-guide">${screens()}${descriptions()}
    ${overview(preset)}
    ${preset==='g'?'':navigation(preset)}
    <div class="tu-width tu-chapters">${pages.map((page,index)=>chapter(page,index,preset)).join('')}</div>
  </div>${timeEnding()}`;
}
