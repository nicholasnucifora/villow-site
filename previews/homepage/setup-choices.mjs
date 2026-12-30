import {setupChoiceIcons} from './setup-choice-icons.mjs';
import {setupWebOptionsB} from './setup-web-options-b.mjs';
import {extensionGuideB} from './setup-extension-guide-b.mjs';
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
  return `<a class="sp-button" href="setup-instructions-b.html?path=${path}${returnPreset}">${label}<span class="ways-collapse">Hide setup</span></a>`;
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

// Use the same setup components as the standalone guide. The table is the
// only place a visitor needs to choose a product on this page.
function inlineSetup() {
  const branch = `<svg viewBox="0 0 1090 72" preserveAspectRatio="none" fill="none"><path d="M545 0v14M545 14C545 42 266 34 266 72M545 14C545 42 824 34 824 72"/></svg>`;
  return `<section id="setup-steps" class="ways-steps setup-b-preview" aria-labelledby="steps-title" hidden>
    <header class="sp-width setup-instructions-intro">
      <a class="ways-compare" href="#setup-title">${arrow}Compare options</a>
      <h2 id="steps-title" tabindex="-1"></h2>
      <p id="steps-intro"></p>
    </header>
    <div data-steps="web" hidden>
      <div class="sp-width setup-path-branch" aria-hidden="true">${branch}</div>
      ${setupWebOptionsB()}
    </div>
    <div class="sp-width" data-steps="connection" hidden>
      <div class="setup-path-branch ways-merge" aria-hidden="true">${branch}</div>
      <section class="ways-connect" aria-labelledby="ways-connect-title">
        <span class="ways-connect-icon" aria-hidden="true">${setupChoiceIcons.extension}</span>
        <div>
          <h3 id="ways-connect-title">Connect the extension.</h3>
          <p>In the Villow app, go to <strong>Settings → Extension</strong>.</p>
        </div>
      </section>
    </div>
    <div class="sp-width setup-extension sg-standalone" data-steps="extension" hidden>
      ${extensionGuideB('standalone')}
    </div>
  </section>`;
}

// One quiet invitation to the shared app and extension examples.
function invitation(preset) {
  const [title,description,action] = {
    x:['Still deciding?', 'Compare the app and extension with interactive examples.', 'See Villow in action'],
    aa:['Still deciding?', '', 'See Villow in action'],
    ab:['Still deciding?', 'Explore viewing stats and see how YouTube limits work.', 'Try the examples'],
    ac:['Want a closer look?', 'Try the app and extension without installing anything.', 'Explore viewing habits'],
  }[preset];
  const prompt = preset === 'x'
    ? `<p><strong>${title}</strong> ${description}</p>`
    : `<div>
      <h2>${title}</h2>${description ? `
      <p>${description}</p>` : ''}
    </div>`;
  return `<aside class="ways-invite" id="setup-habits" data-invite="${preset}" aria-label="Preview Villow">
    ${prompt}
    <a class="setup-habits" href="time-u.html">${action} ${arrow}</a>
  </aside>`;
}

export function setupChoices(preset) {
  return `<section class="sp-width ways" data-chooser="x" aria-labelledby="setup-title">
    <div class="ways-intro"><h1 id="setup-title" tabindex="-1">Three ways to use Villow.</h1></div>
    ${comparisonTable(preset)}
  </section>
  <div class="ways-end">
    ${inlineSetup()}
    ${invitation(preset)}
  </div>`;
}
