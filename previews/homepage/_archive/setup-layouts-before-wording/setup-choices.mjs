import {setupChoiceIcons} from './setup-choice-icons.mjs';
import {setupCopy,comparisonRows} from './setup-choice-copy.mjs';

const choices = [
  {
    path:'web', title:'Villow app', action:'Get the app',
    lead:'Watch in Villow without YouTube’s recommendations.',
    details:[
      'Your feed has an end. It mixes subscriptions, friends’ picks and videos popular in your country.',
      'Set limits, see viewing trends and watch with friends. Your progress syncs across devices.',
    ],
    summary:'Get a finite feed, time limits, viewing insights and shared watching across devices.',
  },
  {
    path:'extension', title:'Villow extension', action:'Get the extension',
    lead:'Stay on YouTube and keep its recommendations.',
    details:[
      'Set daily limits on watch time, videos watched and recommendations shown.',
      'Usage stays in this browser. You can add the app later for viewing insights and sharing.',
    ],
    summary:'Limit time, videos and recommendations in this browser. Add the app later for insights and sharing.',
  },
  {
    path:'both', title:'Villow app + extension', action:'Get the app and extension',
    lead:'Pick videos on YouTube and watch them in Villow.',
    details:[
      'Save recommendations to your Villow feed with the extension. You get all the app’s features.',
      'See YouTube usage in Villow and sync supported limits across connected browsers.',
    ],
    summary:'Save recommendations to your Villow feed. Get all the app’s features and sync usage and supported limits across connected browsers.',
  },
];

const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const check = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>';
const cross = '<svg class="ways-cross" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M4 12l8-8"/></svg>';

// Soft layers behind the existing product marks, using the site's meadow palette.
function landscape(path) {
  const pine = (x,y,s) => `<path fill="var(--trees)" transform="translate(${x} ${y}) scale(${s*.76} ${s})" d="M-1 0v-6l-8 1 6-12-4 1 5-11-3 1L0-38l5 12-3-1 5 11-4-1 6 12-8-1v6Z"/>`;
  const scenes = {
    web:`<path fill="var(--far)" d="M0 21Q54 16 122 48T262 39Q323 14 360 19V78H0Z"/>
      ${pine(308,55,.8)}${pine(326,53,1.2)}${pine(343,50,.6)}
      <path fill="var(--near)" d="M0 37C66 26 119 69 201 68S317 36 360 41V78H0Z"/>`,
    extension:`<path fill="var(--far)" d="M0 15C81 16 84 53 183 58S301 12 360 27V78H0Z"/>
      ${pine(24,50,.8)}${pine(43,54,1.18)}${pine(58,59,.66)}
      <path fill="var(--near)" d="M0 43C76 41 116 86 239 57S318 45 360 37V78H0Z"/>`,
    both:`<path fill="var(--far)" d="M0 26C40 20 93 39 144 55S303 15 360 16V78H0Z"/>
      ${pine(25,50,1.04)}${pine(41,51,.68)}${pine(311,51,.8)}${pine(331,51,1.18)}
      <path fill="var(--near)" d="M0 35C105 64 148 70 226 64S301 33 360 40V78H0Z"/>`,
  };
  return `<svg class="ways-hills" viewBox="0 0 360 78" preserveAspectRatio="none" aria-hidden="true">${scenes[path]}</svg>`;
}

function description(copy) {
  if (copy.summary) return `<p>${copy.summary}</p>`;
  return `<ul>${copy.details.map(detail=>`<li>${detail}</li>`).join('')}</ul>`;
}

function badge(path) {
  return `<span class="ways-match" hidden>${check}<span>${path==='extension'?'Quick start':'Recommended'}</span></span>`;
}

function responsiveLabel(wide,short) {
  return `<span class="wide-label">${wide}</span><span class="short-label">${short}</span>`;
}

function actionLink({path,action},preset) {
  const returnPreset = preset==='g'?'':`&amp;from=${preset}`;
  const short = {web:'Get app',extension:'Get extension',both:'Get both'};
  const label = preset==='g' ? responsiveLabel(action,short[path]) : action;
  return `<a class="sp-button" href="setup-instructions-b.html?path=${path}${returnPreset}">${label}</a>`;
}

function card(choice,preset) {
  const {path,title} = choice;
  const wording = setupCopy[preset];
  const copy = wording ? wording[path] : preset==='e' ? {lead:choice.lead,summary:choice.summary} : {lead:choice.lead,details:choice.details};
  return `<article class="ways-card" data-path="${path}" aria-labelledby="ways-${path}">
    <header>${wording || preset==='e'?'':landscape(path)}
      <span class="ways-icon" aria-hidden="true">${setupChoiceIcons[path]}</span>
      <h2 id="ways-${path}">${title}</h2>
      ${badge(path)}
    </header>
    <div class="ways-description">
      <p>${copy.lead}</p>
      ${description(copy)}
    </div>
    <footer>${actionLink(choice,preset)}</footer>
  </article>`;
}

function comparisonTable() {
  const shortTitles = {web:'App',extension:'Extension',both:'Both'};
  const mark = value => {
    if (typeof value==='string') return value;
    if (Array.isArray(value)) return value.join('<br>');
    if (typeof value==='object') return responsiveLabel(value.wide,value.short);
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
    <tfoot><tr><td></td>${choices.map(choice=>`<td data-path="${choice.path}">${actionLink(choice,'g')}</td>`).join('')}</tr></tfoot>
  </table>`;
}

function invitation(preset) {
  const showChart = !setupCopy[preset];
  const description = preset==='g'
    ? 'Try the app’s charts and the extension’s limits with sample data.'
    : 'Try the app’s viewing charts and the extension’s YouTube limits before you choose.';
  const chart = `<svg class="ways-chart" width="114" height="84" viewBox="0 0 114 84" aria-hidden="true">
      <path d="M15 72C-7 57 7 12 40 11S91-6 98 26 87 73 58 76 28 80 15 72" fill="#e1ebd8"/>
      <path d="M29 61V44m13 17V36m13 25V48m13 13V29m13 32V41" fill="none" stroke="#6c9982" stroke-width="8" stroke-linecap="round"/>
      <path d="M68 61V29" fill="none" stroke="#286757" stroke-width="8" stroke-linecap="round"/>
      <path d="M86 23c1-10 6-16 12-18q1 12-12 18M90 27q12-10 21-4-7 8-21 4" fill="#8ca76b"/>
      <circle cx="20" cy="20" r="10" fill="#f6ce82"/>
    </svg>`;
  return `<aside class="setup-habits" aria-labelledby="setup-habits-title">${showChart?chart:''}
    <div><h2 id="setup-habits-title">Still unsure?</h2>
    <p>${description}</p></div>
    <a href="time-q.html" data-keep-preset>Explore viewing habits ${arrow}</a>
  </aside>`;
}

function algorithmQuestion() {
  return `<div class="ways-prompt">
    <h2 id="setup-guide-title">Do you want to use YouTube’s recommendation algorithm?</h2>&nbsp;<span class="ways-help"><button type="button" aria-label="How recommendations work with Villow" aria-controls="ways-explanation" aria-expanded="false" aria-describedby="ways-explanation">?</button>
      <span role="tooltip" id="ways-explanation" hidden>YouTube suggests videos based on your activity. To use those suggestions with Villow, you need the extension. The app alone builds your feed from subscriptions, friends’ picks and popular videos.</span>
    </span>
  </div>`;
}

function question(preset) {
  const ask = preset==='d';
  const extra = preset==='c' ? 'Show all' : '';
  const followUp = `<div class="ways-follow" role="group" aria-labelledby="watch-question" hidden>
    <h3 id="watch-question">Where would you like to watch?</h3>
    <div class="ways-answers">
      <button type="button" value="extension" aria-pressed="false" aria-controls="compare-options">On YouTube</button>
      <button type="button" value="both" aria-pressed="false" aria-controls="compare-options">In Villow</button>
    </div>
  </div>`;
  return `<div class="ways-question" id="setup-question" role="group" aria-labelledby="setup-guide-title" hidden>
    ${algorithmQuestion()}
    <div class="ways-answers">
      <button type="button" value="yes" aria-pressed="false" aria-controls="compare-options">Yes${ask?'<span>Keep YouTube’s suggestions.</span>':''}</button>
      <button type="button" value="no" aria-pressed="false" aria-controls="compare-options">No${ask?'<span>Skip YouTube’s suggestions.</span>':''}</button>
      ${extra?`<button type="button" value="all" aria-pressed="true" aria-controls="compare-options">${extra}</button>`:''}</div>
    ${ask?'<button class="ways-reset" type="button" aria-controls="compare-options">Compare all three</button>':''}${preset==='f'?followUp:''}<span class="sr-only" role="status" id="setup-recommendation"></span>
  </div>`;
}

export function setupChoices(preset) {
  const plain = setupCopy[preset] || preset==='g';
  const options = preset==='g' ? comparisonTable() :
    `<div class="ways-options" id="compare-options">${choices.map(choice=>card(choice,preset)).join('')}</div>`;
  return `<section class="sp-width ways ways-${preset}${plain?' ways-plain':''}" data-chooser="${preset}" aria-labelledby="setup-title">
    <div class="ways-intro">
      <h1 id="setup-title">Three ways to use Villow.</h1>${preset==='g'?'':question(preset)}
    </div>
    ${options}
  </section>
  ${invitation(preset)}`;
}
