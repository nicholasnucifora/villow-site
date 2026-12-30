import {historyRows} from './time-history.js';
import {recentDays} from './time-diary.js';
import {creators, minutes, sum, origin, sources, sourceColors, verdicts, ratings, ratingColors, periods, recent} from './time-sample.mjs';

// Fictional channels for the local tour. Minutes mirror the guest diary.
// Lower-volume rows can lead when sorting on ratings or skips.
const channelStats = [
  ['Fern & Pot',47,73,67,40],
  ['City Rambles',42,82,50,20],
  ['Curious Machines',38,94,100,14],
  ['Tidepool Journal',28,68,33,51],
  ['The Long Trail',24,71,75,23],
  ['Supper Club Studio',19,85,50,9],
  ['The Quiet Lab',19,62,60,72],
  ['Kitchen Table',14,84,83,16],
  ['Wild Onion',11,97,100,6],
  ['Paper Kites',12,56,25,67],
  ['Across the Ridge',10,73,50,35],
  ['Through the Pines',10,48,0,78],
  ['River Post',8,80,80,44],
  ['Handmade at Home',7,96,100,3],
  ['Canopy Workshop',6,52,33,82],
  ['Folding Chair',5,59,20,65],
  ['Quiet Pixels',5,86,75,34],
  ['Porch Sessions',4,92,100,4],
  ['Saturday Sketches',5,76,50,61],
  ['Crumb Kitchen',4,67,60,40],
  ['Small Orbit Films',3,48,25,85],
  ['Harbour Notes',2,39,0,89],
  ['After Rain',1,42,0,70],
];
function channelRows(rows) {
  return rows.map(([name,...values],i)=>({
    name,values,color:creators[i%creators.length][2],
    initials:name.split(' ').filter(word=>word.length>3).slice(0,2).map(word=>word[0]).join(''),
  })).sort((a,b)=>b.values[0]-a.values[0]);
}

export function channels(kind='Channels',control='') {
  const isChannels=kind==='Channels';
  const titles = [isChannels?'Time watched':'Time spent','Avg. watched','Rated worth it','Skipped (%)'];
  return `<div class="tu-channels">
    <table>
      <caption>${control?`<div class="vh-source-line">${kind}${control}</div>`:`${kind} <span>Past fortnight</span>`}</caption>
      <thead><tr><th scope="col">${isChannels?'Channel':'Source'}</th>${titles.map((name,i)=>`<th scope="col"${i===0?' aria-sort="descending"':''}><button type="button" data-column="${i}">${name}</button></th>`).join('')}</tr></thead>
      <tbody>${!isChannels?historyRows(recentDays(14),titles):channelRows(channelStats).map(({name,initials,color,values})=>`<tr>
        <th scope="row"><span style="background:${color}" aria-hidden="true">${initials}</span>${name}</th>
        ${values.map((value,i)=>`<td data-value="${value}" data-label="${titles[i]}">${i ? value+'%' : minutes(value)}</td>`).join('')}
      </tr>`).join('')}</tbody>
    </table>
    ${isChannels?`<button type="button" data-all-channels aria-expanded="false">Show all ${channelStats.length} channels</button>`:''}
  </div>`;
}

export function activity(kind) {
  const byRating = kind==='ratings';
  const data = byRating ? ratings : origin;
  const names = byRating ? verdicts : sources;
  const colors = byRating ? ratingColors : sourceColors;
  const label = byRating ? 'Ratings' : 'Sources';
  return `<div class="tu-mix">
    <div class="tu-mix-heading"><strong>${label}</strong><span>Daily average per fortnight</span></div>
    <div class="tu-mix-body">
      <div class="tu-stack-plot">
        ${[40,30,20,10,0].map(n=>`<span class="tu-gridline" style="bottom:${n*2.5}%" aria-hidden="true">${n}m</span>`).join('')}
        ${data.map((values,i)=>`<button type="button" aria-pressed="${i===3}" data-period="${i}" aria-label="${periods[i]}, ${minutes(sum(values))} per day. ${values.map((v,k)=>names[k]+' '+minutes(v)).join(', ')}">
          <span class="tu-stack" style="height:${sum(values)*2.5}%">${values.map((value,k)=>`<i style="height:${value/sum(values)*100}%;background:${colors[k]}"></i>`).join('')}</span>
          <span class="tu-period">${periods[i]}</span>
        </button>`).join('')}
      </div>
      <div class="tu-mix-key" aria-live="polite">
        ${data.map((values,i)=>`<div data-key="${i}"${i===3?'':' hidden'}>
          <strong>${periods[i]} <b>${minutes(sum(values))}</b></strong>
          ${names.map((name,k)=>`<span><i style="background:${colors[k]}"></i>${name}<b>${minutes(values[k])}</b></span>`).join('')}
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function arrowKey(direction){
  return `<i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path transform="rotate(${direction+90} 12 12)" d="M12 19V5m-6 6 6-6 6 6"/></svg></i>`;
}

export function rateRecent() {
  return `<div class="tu-rate">
    <div class="tu-rate-heading"><strong>Rate recent</strong><span class="tu-position">1 of ${recent.length}</span></div>
    <div class="tu-deck" aria-live="polite">
      ${recent.map(([title,image,id],i)=>`<div class="tu-clip"${i?' hidden':''}>
        <img data-still="c-thumb-${image}" width="536" height="300" draggable="false" alt="">
        <strong>${title}</strong><span>${creators[id][0]}</span>
      </div>`).join('')}
      <div class="tu-rated" hidden><strong>You’re caught up</strong><span>Your choices stay on this page.</span></div>
    </div>
    <div class="tu-rate-question"><span class="tu-prompt">Was it worth your time?</span><button type="button" data-undo disabled>${arrowKey(-90)}Undo</button></div>
    <div class="tu-answers">
      ${[1,2,0].map(key=>`<button type="button" data-answer="${key}">${arrowKey([0,180,90][key])}${verdicts[key]}</button>`).join('')}
    </div>
    <button type="button" data-replay hidden>Try again</button>
  </div>`;
}

// A–C retain their guest captures except where real creators, keyboard hints
// or empty example fields would appear. Those samples are shared with the other layouts.
export const examples = {channels, ratings:()=>activity('ratings'), recent:rateRecent};
