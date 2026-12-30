import {days, history, week, sessions, limits, minutes, sum, friends, creators, ratingColors, verdicts} from './time-sample.mjs';

function path(values, maximum) {
  return values.map((v,i) => (i ? 'L' : 'M') + (600*i/(values.length-1)).toFixed(1) + ' ' + (160-v*160/maximum).toFixed(1)).join(' ');
}
function plot(lines, label, steps=4) {
  return `<svg class="tu-lines" viewBox="0 0 600 160" preserveAspectRatio="none" role="img" aria-label="${label}">
    ${Array.from({length:steps+1},(_,i)=>`<path d="M0 ${i*160/steps}h600" vector-effect="non-scaling-stroke" stroke="currentColor" opacity=".12"/>`).join('')}
    ${lines}
  </svg>`;
}
function line(d, color, filled=true, dashed=false) {
  return `${filled ? `<path d="${d} L600 160 H0Z" fill="${color}" opacity=".11"/>`:''}
    <path d="${d}" vector-effect="non-scaling-stroke" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none"${dashed?' stroke-dasharray="5,6"':''}/>`;
}
function axis(labels) {
  return `<div class="tu-axis" aria-hidden="true">${labels.map(label=>`<span>${label}</span>`).join('')}</div>`;
}
function ticks(labels) {
  return `<div class="tu-ticks" aria-hidden="true">${labels.map(label=>`<span>${label}</span>`).join('')}</div>`;
}

export function trends() {
  // The app uses rolling windows, one in calendar days, one in watch order.
  const decisions = [1,0,1,1,0,0,1,1,1,0,1,1,0,1,1,0,0,1,1,0,1,1,1,0,0,1,0,1,1,0,
    ...sessions.filter(s=>s.rating<2).map(s=>Number(s.rating===0))];
  const rolling = values => values.slice(29).map((_,i)=>sum(values.slice(i,i+30))/30);
  const charts = [
    ['Average time spent per day', 'The 30 days up to each date.',rolling(history),45,['45m','30m','15m','0m'],['24 Nov','20 Dec'],'minutes','#23766c'],
    ['Percentage of videos rated worth it','The last 30 videos rated Worth it or Not worth it.',rolling(decisions).map(v=>v*100),100,['100%','75%','50%','25%','0%'],['Earlier','Latest'],'percent','#38765c'],
  ];
  return `<div class="tu-trends">${charts.map(([name,note,values,max,labels,ends,unit,color])=>`<figure class="tu-trend">
    <figcaption>${name}</figcaption><p>${note}</p>
    <div class="tu-coordinates">${ticks(labels)}${plot(line(path(values,max),color),`${name} moves from ${Math.round(values[0])} to ${Math.round(values.at(-1))} ${unit}.`,labels.length-1)}
    ${axis(ends)}</div>
  </figure>`).join('')}</div>`;
}

function timeLabel(hour) {
  return (hour%12 || 12)+(hour<12?' am':' pm');
}
function timeline({date,weekday,total,sessions},selected) {
  const label = week[weekday]+', '+date+' Dec';
  return `<div class="tu-day" id="history-${date}"${selected?'':' hidden'}>
    <div class="tu-day-title"><strong>${label}</strong><b>${minutes(total)}</b></div>
    <span>${Math.round(total/limits[weekday]*100)}% of the <a href="#when-you-watch" data-limit="${weekday}">${minutes(limits[weekday])} ${week[weekday]} limit</a></span>
    <div class="tu-day-track" aria-hidden="true">${sessions.map(s=>`<i style="background:${ratingColors[s.rating]};flex:${s.length}"></i>`).join('')}</div>
    <div class="tu-sessions">${sessions.map(s=>`<div class="tu-session">
      <time>${timeLabel(s.hour)}</time><div style="border-color:${ratingColors[s.rating]}"><b>${creators[s.creator][0]}</b><span>${verdicts[s.rating]}</span></div><strong>${minutes(s.length)}</strong>
    </div>`).join('')}</div>
  </div>`;
}

export function daily() {
  const active = 17;
  const limitPath = days.map(({weekday},i) => `${i?'V': 'M0 '}${60-limits[weekday]}H${i+1}`).join('');
  return `<div class="tu-days">
    <div class="tu-daily">
      <div class="tu-plot-label">Daily use <span>7 – 20 Dec</span></div>
      <div class="tu-daily-plot">
        ${[0,15,30,45,60].map(v=>`<span aria-hidden="true" class="tu-gridline" style="bottom:${v/60*100}%">${minutes(v)}</span>`).join('')}
        <svg aria-hidden="true" viewBox="0 0 14 60" preserveAspectRatio="none"><path d="${limitPath}" fill="none" stroke="#50b9a4" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
        ${days.map(({date,weekday,total})=>`<button type="button" class="tu-bar" data-date="${date}" aria-label="${week[weekday]} ${date} Dec, ${minutes(total)} of ${minutes(limits[weekday])}. Show timeline" aria-pressed="${date===active}" aria-controls="history-${date}">
          <i style="height:${total/60*100}%"></i><span>${date}</span>
        </button>`).join('')}
      </div>
      <div class="tu-daily-legend"><span>Time spent</span><span>Daily limit</span></div>
    </div>
    <div class="tu-history">
      <div class="tu-history-label">Viewing history <span aria-hidden="true">/</span> Timeline</div>
      <div aria-live="polite">${days.map(day=>timeline(day,day.date===active)).join('')}</div>
    </div>
  </div>`;
}

export function weekdayChart() {
  const averages = week.map((_,i)=>sum(history.filter((v,n)=>n%7===i))/8);
  return `<div class="tu-week">
    <div class="tu-plot-label">Day of week <span>Past 8 weeks</span></div>
    <div class="tu-week-bars">${averages.map((avg,i)=>`<button type="button" class="tu-bar" aria-pressed="${i===3}" data-weekday="${i}" data-day-name="${week[i]}" aria-label="${week[i]}, ${minutes(avg)} on average. Edit limit">
      <i style="height:${avg*2}%"><b>${minutes(avg)}</b></i><span>${week[i].slice(0,3)}</span>
    </button>`).join('')}</div>
    <div class="tu-limit">
      <label for="limit-sample"><strong data-limit-day>Thursday</strong> limit</label>
      <input id="limit-sample" type="range" min="5" max="90" step="5" value="${limits[3]}" data-values="${limits.join(',')}" aria-valuetext="${minutes(limits[3])}">
      <output for="limit-sample">${minutes(limits[3])}</output>
    </div>
    <small>Try a new limit for one weekday. Past totals stay the same.</small>
  </div>`;
}
export function hourly() {
  const values = Array.from({length:25},(_,i)=>sum(sessions.filter(s=>s.hour===i).map(s=>s.length))/14/60*100);
  return `<div class="tu-hours">
    <div class="tu-plot-label">Time of day <span>Past fortnight</span></div>
    <div class="tu-coordinates">${ticks(['25%','20%','15%','10%','5%','0%'])}
    ${plot(line(path(values,25),'#26786f'),'Share of each hour spent watching, with a peak around 8 pm.',5)}
    ${axis(['12 am','6 am','12 pm','6 pm','12 am'])}</div>
    <p><strong>8 pm</strong> is the busiest hour here. In Villow, you can set aside watch-free time on this chart.</p>
  </div>`;
}

export function groupCharts() {
  const totals = friends[0][2].map((_,i)=>sum(friends.map(f=>f[2][i])));
  const averages = totals.map(t=>t/friends.length);
  let bottom=[0,0,0,0];
  const layers=friends.map(([,color,values])=>{
    bottom=bottom.map((n,i)=>n+values[i]);
    return `<path d="${path(bottom,48*60)} L600 160 H0Z" fill="${color}" opacity=".83"/>`;
  }).reverse().join('');
  const legend = friends.map(([name,color,values])=>`<span><i class="tu-key" style="background:${color}"></i>${name} <b>${minutes(values.at(-1))}</b></span>`).join('');
  return `<div class="tu-friends">
   <div class="tu-group">
     <div class="tu-plot-label">Group total <span>${minutes(totals.at(-1))} together</span></div>
     <p>Everyone’s watch time adds up to one total each fortnight.</p>
     <div class="tu-coordinates">${ticks(['48h','36h','24h','12h','0h'])}
      ${plot(layers,'Group watch time falls from '+minutes(totals[0])+' to '+minutes(totals.at(-1))+'.')}
      ${axis(['8 Nov','22 Nov','6 Dec','20 Dec'])}</div>
     <div class="tu-friend-key">${legend}</div>
   </div>
   <div class="tu-group">
     <div class="tu-plot-label">Members <span>Time per member</span></div>
     <p>See your time alongside the group average or a friend’s.</p>
     <div class="tu-coordinates">${ticks(['16h','12h','8h','4h','0h'])}
      ${plot(line(path(friends[0][2],960),friends[0][1],false)+'<g data-person="">'+line(path(averages,960),'#425560',false,true)+'</g>'+friends.slice(1).map(([,color,values],i)=>`<g data-person="${i}" style="display:none;color:${color}">${line(path(values,960),color,false,true)}</g>`).join(''),'Your fortnightly total stays below the group average.')}
      ${axis(['8 Nov','22 Nov','6 Dec','20 Dec'])}</div>
     <div class="tu-compare">
       <span>You <b>${minutes(friends[0][2].at(-1))}</b></span>
       <select aria-label="Compare your time with" data-compare><option value="">Group average</option>
        ${friends.slice(1).map(([name,,values],i)=>`<option value="${i}" data-total="${minutes(values.at(-1))}">${name}</option>`).join('')}
       </select>
       <b data-average="${minutes(averages.at(-1))}" aria-live="polite">${minutes(averages.at(-1))}</b>
     </div>
   </div>
  </div>`;
}
