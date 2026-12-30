import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {recentDays,dayCard,names,origins,dayLabel,duration} from './time-diary.js';
import {channels} from './time-examples.mjs';
import {shortcut} from './time-journey.mjs';

// Existing local artwork for fictional videos. The active minutes and
// verdict always come from the same visit as the Timeline.
const clips={
  'Fern & Pot':['Growing herbs on a windowsill','c-thumb-garden'],
  'City Rambles':['The scenic route home','home-dog-ride'],
  'Curious Machines':['How a bicycle changes gears','home-ride'],
  'Tidepool Journal':['At the water’s edge','o-coastal-closing'],
  'The Long Trail':['The summit trail at sunrise','c-thumb-mountain'],
  'Supper Club Studio':['Fresh pasta for two','c-thumb-pasta'],
  'The Quiet Lab':['What a quiet room sounds like','i-thumb-rest'],
  'Kitchen Table':['A quiet morning at the kitchen table','f-room-for-your-day'],
  'Wild Onion':['Growing herbs for the kitchen','v-watcher-gardener-v1'],
  'Paper Kites':['On the wind','home-hillside'],
  'Across the Ridge':['A day above the clouds','extension-calm-hills'],
  'Through the Pines':['A trail dog’s day off','p-video-dog'],
  'River Post':['The light on the river','home-afterglow'],
  'Handmade at Home':['A shelf for a small space','h-thumb-shelf'],
  'Canopy Workshop':['Throwing a bowl on the wheel','p-video-pottery'],
  'Folding Chair':['Sketching by the pond','home-pond'],
  'Quiet Pixels':['Animating a sleepy cat','i-cinema-cat-clip'],
  'Porch Sessions':['An acoustic set at home','r-video-comedy-v2'],
  'Saturday Sketches':['Drawing a curious puppy','q-video-dog-v1'],
  'Crumb Kitchen':['Who stole the baguette?','r-video-mischief-v1'],
  'Small Orbit Films':['A Sunday well spent','q-video-rest-v1'],
  'Harbour Notes':['Last light over the harbour','o-evening-water'],
  'After Rain':['Rain on the window','i-thumb-rain'],
};
// Generate one compact copy per illustration, shared by every appearance
// of a channel. Hidden tabs can open without fetching the full-size originals.
export const channelImage=name=>clips[name][1];
const portraits=(await Promise.all(Object.entries(clips).map(async ([name,[,image]])=>{
  const original=await readFile(new URL(`assets/${image}.webp`,import.meta.url));
  const bytes=image.includes('-thumb-') ? original
    : await sharp(original).resize(360,202,{fit:'cover',withoutEnlargement:true}).webp({quality:84}).toBuffer();
  return `<img alt="" data-still="${image}" data-channel="${name}" src="data:image/webp;base64,${bytes.toString('base64')}">`;
}))).join('');

function videoList(){
  const options=labels=>labels.map(value=>`<option>${value}</option>`).join('');
  const videos=recentDays(30).reverse().flatMap(({date,events})=>events.filter(e=>e.source<6).reverse().map(event=>({date,...event})));
  const episodes=new Map();
  for(const video of videos.slice().reverse()){
    video.number=(episodes.get(video.channel)||0)+1;
    episodes.set(video.channel,video.number);
  }
  return `<div class="vh-filter"><b>Recent videos</b>
    <select aria-label="Filter by rating" data-filter="rating"><option value="">All ratings</option>${options(names)}</select>
    <select aria-label="Filter by source" data-filter="source"><option value="">All sources</option>${options(origins.slice(0,6).map(o=>o[1]))}</select>
  </div>
  ${videos.map(({date,time,minutes,channel,watched,rating,source,number})=>{
    const [title,thumb]=clips[channel];
    return `<article data-visit="${date}/${time}" data-channel="${channel}" data-video-date="${date}" data-rating="${names[rating]}" data-source="${origins[source][1]}">
      <img data-still="${thumb}" width="238" height="134" alt="">
      <div><small>${dayLabel(date)}</small><strong>${title}${episodes.get(channel)>1?' · Part '+number:''}</strong><span>${channel}</span>
      <small>${duration(minutes)} watched · ${watched}% of it watched · ${origins[source][1]}</small></div>
      <span class="vh-verdict" data-answer-label="${rating}">${names[rating]}</span>
    </article>`;
  }).join('')}
  <div role="status" class="vh-empty" hidden>No recent videos match these filters.</div>
  <button type="button" class="vh-more">Show more videos</button>`;
}
function arrow(side,label){
  return `<button type="button" class="vh-arrow" data-advance="${side}" aria-label="${label}"${side<0?' hidden':''}>
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M7 5L12 10L7 15" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/></svg></button>`;
}
const historyTabs=[
  ['timeline','Timeline','Pick a day to see how short visits added up. Hover over a visit or tap it to see what you watched and how you rated it.'],
  ['videos','Videos','Find a video you remember by its source or rating. See how far you got and whether it felt worth your time.'],
  ['channels','Channels &amp; sources','Which channels earn your time? Sort by minutes watched, ratings or skips to see what you might want more or less of.'],
];
export function historyView(explore=false,guide=null,tablesOnly=false,trends=''){
  const views=trends?[...historyTabs,['trends','Trends','Compare daily watch time and ratings.']]:historyTabs;
  const range=`<select data-history-range aria-label="${tablesOnly?'Channels and sources':'Viewing history'} range"><option value="7">Past week</option><option value="14" selected>Past fortnight</option><option value="30">Past 30 days</option></select>`;
  const days=recentDays(14);
  return `<div class="tt-history vh" id="viewing-history" tabindex="-1">
    <div class="vh-head">
      ${explore?'':'<strong>Viewing history</strong><span>Explore when, what and where you watched.</span><div class="vh-top">'}
      <nav aria-label="Viewing history views"${explore?' class="tj-index"':''}>
        ${views.map(([id,name,hint],i)=>`<button type="button"${id==='trends'?' id="trends"':''} aria-pressed="${i===0}" data-history-help="${hint}" data-view-tab="${i}">${explore?shortcut(id):''}${name}</button>`).join('')}
      </nav>
      ${explore?`<div class="vh-top">${guide??`<p aria-live="polite">${historyTabs[0][2]}</p>`}`:''}
      ${tablesOnly?'':range}</div>
    </div>
    <div data-view-panel="0">
      <div class="vh-carousel">
        <div class="vh-days" role="group" aria-label="Days in viewing history">${[...days].reverse().map(dayCard).join('')}</div>
        ${arrow(-1,'Show newer days')}${arrow(1,'Show older days')}
      </div>
      <div class="tt-history-view"></div>
    </div>
    <div data-view-panel="1" hidden data-page-size="${explore?4:10}">${videoList()}</div>
    <div data-view-panel="2" id="channels" hidden>${channels('Sources',tablesOnly?range:'')}${channels()}</div>
    ${trends?`<div data-view-panel="3" hidden>${trends}</div>`:''}
    <template data-portraits>${portraits}</template>
    <span class="tt-sr" role="status"></span>
  </div>`;
}
