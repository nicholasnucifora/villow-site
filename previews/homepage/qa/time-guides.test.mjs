import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {test} from 'node:test';
import {updateBands} from '../time-hours.js';
import {days, limits, sessions, sum, periods, ratings, origin, friends, verdicts} from '../time-sample.mjs';
import {recentDays,names} from '../time-diary.js';
import {timeTourBody} from '../time-tour.mjs';
import {setupChoiceIcons} from '../setup-choice-icons.mjs';
import {socialPath,rateKeyboardAction,RATE_LETTERS} from '../time-app-charts.js';
import {days as guestDays} from '../time-tour-days.mjs';


test('Day timelines, activity and group charts agree on minutes watched', () => {
  assert.equal(days.length,14);
  for (const day of days) {
    assert.equal(sum(day.sessions.map(s=>s.length)),day.total);
    assert.ok(day.total<=limits[day.weekday]);
  }
  assert.equal(sum(sessions.map(s=>s.length)),friends[0][2].at(-1));
  for (const [i,total] of friends[0][2].entries()) {
    assert.ok(Math.abs(sum(ratings[i])*14-total)<1e-6,periods[i]);
    assert.ok(Math.abs(sum(origin[i])*14-total)<1e-6,periods[i]);
  }
  assert.deepEqual(verdicts,['Worth it','Not worth it','Not sure','Unrated']);
  assert.ok(ratings.every(batch=>batch.length===4));
  assert.ok(ratings.some(batch=>batch[3]===0));
  assert.ok(ratings.some(batch=>batch[3]>0));
});

test('The product view keeps day details and history for every sample date', () => {
  assert.equal(guestDays.length,14);
  const html=timeTourBody();
  for (const {date,detail} of guestDays) {
    assert.ok(html.includes(`tour/day-${date}-side.png`));
    assert.ok(html.includes(`tour/history-${date}.png`));
    assert.ok(html.includes(`tour/phone-${date}.png`));
    assert.doesNotMatch(detail,/couldn’t load|Retry/);
  }
  assert.ok(html.includes('id="viewing-history"'));
  assert.ok(html.includes('data-all-channels'));
  const markup=html.replace(/src="data:image\/[^"]+"/g,'');
  assert.doesNotMatch(markup,/NaN|undefined|usage-worth-summary|time-reader|data-limit-day|Sample activity/i);
});

test('Group total and Members have a screen for every selection', () => {
  const html = timeTourBody();
  for(const mode of ['group','members']) {
    for(let mask=0; mask<16; mask++) {
      for(const suffix of ['', '-side']) assert.ok(html.includes(`tour/${mode}-set-${mask}${suffix}.png`));
    }
  }
});

test('The Villow app keeps all seven time views on one board', () => {
  const html=timeTourBody();
  assert.equal(html.match(/class="tt-board"/g).length,1);
  assert.deepEqual(Array.from(html.matchAll(/data-view="(\w+)"/g),m=>m[1]),
    ['daily','sources','ratings','hours','week','group','members']);
  assert.ok(html.indexOf('id="history"')>html.indexOf('id="daily-use"'));
});

test('Watch-free times overlap only on shared days and can be edited or removed independently', () => {
  const weekdays={start:540,end:660,days:[1,2,3,4,5]};
  const late={start:630,end:690,days:[4,6]};
  const bands=updateBands([weekdays],null,late);
  assert.deepEqual(bands,[
    {start:540,end:660,days:[1,2,3,5]},
    {start:540,end:690,days:[4]},
    {start:630,end:690,days:[6]},
  ]);
  const changed=updateBands(bands,bands[1],{start:540,end:660,days:[4]});
  assert.deepEqual(changed,[weekdays,bands[2]]);
  assert.deepEqual(updateBands(changed,changed[1],null),[weekdays]);
});

test('Viewing history keeps timeline, videos, sources and trends together', () => {
  const html=timeTourBody();
  assert.doesNotMatch(html,/Take a tour|data-run|Which channels would you keep/);
  assert.equal(html.match(/data-view="\w+"[^>]*><svg[^>]* aria-hidden="true"/g)?.length,7);
  assert.ok(html.match(/data-view="members"[^>]*><svg[^>]*>(.*?)<\/svg>/)?.[1].includes(socialPath));
  assert.doesNotMatch(html,/data-prev|data-next|data-forward|data-try/);
  const panel=html.slice(html.indexOf('id="viewing-history"'),html.indexOf('id="rate-recent"'));
  assert.deepEqual([...panel.matchAll(/data-view-tab="\d"[^>]*>(?:<svg[^>]*>.*?<\/svg>)?([^<]+)</g)].map(m=>m[1]),
    ['Timeline','Videos','Channels &amp; sources','Trends']);
  const cards=[...panel.matchAll(/<button type="button" data-date="(\d+)" aria-pressed="(\w+)"/g)];
  assert.deepEqual(cards.map(m=>Number(m[1])),guestDays.map(d=>d.date).reverse());
  assert.deepEqual(cards.filter(m=>m[2]==='true').map(m=>m[1]),['21']);
  assert.equal(panel.match(/class="tu-channels"/g).length,2);
  assert.match(panel,/data-view-panel="1" hidden/);
  assert.match(panel,/data-view-panel="2" id="channels" hidden/);
  assert.equal(panel.match(/data-view-tab="\d"><svg/g)?.length,4);
  assert.match(panel,/data-page-size="4"/);
  assert.match(html,/What could change/);
  assert.deepEqual([...html.matchAll(/data-choice-index="\d"[^>]*>([^<]+)/g)].map(m=>m[1]),
    ['Unsubscribe','Schedule','Length','Daily limit']);
  assert.match(html,/data-pause-examples/);
  assert.match(html,/at least 10 minutes/);
  assert.doesNotMatch(html,/per active day/i);
});

test('Topic anchors are unique and local navigation targets exist',()=>{
  const html=timeTourBody();
  for (const id of ['trends','daily-use','history','viewing-history','rate-recent','extension','when-you-watch','activity-mix','group-usage']){
    assert.equal(html.split(`id="${id}"`).length,2,`One ${id} target`);
  }
  for(const [,id] of html.matchAll(/href="#([^"]+)"/g)){
    assert.ok(html.includes(`id="${id}"`),`Missing ${id}`);
  }
});

test('U puts the shared table range beside Sources and leaves Timeline and Videos independent',()=>{
  const history=timeTourBody().split('id="viewing-history"')[1].split('<template data-portraits>')[0];
  const [diary,tables]=history.split('id="channels"');
  assert.doesNotMatch(diary,/data-history-range|Past fortnight/);
  assert.match(tables,/<caption><div class="vh-source-line">Sources<select data-history-range aria-label="Channels and sources range">/);
  assert.equal(tables.match(/data-history-range/g)?.length,1);
  assert.equal(tables.match(/<table>/g)?.length,2);
});

test('The practice deck shares Villow’s arrow and WASD mappings',()=>{
  for(const [direction,action] of Object.entries({Left:'dislike',Down:'unsure',Right:'like',Up:'undo'})){
    const letter=RATE_LETTERS[direction.toLowerCase()];
    assert.deepEqual(rateKeyboardAction('Arrow'+direction),{action,family:'arrows'});
    assert.deepEqual(rateKeyboardAction(letter.toLowerCase()),{action,family:'wasd'});
  }
  assert.equal(rateKeyboardAction('Enter'),null);
});

test('U places both trend charts in Viewing history under the app',()=>{
  const html=timeTourBody();
  assert.equal(html.match(/class="hb-plots"/g)?.length,1);
  for(const plot of ['average','worth']){
    const png=readFileSync(new URL(`../assets/time-usage/${plot}.png`,import.meta.url),'base64');
    assert.ok(html.includes(`src="data:image/png;base64,${png}"`),plot+' travels with the page');
  }
  assert.doesNotMatch(html,/See the trends in Villow/);
  assert.match(html,/average daily watch time.*30 days/);
  assert.match(html,/Worth it percentage.*30 ratings/);
  assert.equal((html.match(/data-ring=/g)||[]).length,3);
  assert.doesNotMatch(html,/data-ring="shorts"/);
  assert.match(html,/class="hb-invitation"/);
  assert.match(html,/data-product="app"[\s\S]*?data-product="extension"/);
  assert.match(html,/data-sheet="history"[\s\S]*?id="trends"[^>]+data-view-tab="3"[\s\S]*?data-view-panel="3" hidden><div class="hb-plots"/);
});

test('U keeps the extension icon and the separate YouTube and Shorts branding',()=>{
  const html=timeTourBody();
  const link=html.split('href="#extension"')[1].split('</a>')[0];
  assert.ok(link.includes(setupChoiceIcons.extension));
  assert.match(link,/Villow extension$/);
  assert.doesNotMatch(link,/YouTube extension/);
  const toolbar=html.split('class="vx-top"')[1].split('</div>')[0];
  assert.match(toolbar,/<img src="assets\/extension-youtube-logo\.png" alt="YouTube">/);
  assert.doesNotMatch(toolbar,/vx-shorts|YouTube Shorts/);
  const prompt=html.split('class="vx-shorts"')[1].split('</strong>')[0];
  assert.match(prompt,/class="vx-shorts-mark"/);
});

test('U has three YouTube toolbar controls plus a separate Shorts page example',()=>{
  const html=timeTourBody();
  assert.deepEqual([...html.matchAll(/data-sheet="([^"]+)"/g)].map(m=>m[1]),['daily-use','history','rate-recent','extension']);
  assert.match(html,/href="#extension"/);
  const invitation=html.split('class="hb-invitation"')[1].split('</section>')[0];
  assert.deepEqual([...invitation.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['setup-x.html']);
  assert.doesNotMatch(html,/data-invitation/);
  const panel=html.split('data-sheet="extension"')[1].split('</section>')[0];
  assert.match(panel,/data-youtube-sources/);
  assert.match(html,/data-view="sources"/);
  const limits=['seen','time','watched','shorts'];
  const choices=[...panel.matchAll(/name="youtube-example" value="([^"]+)" aria-describedby="([^"]+)"( checked)?/g)];
  assert.deepEqual(choices.map(m=>m[1]),limits);
  assert.equal(choices.filter(m=>m[3]).length,1);
  for(const [,key,id] of choices)assert.ok(panel.includes('id="'+id+'" data-limit="'+key+'"'));
  assert.deepEqual([...panel.matchAll(/data-ring="([^"]+)"/g)].map(m=>m[1]),['seen','time','watched']);
  assert.deepEqual([...panel.matchAll(/data-minutes="(\d+)" aria-pressed="false"/g)].map(m=>Number(m[1])),[5,10,15,20,30]);
  assert.match(panel,/type="number" min="1" max="1440" step="1"/);
  assert.doesNotMatch(panel,/<iframe|data-view=|data-sheet=|https?:\/\//);
});

test('Every Timeline video has a matching episode, verdict and bundled channel portrait in U',async ()=>{
  const html=timeTourBody();
  const episodes=new Map([...html.matchAll(/<article data-visit="([^"]+)" data-channel="([^"]+)"[^>]*data-rating="([^"]+)"[^>]*>\s*<img data-still="([^"]+)"/g)]
    .map(([,visit,channel,rating,still])=>[visit,{channel,rating,still}]));
  const portraits=new Map();
  for(const [,still,channel,data] of html.matchAll(/<img[^>]*data-still="([^"]+)" data-channel="([^"]+)" src="data:image\/webp;base64,([^"]+)"/g)){
    const info=await sharp(Buffer.from(data,'base64')).metadata();
    assert.equal(info.format,'webp');
    assert.ok(info.width>=238 && info.height>=134,channel);
    portraits.set(channel,still);
  }
  assert.equal(portraits.size,23);
  assert.equal(portraits.get('Crumb Kitchen'),'r-video-mischief-v1');
  assert.equal(portraits.get('City Rambles'),'home-dog-ride');
  const available=new Set(portraits.values());
  for(const [,still] of html.matchAll(/<img[^>]*data-still="([^"]+)"/g))assert.ok(available.has(still),still);
  let count=0;
  for(const {date,events} of recentDays(30)){
    for(const event of events){
      if(event.source>=6)continue;
      const video=episodes.get(date+'/'+event.time);
      assert.equal(video?.channel,event.channel);
      assert.equal(video?.rating,names[event.rating]);
      assert.equal(video.still,portraits.get(event.channel));
      count++;
    }
  }
  assert.equal(episodes.size,count);
});
