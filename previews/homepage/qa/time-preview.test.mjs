import {historyRows} from '../time-history.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {origins,recentDays,dayData,periods,members,pattern,key,byCategory,sum,hoursOf,today} from '../time-diary.js';
import {newComparison,friendLines} from '../time-people.js';
import {sourceMarks,WEEKDAY_USAGE_DAYS,getAvailableUsageRangeOptions,buildDailyLimitComparison,buildHistoricLimitGeometry,getBarOverlayStyle} from '../time-app-charts.js';

test('Daily use, activity mix, group totals and the hour strips count the same minutes',()=>{
  for(const day of recentDays(365)){
    let last=0;
    for(const e of day.events){
      assert.ok(e.time>=last);
      last=e.time+e.minutes;
      assert.ok(last<=1440);
    }
    assert.equal(sum(byCategory(day.events,false)),day.total);
    assert.equal(sum(byCategory(day.events,true)),sum(day.events.filter(e=>e.source<6).map(e=>e.minutes)));
    assert.equal(sum(hoursOf(day)),sum(day.events.filter(e=>e.source<7).map(e=>e.minutes)));
  }
  for(const [i,p] of periods.entries()){
    const minutes=sum(Array.from({length:14},(_,d)=>dayData(p.start+d).total));
    assert.equal(p.total,minutes);
    assert.equal(members[0].values[i],minutes);
  }
  assert.equal(dayData(19).total,413);
  assert.equal(dayData(0).total,0);
  assert.equal(key(0),'2026-11-30');
});

test('Every period gives the viewer a different pattern from the same calendar',()=>{
  for(const hourly of [true,false]){
    const options=hourly?getAvailableUsageRangeOptions(key(today-365),key(today)).map(r=>r.days):Object.values(WEEKDAY_USAGE_DAYS);
    const patterns=options.map(n=>pattern(0,recentDays(n),hourly).join(','));
    assert.equal(patterns.length,new Set(patterns).size);
  }
});

test('People and selected average change independently of the full group',()=>{
  const settings=newComparison(),values=[[60],[120],[180],[240]];
  settings.all=true;
  settings.shown.add(1);
  const comparison=()=>friendLines(settings,values).map(r=>r.values[0]);
  assert.deepEqual(comparison(),[120,150,90]);
  settings.include=false;
  assert.deepEqual(comparison(),[120,150,120]);
  settings.shown.clear();
  assert.deepEqual(comparison(),[150]);
  settings.all=false;
  assert.deepEqual(comparison(),[]);
});

test('Daily bars use Villow selection rings and joined limit changes',()=>{
  assert.equal(getBarOverlayStyle(false,false).boxShadow,undefined);
  for(const [selected,hovered] of [[true,false],[false,true],[true,true]]){
    const {boxShadow}=getBarOverlayStyle(selected,hovered);
    assert.equal(boxShadow,'0 0 0 4px var(--app-usage-outline)');
  }
  const changes=[0,1].map(index=>({index,date:key(index),historic:5400,current:3600,isAdjustment:false}));
  const chart=buildDailyLimitComparison(changes,300,7200,40,37,3);
  const historic=buildHistoricLimitGeometry([5400,5400,3600],300,7200,40,37);
  assert.equal(chart.sections.length,1);
  assert.equal(chart.sections[0].currentY,150);
  assert.equal(chart.sections[0].historicY,75);
  assert.equal(historic.verticalPaths.length,1);
});

test('Source rows follow the diary and keep missing rates last, including after a range change',()=>{
  const labels=['Time spent','Avg. watched','Rated worth it','Skipped (%)'];
  const sources=historyRows(recentDays(14),labels);
  assert.equal(new Set(origins.filter(([, ,key])=>key!=='youtube').map(([,label,key])=>{
    assert.ok(sourceMarks[key]?.startsWith('<svg'));
    assert.ok(sources.includes(sourceMarks[key]+'</span><div>'+label));
    return sourceMarks[key];
  })).size,9);
  const youtube=sources.split('YouTube videos')[1].split('</tr>')[0];
  const browsing=sources.split('Browsing YouTube')[1].split('</tr>')[0];
  const browsingMinutes=Number(browsing.match(/data-value="(\d+)"/)[1]);
  assert.ok(browsingMinutes>0&&browsingMinutes<49);
  assert.equal(browsing.match(/—/g).length,3);
  assert.doesNotMatch(youtube,/Added videos played|Watching and browsing|Browsing YouTube/);
  for(const key of ['browsing','youtube_browsing'])assert.match(sourceMarks[key],/<circle[^>]+r="8.7"/);
  assert.doesNotMatch(sourceMarks.extension,/<circle/);
  assert.match(sourceMarks.shorts,/fill="none"/);
  assert.match(youtube,/Video stats cover Villow playback only/);
  assert.deepEqual([...youtube.matchAll(/data-value="(\d+)"/g)].map(m=>Number(m[1])),[116-browsingMinutes,70,100,25]);
  const browserOnly=historyRows([{events:[{source:8,minutes:27}]}],labels);
  assert.match(browserOnly,/YouTube videos/);
  assert.doesNotMatch(browserOnly,/Added videos/);
  assert.equal(browserOnly.match(/—/g).length,3);
  assert.doesNotMatch(sources,/undefined|YouTube activity|Added from YouTube|Other YouTube|Saved from YouTube/);
  for(const n of [7,14,30]){
    const days=recentDays(n);
    const used=new Set(days.flatMap(day=>day.events.map(e=>e.source===8?1:e.source)));
    for(const ascending of [true,false]){
      const rows=historyRows(days,labels,2,ascending);
      const rates=[...rows.matchAll(/data-value="(-?\d+)" data-label="Rated worth it"/g)].map(m=>Number(m[1]));
      assert.equal(rates.length,used.size);
      assert.equal(rates.at(-1),-1);
      assert.ok(rates.slice(rates.indexOf(-1)).every(v=>v===-1));
      const totals=[...rows.matchAll(/data-value="(\d+)" data-label="Time spent"/g)].map(m=>Number(m[1]));
      assert.equal(sum(totals),sum(days.map(day=>day.total)));
    }
  }
});
