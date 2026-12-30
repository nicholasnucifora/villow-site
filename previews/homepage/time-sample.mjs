import {USAGE_SOURCE_LABELS as labels} from './time-app-charts.js';
// A self-contained illustration, using the same 14 dates in Daily use,
// Viewing history, Channels, Activity mix and the end of the group series.
export const week = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const periods = ['26 Oct – 8 Nov','9 – 22 Nov','23 Nov – 6 Dec','7 – 20 Dec'];
export const verdicts = ['Worth it','Not worth it','Not sure','Unrated'];
export const ratingColors = ['#079f77','#eb5261','#e8b54a','#929aa3'];
export const sources = [labels.subscription,labels.extension,labels.friend_recommendation,labels.other,'General YouTube'];
export const sourceColors = ['#27736e','#cb4983','#8963bd','#37889a','#e4903d'];
export const creators = [
  ['Fern & Pot', 'FP', '#d8e8bf', 2, 87],
  ['Across the Ridge', 'AR', '#c2e0e6', 4, 66],
  ['Supper Club Studio', 'SC', '#ffdbb9', 1, 92],
  ['Small Orbit Films', 'SO', '#e6dbf6', 3, 74],
  ['Tidepool Journal', 'TJ', '#c4e8db', 2, 81],
];
export const recent = [
  ['Growing herbs on a windowsill','garden',0],
  ['A day above the clouds','mountain',1],
  ['Fresh pasta for two','pasta',2],
];

export const minutes = value => {
  const n = Math.round(value);
  if (n < 60) return n + 'm';
  return Math.floor(n/60) + 'h' + (n%60 ? ' ' + n%60 + 'm' : '');
};
const totals = [12,18,32,42,10,31,16,14,21,18,38,22,32,30];
export const limits = [45,45,45,50,45,60,45];
export const days = totals.map((total,index) => {
  const weekday = index%7;
  const morning = Math.round(total*.28);
  const evening = Math.round(total*.45);
  const sessions = [
    [weekday>=5 ? 9 : 8, morning, index%5, [0,0,2,0,1,0,0][weekday], 0],
    [index%3 ? 17 : 13, total-morning-evening, (index+2)%5, [2,0,0,1,0,3,0][weekday], 1+index%4],
    [index%4 ? 20 : 21, evening, (index+3)%5, [3,0,0,0,1,0,0][weekday], index%2 ? 0 : 1+index%4],
  ].map(([hour,length,creator,rating,source])=>({hour,length,creator,rating,source}));
  return {date:index+7,weekday,total,sessions};
});
export const history = [
  38,50,23,61,52,18,38,37,28,18,54,40,55,48,
  24,35,29,52,34,45,33,38,28,31,54,25,42,34,
  22,35,25,43,22,50,18,27,40,31,18,26,34,29,
  ...totals,
];
export const sessions = days.flatMap(day=>day.sessions);
export const sum = list => list.reduce((a,b)=>a+b,0);
const split = (keys,field) => keys.map((_,i)=>sum(sessions.filter(s=>s[field]===i).map(s=>s.length))/days.length);
export const ratings = [[18,8,4,10],[23,9,4,0],[18,6,3,3],split(verdicts,'rating')];
export const origin = [[18,8,6,4,4],[15,8,5,5,3],[14,5,4,4,3],split(sources,'source')];
export const friends = [
  ['You','#287870',periods.map((_,i)=>sum(history.slice(i*14,i*14+14)))],
  ['Rowan','#c7557e',[742,688,495,442]],
  ['Mira','#d28a40',[628,565,489,420]],
  ['Lou','#689d58',[682,630,550,398]],
];
