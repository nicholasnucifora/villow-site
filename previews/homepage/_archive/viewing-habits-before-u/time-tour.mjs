import {journey,explorer,reading} from './time-journey.mjs';
import {habitsInvitation,habitsLayout,topicLayouts} from './time-layouts.mjs';
export {topicLayouts};
import {days, intervals} from './time-tour-days.mjs';
import {rateRecent} from './time-examples.mjs';
import {historyView,channelImage} from './time-history.mjs';
export {historyView};
import {timeEnding} from './time-page.mjs';

const capture = key => `assets/time-usage/tour/${key}.png`;
const trend = key => `<img width="522" height="236" src="${capture(key)}" alt="${key==='average'
  ? 'Average time spent per day falls from about an hour to half an hour.'
  : 'Percentage of videos rated worth it rises from about 40% to over 80% after an early dip.'}">`;

// Heights of the 378px-wide guest screens. On phones the key sits below
// the chart, so the number of rows affects the whole screen's aspect ratio.
const mobileHeights = {
  daily:769, hours:769, week:757, sources:753, ratings:595,
};
[715,847,715,583,887,803,715,759,715,759,843,799,803,671].forEach((h,i)=>mobileHeights['day-'+(i+8)]=h);
for (let i=0;i<4;i++) {
  mobileHeights['sources-'+i]=912;
  mobileHeights['ratings-'+i]=701;
}
for (let mask=0; mask<16; mask++) {
  const count=mask.toString(2).replaceAll('0','').length;
  mobileHeights['group-set-'+mask]=[588,646,701,756,811][count];
  mobileHeights['members-set-'+mask]=[609,719,774,829,884][count];
}

// A single inert catalogue per page. The site build rewrites the local paths.
// Only the visible state and requested alternatives are fetched.
export function screens() {
  const pairs = ['daily','sources','ratings',...days.map(d=>'day-'+d.date)];
  for (const kind of ['group','members']) {
    for (let i=0;i<16;i++) pairs.push(kind+'-set-'+i);
  }
  const files = [...pairs.flatMap(key=>[key,key+'-side']),'hours','week',
    ...[0,1,2,3].flatMap(i=>['sources-'+i,'ratings-'+i])];
  return `<template id="tt-captures">
    ${Object.entries(mobileHeights).map(([key,height])=>`<img data-key="small-${key}" src="${capture('small-'+key)}" width="378" height="${height}" alt="">`).join('')}
    ${files.map(key=>`<img data-key="${key}" src="${capture(key)}" alt="">`).join('')}
    ${days.map(({date,time,label,detail,desktop,phone})=>`<picture data-date="${date}" data-label="${label}, ${time}" data-intervals='${JSON.stringify(intervals[date])}' data-desktop="${desktop}" data-phone="${phone}">
      <source media="(max-width: 700px)" srcset="${capture('phone-'+date)}" width="445" height="${phone[0]}">
      <img src="${capture('history-'+date)}" width="1068" height="${desktop[0]}" alt="${label}, ${time}. ${detail}">
    </picture>`).join('')}
  </template>`;
}

const captions = {
  daily:'Choose a bar to see the channels you watched that day and how you rated the time. The green line shows your daily limit.',
  hours:'Drag across the chart to add a watch-free time. Choose Day of week to see which days have the highest average.',
  week:'Hover over a day to see its average and limit. Choose the bar to adjust that weekday in Daily limits.',
  sources:'Choose a fortnight to see where videos came from. Select Sources to switch to Ratings.',
  ratings:'Each colour counts minutes. A long video carries more weight here than a short one. Choose a fortnight for the breakdown.',
  group:'Group total adds up everyone’s time. Switch to Members to compare your own line with friends and the group average.',
  members:'Use the eyes beside each name to hide or restore a line. The selected average follows the people you can see.',
};

export function board(mode, day) {
  const main = day ? 'day-'+day : mode==='group' || mode==='members' ? mode+'-set-15' : mode;
  const side = ['hours','week'].includes(mode) ? 'daily' : main;
  return `<div class="tt-board" data-mode="${mode}" data-day="${day||''}">
    <p class="tt-caption" aria-live="polite">${captions[mode]}</p>
    <div class="tt-pair">
      <div class="tt-chart"><picture><source media="(max-width: 850px)" srcset="${capture('small-'+main)}" width="378" height="${mobileHeights[main]}"><img src="${capture(main)}" width="692" height="560" loading="lazy" alt="${captions[mode]}"></picture></div>
      <div class="tt-side"><img src="${capture(side+'-side')}" width="352" height="560" loading="lazy" alt="${side==='daily'?'Daily limits by weekday':'Chart details'}"></div>
    </div>
    <span class="tt-sr" role="status"></span>
  </div>`;
}


const labels = {
  daily:'Daily use', hours:'Time of day', week:'Day of week',
  sources:'Sources', ratings:'Ratings', group:'Group total', members:'Members',
};
export const descriptions = () => `<template id="tt-descriptions">${Object.keys(captions).map(k=>`<span data-mode="${k}" data-name="${labels[k]}">${captions[k]}</span>`).join('')}</template>`;

const worth = 'This line follows the last 30 yes or no ratings in watch order. A day without a rating doesn’t add a point.';
function opening(preset) {
  if (preset==='h') return `<section class="tt-opening tt-story" id="trends">
    <div><span class="tt-label">Time usage</span>
      <h1>Watching less.<br>Enjoying <em>more?</em></h1>
      <p>The daily average here falls from about an hour to half an hour. The share of videos rated “Worth it” goes up.</p>
      <p>Villow tracks the two separately. One line follows the last 30 days. The other follows the last 30 videos rated “Worth it” or “Not worth it”, in the order you watched them.</p>
    </div>
    <div class="tt-stack">${trend('average')}${trend('worth')}</div>
  </section>`;
  if (preset==='i') return `<section class="tt-opening tt-switch" id="trends">
    <h1>Was it time <em>well spent?</em></h1>
    <div class="tt-switch-body">
      <div><span class="tt-label">Time usage</span>
        <button type="button" aria-pressed="true" data-trend="average">How much did I watch?</button>
        <p>Here, the daily average falls from an hour to half an hour. Each point covers the previous 30 days.</p>
        <button type="button" aria-pressed="false" data-trend="worth">Was it worth watching?</button>
        <p>More videos earned a “Worth it” as time went on. This line follows the last 30 yes or no ratings in watch order.</p>
      </div>
      <div class="tt-trend-view">${trend('average')}${trend('worth')}</div>
    </div>
  </section>`;
  return `<section class="tt-opening tt-note" id="trends">
    <div class="tt-title"><span class="tt-label">Time usage</span><h1>An hour became<br><em>half an hour.</em></h1>
      <p>And more of what was left felt worth watching.</p></div>
    <div class="tt-columns">
      <figure>${trend('average')}<figcaption>Each point averages the previous 30 days. That makes a gradual change easier to spot.</figcaption></figure>
      <figure>${trend('worth')}<figcaption>${worth}</figcaption></figure>
    </div>
  </section>`;
}

function chapter(id,title,content) {
  return `<section id="${id}" class="tt-chapter"><h2>${title}</h2>${content}</section>`;
}
function history(explore=false) {
  if(explore)return '<section id="history" class="tt-chapter"><span class="tt-label">Viewing history</span><h2>Where did those minutes go?</h2>'+historyView(true)+'</section>';
  return chapter('history','Where did those minutes go?',`<p>Pick a day to see each visit and the breaks in between. Find a video you remember, or sort your channels by time watched, ratings and skips.</p>
    ${historyView()}`);
}
// Independent, fictional examples of Villow's four channel adjustments.
const suggestions=[
  {label:'Unsubscribe',name:'Paper Kites',title:'Unsubscribe from this channel',
    why:'You skip most uploads and rarely rate the rest “Worth it”.',
    facts:[['Videos skipped','40 of 60'],['Videos rated “Worth it”','5 of 20']]},
  {label:'Schedule',name:'Harbour Notes',title:'Get new videos on a schedule',
    why:'You enjoy this channel. Catch up on the days you choose.',
    facts:[['Uploads per week','About 12'],['Videos rated “Worth it”','17 of 20']]},
  {label:'Length',name:'Curious Machines',title:'Show only videos 10–60 minutes long',
    why:'You tend to skip shorter and longer videos.',
    facts:[['Watched videos in this range','14 of 16'],['Skipped videos outside this range','19 of 21']]},
  {label:'Daily limit',name:'The Long Trail',title:'Set a daily limit for this channel',
    why:'This channel alone can use up your one-hour daily limit.',
    facts:[['Average across all days','12 min'],['Average on days with at least 10 minutes','1 hr 24 min']]},
];
function advice(){
  return `<div class="tj-advice" role="region" aria-label="Suggested adjustment examples" aria-roledescription="carousel">
    <div class="tj-choices" role="group" aria-label="Choose an example">
      ${suggestions.map(({label},i)=>`<button type="button" data-choice-index="${i}" aria-controls="tj-example-${i}" aria-pressed="${i===0}">${label}</button>`).join('')}
      <button type="button" data-pause-examples aria-label="Pause examples" hidden></button>
    </div>
    <div class="tj-cards" aria-live="off">
      ${suggestions.map(({name,title,why,facts},i)=>`<figure id="tj-example-${i}" aria-hidden="${i!==0}">
        <figcaption><img width="40" height="40" loading="lazy" alt="" src="assets/${channelImage(name)}">${name}</figcaption>
        <strong>${title}</strong><p>${why}</p>
        <dl>${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      </figure>`).join('')}
    </div>
  </div>`;
}
function reflection(preset) {
  if(preset==='k')return `<section class="tt-chapter tt-review" id="rate-recent">
    <div><span class="tt-label">Rate recent</span>
      <h2>Was it worth watching?</h2>
      <p>Left a few videos unrated? Swipe through them in Rate recent, or choose an answer below the video.</p>
    </div>
    ${rateRecent()}
    <div class="tj-response">
      <div><span class="tt-label">Suggested adjustments</span>
        <h3>What do your ratings tell you?</h3>
        <p>Villow uses what you watch, skip and rate to suggest changes to your feed and limits. You decide which ones to make.</p>
      </div>
      ${advice()}
    </div></section>`;
  return `<section class="tt-chapter tt-review" id="rate-recent">
    <div><span class="tt-label">Rate recent</span><h2>Missed a few?</h2>
    <p>Go back through videos you haven’t rated. Swipe left or right, or pick an answer below the video.</p>
    <p>Often skip a channel’s uploads? Villow can suggest showing fewer of them. You choose which suggested adjustments to make.</p></div>
    ${rateRecent()}</section>`;
}

const steps = [
  ['daily','Choose a day','What did nearly seven hours on Saturday look like? Select a bar for that day’s channels and ratings. Timeline takes you to the individual visits.'],
  ['hours','Find a pattern','Look for the afternoon peak. Day of week shows which days you might want to plan differently.'],
  ['sources','Follow a recommendation','Friends take the lead in the second fortnight. Choose a column to see the minutes behind it.'],
  ['ratings','Count the minutes','A two-minute clip and a half-hour film each get one vote. Here you see the time behind those votes.'],
  ['group','Check in with friends','See how the group is doing together. In Members you can pick whose lines to follow.'],
];
function walkthrough() {
  return `<section id="daily-use" class="tt-walk">
    <h2>Inside Time usage</h2>
    <div class="tt-walk-body">
      <div class="tt-stage">${board('daily',19)}</div>
      <div class="tt-steps">${steps.map(([mode,title,body],i)=>`<div class="tt-step">
        <button type="button" data-step="${mode}" aria-pressed="${i===0}"><span>0${i+1}</span>${title}</button>
        <p>${body}</p></div>`).join('')}</div>
    </div>
  </section>`;
}

export function timeTourBody(preset) {
  const topics = topicLayouts.includes(preset);
  if(topics||['m','r','s','t'].includes(preset)) return `<div class="tt-tour tj-journey habits" data-layout="${preset}">
    ${screens()}${descriptions()}${habitsLayout(preset,{
      trends:reading(trend),chart:guide=>explorer(board,false,guide,topics),history:(guide,extra)=>historyView(true,guide,topics,extra),
      rate:rateRecent(),advice:advice(),reflection:()=>reflection('k'),
    })}
  </div>${topics?habitsInvitation():timeEnding()}`;
  if(preset==='k'||preset==='l')return `<div class="tt-tour tj-journey">
    ${screens()}${descriptions()}${journey(preset,board,trend)}
    ${history(preset==='k')}${reflection(preset)}
  </div>${timeEnding()}`;
  const long = preset==='h';
  const first = long ? chapter('daily-use','Start with a day.',board('daily')) :
    preset==='i' ? chapter('daily-use','Explore Time usage',board('daily',19)) : walkthrough();
  return `<div class="tt-tour">${screens()}${descriptions()}${opening(preset)}
    ${first}
    ${history()}
    ${long ? chapter('when-you-watch','When do you watch?',board('hours'))+
      chapter('activity-mix','What filled that time?',board('sources')):''}
    ${reflection()}
    ${long ? chapter('group-usage','How’s the group doing?',board('group')):''}
  </div>${timeEnding()}`;
}
