import {readFileSync} from 'node:fs';
import {timePageTitle} from './site-routes.js';
import {shortcut} from './time-journey.mjs';
import {viewCopy} from './time-guide-copy.js';
import {extensionExamples} from './time-extension.mjs';

const rateCopy = 'Swipe or choose an answer in Rate recent to catch up on videos you left unrated.';
const adviceCopy = 'Villow looks at what you skip, watch and rate. Each suggestion shows why it came up. You decide what changes.';
const arrow = `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const topics=[
  ['daily-use','Time usage','daily','Limits, sources and friends'],
  ['history','Viewing history','timeline','Videos, channels and trends'],
  ['rate-recent','Ratings & suggestions','ratings','Shape your feed'],
];

function together({rate,advice}){
  return `<div class="hb-pair tt-review">
    <div><h2>Was it worth watching?</h2><p>${rateCopy}</p>${rate}</div>
    <div><h2>What could change?</h2><p>${adviceCopy}</p>${advice}</div>
  </div>`;
}

function guide(key){
  const [heading,body]=viewCopy[key];
  return `<header class="hb-guide">
    <div aria-live="polite" aria-atomic="true"><h2>${heading}</h2><p>${body}</p></div>
  </header>`;
}

// Keep the two small app captures with the page, even if Trends opens much later.
function trendPair(){
  const capture=(image,alt)=>{
    const png=readFileSync(new URL(`assets/time-usage/${image}.png`,import.meta.url),'base64');
    return `<img src="data:image/png;base64,${png}" width="1248" height="448" alt="${alt}" decoding="async">`;
  };
  return `<div class="hb-plots">
    <figure>${capture('average','Average time spent per day over time.')}
      <figcaption>Each point shows your <strong>average daily watch time</strong> over the 30 days ending on that date.</figcaption>
    </figure>
    <figure>${capture('worth','Percentage of videos rated worth it, from earlier ratings to the latest.')}
      <figcaption>Your <strong>Worth it percentage</strong> is based on your last 30 ratings. “Not sure” doesn’t count.</figcaption>
    </figure>
  </div>`;
}

function topicNav(){
  const link = ([id,name,icon,help]) =>
    `<a href="#${id}" aria-label="${name}">${shortcut(icon)}<span>${name}<small>${help}</small></span></a>`;
  return `<nav class="hb-products" aria-label="Choose a product">
    <a href="#daily-use" data-product="app"><img width="20" height="22" src="assets/villow-mark-small-on-light.svg" alt="">Villow app</a>
    <a href="#extension" data-product="extension">${shortcut('extension')}Villow extension</a>
  </nav>
  <nav class="hb-tabs" aria-label="Villow app topics">${topics.map(link).join('')}</nav>`;
}

export function habitsLayout(parts){
  const panels = [
    parts.chart(guide('daily')),
    parts.history(guide('timeline'),trendPair()),
    together(parts),
    extensionExamples(),
  ];
  const subjects = [...topics,['extension','YouTube limits']];
  return `<header class="hb-intro">
    <h1>${timePageTitle}</h1>
    <p><strong>See where your time goes</strong> and what feels worth watching. Then set your own daily limits or choose which hours to keep free.</p>
  </header>
  <div class="hb-desk" id="explore">
    ${topicNav()}
    ${subjects.map(([id,name],i)=>`<div class="hb-page" data-sheet="${id}" ${i?`id="${id}"`:''} role="region" aria-label="${name}">
        ${panels[i]}
      </div>`).join('')}
  </div>`;
}

// Every topic leads to the same open choice of app, extension or both.
export function habitsInvitation(){
  return `<section class="hb-invitation" aria-label="Get started with Villow">
    <h2>How would <em>you</em> like to watch?</h2>
    <p>The Villow app shows your watch time alongside your ratings. For limits on YouTube, you can use the extension on its own.</p>
    <a class="sp-button" href="setup-x.html">Set up Villow ${arrow}</a>
  </section>`;
}
