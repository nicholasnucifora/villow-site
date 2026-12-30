import {USAGE_SOURCE_LABELS as labels} from './time-app-charts.js';

// One fictional calendar for the preview. Integer offsets are relative to
// 1 December 2026, so the fortnight also matches the original guest dates.
export const today=21;
export const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export const names=['Worth it','Not worth it','Not sure','Unrated'];
export const verdictIds=['like','dislike','unsure','unrated'];
export const origins=[
  ['@source:subscription','subscription'],['@source:extension','extension'],
  ['@source:friend_recommendation','friend_recommendation'],['@source:country_recommendation','country_recommendation'],
  ['@source:other','other'],['@source:watch_together','watch_together'],
  ['@browsing','browsing'],['@website:shorts','shorts'],['@website:video','youtube'],['@website:browsing','youtube_browsing'],
].map(([id,key])=>[id,labels[key],key]);
const channels=['Fern & Pot','City Rambles','Curious Machines','Tidepool Journal','The Long Trail',
  'Supper Club Studio','The Quiet Lab','Kitchen Table','Wild Onion','Paper Kites','Across the Ridge',
  'Through the Pines','River Post','Handmade at Home','Canopy Workshop','Folding Chair','Quiet Pixels',
  'Porch Sessions','Saturday Sketches','Crumb Kitchen','Small Orbit Films','Harbour Notes','After Rain'];
const lastMonth=[59,95,144,71,18,243,130,24,0,51,106,43,114,193,62,56,13,119,52,0,286,96,83,22,137,218,70,413,111,184];
export const duration=m=>m<60?Math.floor(m)+'m':Math.floor(m/60)+'h'+(Math.floor(m%60)?' '+Math.floor(m%60)+'m':'');
export const dateAt=n=>new Date(Date.UTC(2026,11,n));
export const shortDate=n=>dateAt(n).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
export const dayLabel=n=>n===today?'Today':n===today-1?'Yesterday':dateAt(n).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
export const key=n=>dateAt(n).toISOString().slice(0,10);
export const sum=values=>values.reduce((a,b)=>a+b,0);
export const mean=values=>sum(values)/(values.length||1);
const random=n=>{const x=Math.sin(n*145.7+35.17)*13451.2;return x-Math.floor(x);};
function makeDay(date){
  const weekday=dateAt(date).getUTCDay();
  const seed=date+400;
  const total=lastMonth[date+8]??Math.floor((40+random(seed)*120+(weekday===6?110:0))*(date<-90?1.25:1));
  const events=[];
  let left=total, index=0;
  const counts=total>300?4:total>120?3:total>55?2:1;
  const morning=[430,615,744],regular=[427+Math.round(random(seed)*64),753,966,1164];
  const starts=date===today?morning:counts===1?[weekday%2===0?1110:566]:counts===2?[485,1140]:counts===3?[452,781,1092]:regular;
  for(let visit=0;visit<counts&&left>0;visit++){
    let time=starts[visit],remaining=Math.ceil(left/(counts-visit));
    left-=remaining;
    while(remaining>0){
      const id=seed*30+index++;
      const browse=index%4===1&&remaining>4;
      const minutes=Math.min(remaining,browse?2+id%3:12+Math.round(random(id)*34));
      const cohort=Math.floor((today-date-1)/14);
      const source=browse?6:random(id+53)<.45?[0,0,2,4][cohort%4]??0:([0,0,0,1,2,3,4,5,7,8][Math.floor(random(id+84)*10)]);
      const pick=random(id+5);
      const rating=source>=6?3:pick<.55?0:pick<.72?1:pick<.8?2:3;
      const channel=source>=6?origins[source][1]:channels[Math.floor(random(id+23)*channels.length)];
      const watched=40+Math.floor(random(id+61)*61);
      // This fictional website visit spends about a quarter of its time finding a video.
      const finding=source===8?Math.round(minutes/4):0;
      if(finding)events.push({time,minutes:finding,source:9,rating:3,channel:origins[9][1]});
      events.push({time:time+finding,minutes:minutes-finding,source,rating,channel,watched,skips:Math.floor(random(id+8)*3)});
      time+=minutes;remaining-=minutes;
    }
  }
  const pastLimit=(weekday===6?90:60)+(date<15?30:0);
  return {date,weekday,total,events,pastLimit};
}
const calendar=Array.from({length:365},(_,i)=>makeDay(today-364+i));
export const recentDays=count=>calendar.slice(-count);
export const dayData=date=>calendar.at(date-today-1);
export function hoursOf(day){
  const values=Array(24).fill(0);
  for(const {time,minutes,source} of day.events){
    if(source>=7)continue; // The extension has no hourly measurements.
    for(let t=time;t<time+minutes;){
      const h=Math.floor(t/60),end=Math.min((h+1)*60,time+minutes);
      values[h]+=end-t;
      t=end;
    }
  }
  return values;
}
export function byCategory(events,ratings){
  return (ratings?names:origins).map((_,i)=>sum(events.filter(e=>ratings?e.rating===i&&e.source<6:e.source===i).map(e=>e.minutes)));
}
export function ratingStrip(day){
  const amounts=byCategory(day.events,true);
  const rest=day.total-sum(amounts);
  return `<div class="tv-strip">${[...amounts,rest].map((n,i)=>n?`<i style="flex:${n}" data-grade="${i}" title="${names[i]||'Browsing & YouTube'} · ${duration(n)}"></i>`:'').join('')}</div>`;
}
export function dayCard(day){
  const text=dayLabel(day.date),time=duration(day.total);
  return `<button type="button" data-date="${day.date}" aria-pressed="${day.date===today}" aria-label="${text}, ${time}">
    <span>${text}</span><b>${time}</b>${ratingStrip(day)}</button>`;
}
export const periods=Array.from({length:4},(_,i)=>{
  const end=today-1-(3-i)*14;
  const days=Array.from({length:14},(_,j)=>dayData(end-13+j));
  return {start:end-13,end,label:shortDate(end-13)+' – '+shortDate(end),events:days.flatMap(day=>day.events),total:sum(days.map(day=>day.total))};
});
export const members=[
  {id:'you',label:'You',color:'#2b716d',values:periods.map(p=>p.total)},
  {id:'orbit',label:'orbiting',color:'#c6103b',values:[1680,1329,1855,1420]},
  {id:'slow',label:'slowmornings',color:'#11a54e',values:[1260,754,1064,882]},
  {id:'pixel',label:'pixeltoast',color:'#dc287b',values:[658,1050,589,728]},
];
export const privateMember={id:'trail',label:'trailhead'};
export function pattern(person,days,hourly){
  if(!hourly)return weekdays.map((_,d)=>mean(days.filter(day=>day.weekday===d).map(day=>person===0?day.total:
    Math.round(16+random(day.date+person*342)*(person===1?180:110)+(d===person?48:0)))));
  const samples=days.map(day=>person===0?hoursOf(day):Array.from({length:24},(_,h)=>{
    const shift=day.weekday%3;
    const peak=[0,18,7,13][person]+shift;
    return Math.round(Math.max(0,1-Math.abs(h-peak)/3)*(10+random(day.date*13+h+person)*25));
  }));
  return Array.from({length:24},(_,h)=>mean(samples.map(row=>row[h]))*100/60);
}
