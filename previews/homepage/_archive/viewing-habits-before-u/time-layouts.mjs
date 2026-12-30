import {shortcut} from './time-journey.mjs';
import {viewCopy} from './time-guide-copy.js';
import {extensionExamples} from './time-extension.mjs';
import {chapters,capture} from './time-page.mjs';

export const topicLayouts = ['q','u','v'];

const rateCopy = 'Swipe or choose an answer in Rate recent to catch up on videos you left unrated.';
const adviceCopy = 'Villow looks at what you skip, watch and rate. Each suggestion shows why it came up. You decide what changes.';
const trendsCopy = 'See how your daily average changes and how often you rate a video worth watching.';
const arrow = `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const topics=[
  ['daily-use','Time usage','daily','Limits, sources and friends'],
  ['history','Viewing history','timeline','Videos and channels'],
  ['rate-recent','Ratings & suggestions','ratings','Shape your feed'],
];

function together({rate,advice}){
  return `<div class="hb-pair tt-review">
    <div><h2>Was it worth watching?</h2><p>${rateCopy}</p>${rate}</div>
    <div><h2>What could change?</h2><p>${adviceCopy}</p>${advice}</div>
  </div>`;
}

function guide(key,preset){
  if(preset==='m')return null;
  const [heading,body]=viewCopy[key];
  return `<header class="hb-guide">
    <div aria-live="polite" aria-atomic="true"><h2>${heading}</h2><p>${body}</p></div>
    ${preset==='r'?`<div class="hb-path">
      <button type="button" data-back disabled aria-label="Previous view">${arrow}</button>
      <span data-progress></span>
      <button type="button" data-forward><span>Sources</span>${arrow}</button>
    </div>`:''}
    ${preset==='t'?`<button type="button" data-try="${key}" hidden></button>`:''}
  </header>`;
}

// R gives the original chart and history shortcuts one shared place in
// the interface. Without scripting those shortcuts stay with their panels.
function pathHeader(){
  return `<div class="hb-route">
    <div class="hb-stops" role="group" aria-label="Viewing habits">
      <button type="button" data-review>${shortcut('review')}Rate &amp; adjust</button>
    </div>
    ${guide('daily','r')}
  </div>`;
}

// Use the same two app captures as Panorama. Their rolling windows are different.
function trendPair(){
  const [average] = chapters.find(chapter=>chapter.id==='trends').views;
  return `<div class="hb-plots">
    <figure>${capture(average,false)}
      <figcaption>Each point shows your <strong>average daily watch time</strong> over the 30 days ending on that date.</figcaption>
    </figure>
    <figure>${capture(average.second,false)}
      <figcaption>Your <strong>Worth it percentage</strong> is based on your last 30 ratings. “Not sure” doesn’t count.</figcaption>
    </figure>
  </div>`;
}

function topicNav(subjects,preset){
  const short = {'daily-use':'Time',history:'History','rate-recent':'Ratings',extension:'YouTube'};
  const link = ([id,name,icon,help]) => {
    const title = preset==='q' && short[id]
      ? `<span class="hb-full">${name}</span><span class="hb-short">${short[id]}</span>` : name;
    return `<a href="#${id}" aria-label="${name}">${shortcut(icon)}<span>${title}<small>${help}</small></span></a>`;
  };
  const app = subjects.slice(0,-1);
  if(preset==='u')return `<nav class="hb-products" aria-label="Choose a product">
    <a href="#daily-use" data-product="app"><img width="20" height="22" src="assets/villow-mark-small-on-light.svg" alt="">Villow app</a>
    <a href="#extension" data-product="extension">${shortcut('extension')}YouTube extension</a>
  </nav>
  <nav class="hb-tabs" aria-label="Villow app topics">${app.map(link).join('')}</nav>`;
  const group = (title,entries) => `<div class="hb-topic-group" role="group" aria-label="${title}">
    <span aria-hidden="true">${title}</span>${entries.map(link).join('')}
  </div>`;
  return `<nav class="hb-tabs hb-grouped" aria-label="Explore viewing habits">
    ${group('Villow app',app)}${group('Extension',subjects.slice(-1))}
  </nav>`;
}

function desk(parts,preset){
  const path=preset==='r';
  const grouped=topicLayouts.includes(preset);
  const subjects=[...topics];
  const panels=[
    parts.chart(path?'':guide('daily',preset)),
    parts.history(path?'':guide('timeline',preset),preset==='u'?trendPair():''),
    path? `<div class="hb-pair tt-review"><div>${parts.rate}</div>
      <div><h2>Suggested adjustments</h2>${parts.advice}</div></div>` : together(parts),
  ];
  if(preset==='q'){
    subjects.push(['trends','Trends','trends','Time and ratings']);
    panels.push(`<section class="hb-trend-view">${guide('trends',preset)}${trendPair()}</section>`);
  }
  if(preset==='u')subjects[1]=['history','Viewing history','timeline','Videos, channels and trends'];
  if(grouped){
    subjects.push(['extension','YouTube limits','extension','Browsing and Shorts']);
    panels.push(extensionExamples());
  }
  const intro = preset==='v' ? `<header id="trends" class="hb-overview">
    <h1>Viewing habits</h1><p>See how much you watch and how often it feels worth your time.</p>
    ${trendPair()}
  </header>` : grouped ? `<header class="hb-intro">
    <h1>Viewing habits</h1>
    <p>Explore your watch time and ratings in the Villow app, or try the extension’s limits on YouTube.</p>
  </header>` : `<header id="trends" class="hb-intro">
    <h1>Viewing habits</h1><p>${trendsCopy}</p>${parts.trends}
  </header>`;
  return `${intro}
  <div class="hb-desk" id="explore">
    ${path?pathHeader():grouped?topicNav(subjects,preset):`<nav class="hb-tabs" aria-label="Explore viewing habits">
      ${subjects.map(([id,name,icon])=>`<a href="#${id}">${shortcut(icon)}<span>${name}</span></a>`).join('')}
    </nav>`}
    ${subjects.map(([id,name],i)=>{
      const [next,label]=subjects[(i+1)%subjects.length];
      return `<div class="hb-page" data-sheet="${id}" ${i?`id="${id}"`:''} role="region" aria-label="${name}">
        ${panels[i]}
        ${preset==='m'?`<div class="hb-turn"><span>${i+1} of 3</span><a class="hb-link" href="#${next}">${i===2?'Back to ':'Next · '}${label}${arrow}</a></div>`:''}
      </div>`;
    }).join('')}
  </div>`;
}

function scrollPage(parts,preset){
  const glance=preset==='s';
  return `<header id="trends" class="hb-welcome">
    <h1>${glance?'Viewing habits':'Where does <em>your time</em> go?'}</h1>
    <p>${glance?'See how much time you spend watching, how often it feels worth it and what you might want to change.':trendsCopy}</p>
    ${parts.trends}
  </header>
  ${glance?`<nav class="hb-contents" aria-label="Viewing habits sections">
    ${topics.map(([id,label,icon])=>`<a href="#${id}">${shortcut(icon)}${label}</a>`).join('')}
  </nav>`:''}
  ${parts.chart(guide('daily',preset))}
  <section id="history" aria-label="Viewing history">
    ${glance?'':`<div class="hb-bridge"><h2>Viewing history</h2><p>Trace a day back to individual videos.</p></div>`}
    ${parts.history(guide('timeline',preset))}
  </section>
  ${glance?parts.reflection():`<section id="rate-recent" class="hb-finish" aria-label="Ratings and suggestions">${together(parts)}</section>`}`;
}

// Every topic leads to the same open choice of app, extension or both.
export function habitsInvitation(){
  return `<section class="hb-invitation" aria-label="Get started with Villow">
    <h2>How would <em>you</em> like to watch?</h2>
    <p>Build a feed in the Villow app, set limits on YouTube with the extension, or use both together.</p>
    <a class="sp-button" href="setup-b.html">Set up Villow ${arrow}</a>
  </section>`;
}

export function habitsLayout(preset,parts){
  return preset==='s'||preset==='t'?scrollPage(parts,preset):desk(parts,preset);
}
