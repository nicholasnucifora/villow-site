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
const setup = '<svg class="ways-wrench" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M21 5.8a6 6 0 0 1-7.9 7.6l-7.3 7.3a2.1 2.1 0 0 1-3-3l7.3-7.3A6 6 0 0 1 17.7 3l-4 4 .7 2.4 2.5.6Z"/></svg>';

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
    if (Array.isArray(value)) return value.join('<br>');
    if (value?.icon) {
      const glyph = value.icon==='check' ? check : setup;
      return `<details class="ways-tip ways-symbol"><summary><span class="sr-only">${value.label}</span>${glyph}</summary><span>${value.detail}</span></details>`;
    }
    if (value?.detail) return `${value.lead || ''}<details class="ways-tip"><summary>${value.label}</summary><span>${value.detail}</span></details>`;
    if (typeof value==='object') return responsiveLabel(value.wide,value.short);
    return `<span class="sr-only">${value?'Yes':'No'}</span>${value ? check : cross}`;
  };
  return `<table class="ways-table" id="compare-options" aria-label="Compare ways to use Villow">
    <thead><tr><td></td>${choices.map(({path,title})=>`
      <th scope="col" data-path="${path}">
        <span class="ways-icon" aria-hidden="true">${setupChoiceIcons[path]}</span>
        ${responsiveLabel(title,shortTitles[path])}
      </th>`).join('')}</tr></thead>
    <tbody>${comparisonRows[preset].map(([label,...values])=>`
      <tr><th scope="row">${mark(label)}</th>${choices.map(({path},i)=>`<td data-path="${path}">${mark(values[i])}</td>`).join('')}</tr>`).join('')}
    </tbody>
    <tfoot><tr><td></td>${choices.map(choice=>`<td data-path="${choice.path}">${actionLink(choice,preset)}</td>`).join('')}</tr></tfoot>
  </table>`;
}

function invitation() {
  const chart = `<svg class="ways-chart" width="114" height="84" viewBox="0 0 114 84" aria-hidden="true">
      <path d="M15 72C-7 57 7 12 40 11S91-6 98 26 87 73 58 76 28 80 15 72" fill="#e1ebd8"/>
      <path d="M29 61V44m13 17V36m13 25V48m13 13V29m13 32V41" fill="none" stroke="#6c9982" stroke-width="8" stroke-linecap="round"/>
      <path d="M68 61V29" fill="none" stroke="#286757" stroke-width="8" stroke-linecap="round"/>
      <path d="M86 23c1-10 6-16 12-18q1 12-12 18M90 27q12-10 21-4-7 8-21 4" fill="#8ca76b"/>
      <circle cx="20" cy="20" r="10" fill="#f6ce82"/>
    </svg>`;
  return `<aside class="setup-habits" aria-labelledby="setup-habits-title">${chart}
    <div><h2 id="setup-habits-title">Still unsure?</h2>
    <p>Try the app’s charts and the extension’s limits with sample data.</p></div>
    <a href="time-q.html" data-keep-preset>Explore viewing habits ${arrow}</a>
  </aside>`;
}

export function setupChoices(preset) {
  return `<section class="sp-width ways" data-chooser="${preset}" aria-labelledby="setup-title">
    <div class="ways-intro">
      <h1 id="setup-title">Three ways to use Villow.</h1>
    </div>
    ${comparisonTable(preset)}
  </section>
  ${invitation()}`;
}
