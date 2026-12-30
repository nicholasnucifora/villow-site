import {setupChoiceIcons} from './setup-choice-icons.mjs';
import {setupWebOptionsB} from './setup-web-options-b.mjs';
import {extensionGuideB,extensionStoryB} from './setup-extension-guide-b.mjs';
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

// Use the same setup components as the standalone guide. The table is the
// only place a visitor needs to choose a product on this page.
function inlineSetup() {
  return `<section id="setup-steps" class="ways-steps setup-b-preview" aria-labelledby="steps-title" hidden>
    <header class="sp-width setup-instructions-intro">
      <a class="ways-compare" href="#setup-title">${arrow}Compare options</a>
      <h2 id="steps-title" tabindex="-1"></h2>
      <p id="steps-intro"></p>
    </header>
    <div data-steps="web" hidden>
      <div class="sp-width setup-path-branch" aria-hidden="true">
        <svg viewBox="0 0 1090 72" preserveAspectRatio="none" fill="none"><path d="M545 0v14M545 14C545 42 266 34 266 72M545 14C545 42 824 34 824 72"/></svg>
      </div>
      ${setupWebOptionsB()}
    </div>
    <div class="sp-width setup-connected-instructions" data-steps="connection" hidden>
      <details class="setup-connection-details">
        <summary><span class="setup-connection-copy"><strong>Next, connect the extension.</strong>
          <span>Villow will walk you through it once your app is ready. <span class="setup-connection-link">Preview the steps</span></span>
        </span></summary>
        <div class="sg-connected-layout">${extensionStoryB()}${extensionGuideB('connected',true)}</div>
      </details>
    </div>
    <div class="sp-width setup-extension sg-standalone" data-steps="extension" hidden>
      ${extensionGuideB('standalone')}
    </div>
  </section>`;
}

// A preview of the two controls visitors can explore on the next page.
const previewArt = `<svg class="habits-preview" viewBox="0 0 198 118" width="198" height="118" aria-hidden="true" fill="none" stroke-linecap="round">
  <g transform="translate(9 16) rotate(-8 59 43)">
    <rect y="4" width="119" height="87" rx="14" fill="#adc1ab"/>
    <rect width="119" height="87" rx="14" fill="#fffef8" stroke="#9eb69b" stroke-width="1.5"/>
    <path d="M15 16h35" stroke="#355e4f" stroke-width="5"/>
    <path d="M16 30h87M16 49h87M16 68h87" stroke="#d7e3d6" stroke-width="1.3" stroke-dasharray="3 3"/>
    <path d="M19 68V52m14 16V36m14 32V46m14 22V57m14 11V42m14 26V31m14 37V51" stroke="#70b69b" stroke-width="8"/>
    <path d="M33 68V53m28 15v-5m28 5V50" stroke="#ffc379" stroke-width="8"/>
  </g>
  <g transform="translate(92 51) rotate(7 48 27)">
    <rect y="3" width="95" height="55" rx="14" fill="#193d32"/>
    <rect width="95" height="55" rx="14" fill="#295848"/>
    <circle cx="20" cy="17" r="8" stroke="#fffdf6" stroke-width="2"/>
    <path d="M20 13v4l3 1m12-1h24" stroke="#fffdf6" stroke-width="2" />
    <path d="M15 38h65" stroke="#59836f" stroke-width="6"/>
    <path d="M15 38h39" stroke="#acd8b0" stroke-width="6"/>
    <circle cx="54" cy="38" r="7" fill="#ffc379" stroke="#295848" stroke-width="1.5"/>
  </g>
</svg>`;

function invitation(preset) {
  const action = `<span class="habits-action">Explore viewing habits ${arrow}</span>`;
  const link = `<a class="setup-habits" href="time-u.html">${action}</a>`;
  const designs = {
    n:`<div><h2>Still unsure?</h2><p>Try the app and extension with sample data.</p></div>${link}`,
    t:`<a class="setup-habits" href="time-u.html">
      <svg class="habits-compass" viewBox="0 0 52 52" width="52" height="52" aria-hidden="true" fill="none">
        <circle cx="26" cy="26" r="23" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
        <path d="M26 4v5m0 34v5M4 26h5m34 0h5" stroke="currentColor" stroke-width="2"/>
        <path d="M38 13 30 30 13 39l8-17Z" fill="#f79358" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="m13 39 8-17 9 8Z" fill="currentColor"/><circle cx="26" cy="26" r="2.5" fill="#fffaf0"/>
      </svg>
      <span><strong>Explore viewing habits</strong><small>Try it with sample data.</small></span>${arrow}
    </a>`,
    u:`<a class="setup-habits" href="time-u.html"><span>Still unsure?</span>${action}</a>`,
    x:`${previewArt}<div><h2>See Villow in action.</h2><p>Check watch time in the app or try setting a limit on YouTube.</p>${link}</div>`,
  };
  return `<aside class="ways-invite" id="setup-habits" data-invite="${preset}" aria-label="Preview Villow">${designs[preset]}</aside>`;
}

export function setupChoices(preset) {
  return `<section class="sp-width ways" data-chooser="${preset}" aria-labelledby="setup-title">
    <div class="ways-intro"><h1 id="setup-title" tabindex="-1">Three ways to use Villow.</h1></div>
    ${comparisonTable(preset)}
  </section>
  <div class="ways-end">
    ${inlineSetup()}
    ${invitation(preset)}
  </div>`;
}
