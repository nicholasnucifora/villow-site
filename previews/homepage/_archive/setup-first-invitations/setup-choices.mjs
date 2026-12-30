import {setupChoiceIcons} from './setup-choice-icons.mjs';
import {comparisonRows} from './setup-choice-copy.mjs';
import {duration,mean,recentDays,weekdays} from './time-diary.js';
import {selectedSetupPreset} from './site-routes.js';

const choices = [
  {path:'web', title:'Villow app', action:'Get the app'},
  {path:'extension', title:'Villow extension', action:'Get the extension'},
  {path:'both', title:'Villow app + extension', action:'Get the app and extension'},
];

const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const check = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>';
const cross = '<svg class="ways-cross" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M4 12l8-8"/></svg>';
const question = '<svg class="ways-question" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M5 5.3a3.1 2.8 0 1 1 5.1 2.2C8.6 8.5 8 8.8 8 10M8 13h.02"/></svg>';

function responsiveLabel(wide,short) {
  return `<span class="wide-label">${wide}</span><span class="short-label">${short}</span>`;
}

function actionLink({path,action},preset) {
  const returnPreset = preset===selectedSetupPreset?'':`&amp;from=${preset}`;
  const short = {web:'Get app',extension:'Get extension',both:'Get both'};
  const label = responsiveLabel(action,short[path]);
  return `<a class="sp-button" href="setup-instructions-b.html?path=${path}${returnPreset}">${label}</a>`;
}

function comparisonTable(preset) {
  const shortTitles = {web:'App',extension:'Extension',both:'Both'};
  const mark = value => {
    if (typeof value==='string') return value;
    if (value?.detail) {
      return `<details class="ways-tip"><summary><span class="sr-only">${value.label}</span>${question}</summary><span>${value.detail}</span></details>`;
    }
    return `<span class="sr-only">${value?'Yes':'No'}</span>${value ? check : cross}`;
  };
  return `<table class="ways-table" id="compare-options" aria-label="Compare ways to use Villow">
    <thead><tr><td></td>${choices.map(({path,title})=>`
      <th scope="col" data-path="${path}">
        <span class="ways-icon" aria-hidden="true">${setupChoiceIcons[path]}</span>
        ${responsiveLabel(title,shortTitles[path])}
      </th>`).join('')}</tr></thead>
    <tbody>${comparisonRows.map(([label,...values])=>`
      <tr><th scope="row">${label}</th>${choices.map(({path},i)=>`<td data-path="${path}">${mark(values[i])}</td>`).join('')}</tr>`).join('')}
    </tbody>
    <tfoot><tr><td></td>${choices.map(choice=>`<td data-path="${choice.path}">${actionLink(choice,preset)}</td>`).join('')}</tr></tfoot>
  </table>`;
}

// Use the last seven complete days in the viewing habits demo.
function sampleWeek() {
  const days = recentDays(8).slice(0,-1);
  const times = days.map(day=>day.total);
  const peak = Math.max(...times);
  const average = mean(times);
  const bars = days.map(({weekday,total})=>
    `<span style="--height:${(total/peak*100).toFixed(2)}%">${weekdays[weekday].slice(0,3)}</span>`
  ).join('');
  return `<figure class="habits-week">
    <figcaption>Sample week <strong>${duration(Math.round(average))} a day</strong></figcaption>
    <div aria-hidden="true" style="--average:${(average/peak*100).toFixed(2)}%">${bars}</div>
  </figure>`;
}

function invitation(preset) {
  const heading = '<h2 id="setup-habits-title">Still unsure?</h2>';
  const wrap = (style,content) => `<aside class="setup-habits" id="setup-habits" aria-labelledby="setup-habits-title" data-invite="${style}">${content}</aside>`;
  const explore = `<a href="time-q.html" data-keep-preset>Explore viewing habits ${arrow}</a>`;
  if (preset==='k') return wrap('simple',heading+explore);
  if (preset==='l') {
    const demo = (choice,topic,label) => `<a href="time-q.html#${topic}" data-keep-preset>
      ${setupChoiceIcons[choice.path]}<span><small>${choice.title}</small>${label}</span>${arrow}
    </a>`;
    return wrap('demos',`
      ${heading}
      ${demo(choices[0],'trends','See viewing trends')}
      ${demo(choices[1],'extension','Try YouTube limits')}
    `);
  }
  if (preset==='m') return wrap('week',`
    ${sampleWeek()}
    <div>${heading}
      <p>See how watch time changes through the week and which videos felt worth it.</p>
      ${explore}
    </div>
  `);

  const chart = `<svg class="ways-chart" width="114" height="84" viewBox="0 0 114 84" aria-hidden="true">
      <path d="M15 72C-7 57 7 12 40 11S91-6 98 26 87 73 58 76 28 80 15 72" fill="#e1ebd8"/>
      <path d="M29 61V44m13 17V36m13 25V48m13 13V29m13 32V41" fill="none" stroke="#6c9982" stroke-width="8" stroke-linecap="round"/>
      <path d="M68 61V29" fill="none" stroke="#286757" stroke-width="8" stroke-linecap="round"/>
      <path d="M86 23c1-10 6-16 12-18q1 12-12 18M90 27q12-10 21-4-7 8-21 4" fill="#8ca76b"/>
      <circle cx="20" cy="20" r="10" fill="#f6ce82"/>
    </svg>`;
  return wrap('banner',`${chart}
    <div>${heading}
    <p>See the app’s stats and try the extension’s limits with sample data.</p></div>
    ${explore}
  `);
}

export function setupChoices(preset) {
  return `<section class="sp-width ways" data-chooser="${preset}" aria-labelledby="setup-title">
    <div class="ways-intro">
      <h1 id="setup-title">Three ways to use Villow.</h1>
    </div>
    ${comparisonTable(preset)}
  </section>
  ${invitation(preset)}`;
}
