import {setupChoiceIcons} from './setup-choice-icons.mjs';
import {comparisonRows} from './setup-choice-copy.mjs';
import {selectedSetupPreset} from './site-routes.js';

const choices = [
  {path:'web', title:'Villow app', action:'Get the app'},
  {path:'extension', title:'Villow extension', action:'Get the extension'},
  {path:'both', title:'Villow app + extension', action:'Get the app and extension'},
];

const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const check = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>';
const cross = '<svg class="ways-cross" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M4 12l8-8"/></svg>';
const extraSetup = '<svg class="ways-extra" width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.5 8 3 3 7-7" stroke-width="2"/><path d="M16.6 1.4v4.8m-2.1-3.6L18.7 5m0-2.4L14.5 5" stroke-width="1.25"/></svg>';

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
      return `<details class="ways-tip"><summary><span class="sr-only">${value.label}</span>${extraSetup}</summary><span>${value.detail}</span></details>`;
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

// Every letter previews a complete pairing, including the link to Viewing habits.
function invitation(preset) {
  const chart = preset==='u' ? `<svg class="habits-chart" width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
    <g stroke-linecap="round" stroke-width="6">
      <path d="M10 36V27M26 36V22M42 36V18" stroke="#4a936f"/>
      <path d="M18 36V13" stroke="#245949"/>
      <path d="M34 36V8" stroke="#db8b4a"/>
    </g>
  </svg>` : '';
  const heading = '<h2 id="setup-habits-title">Still unsure?</h2>';
  const label = '<span>Explore viewing habits</span>';
  return `<aside class="ways-invite" id="setup-habits" data-invite="${preset}" aria-labelledby="setup-habits-title">
    ${chart ? '' : heading}
    <a class="setup-habits" href="time-u.html">${chart ? `${chart}<div>${heading}${label}</div>` : label}${arrow}</a>
  </aside>`;
}

export function setupChoices(preset) {
  return `<section class="sp-width ways" data-chooser="${preset}" aria-labelledby="setup-title">
    <div class="ways-intro"><h1 id="setup-title">Three ways to use Villow.</h1></div>
    ${comparisonTable(preset)}
  </section>
  ${invitation(preset)}`;
}
