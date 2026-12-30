import {explorer} from './time-journey.mjs';
import {habitsInvitation,habitsLayout} from './time-layouts.mjs';
import {days, intervals} from './time-tour-days.mjs';
import {rateRecent} from './time-examples.mjs';
import {historyView,channelImage} from './time-history.mjs';

const capture = key => `assets/time-usage/tour/${key}.png`;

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
        <figcaption><img width="40" height="40" alt="" data-still="${channelImage(name)}">${name}</figcaption>
        <strong>${title}</strong><p>${why}</p>
        <dl>${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      </figure>`).join('')}
    </div>
  </div>`;
}
export function timeTourBody() {
  return `<div class="tt-tour tj-journey habits" data-layout="u">
    ${screens()}${descriptions()}${habitsLayout({
      chart:guide=>explorer(board,guide),
      history:(guide,trends)=>historyView(true,guide,true,trends),
      rate:rateRecent(),advice:advice(),
    })}
  </div>${habitsInvitation()}`;
}
