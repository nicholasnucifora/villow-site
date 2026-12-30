const {chromium} = require(process.env.USERPROFILE + '/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:960}});
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>console.warn(e.message));
 await page.goto('http://127.0.0.1:4411/',{waitUntil:'domcontentloaded'});
 const art=page.locator('.ig-cinema-art'), seek=page.locator('[data-ig-seek]');
 const scene=page.locator('[data-ig-cinema]');
 const check=async(pose,rating)=>{
  const state=await scene.evaluate(el=>{
   const opacity=s=>+getComputedStyle(el.querySelector(s)).opacity;
   return [el.dataset.igPose,el.dataset.igRated,opacity('.ig-pose-watching'),opacity('img.ig-pose-thinking'),
    ...['small','medium','cloud'].map(s=>opacity('.ig-thought-'+s)),
    ...['question','up','down'].map(s=>opacity('.ig-thought-'+s))];
  });
  const watching=pose==='watching';
  assert.deepEqual(state,[pose,rating,+watching,+!watching,+!watching,+!watching,+!watching,+(!watching&&!rating),+(rating==='yes'),+(rating==='no')]);
 };
 async function checkTurn(forward){
  const frames=await scene.evaluate((el,forward)=>{
   const slider=el.querySelector('[data-ig-seek]');
   const icon=el.querySelector('.ig-thought-'+({yes:'up',no:'down'}[el.dataset.igRated]||'question'));
   slider.value=forward?'6':'0';
   slider.dispatchEvent(new Event('input'));
   slider.dispatchEvent(new Event('change'));
   const animations=el.getAnimations({subtree:true}).filter(a=>a.effect.target===icon||a.effect.target.matches('.ig-pose-layer,.ig-thought>*'));
   const duration=animations.find(a=>a.effect.target.matches('.ig-pose-turn')).effect.getTiming().duration;
   animations.forEach(a=>a.pause());
   const values=[1,2,3,4,5].map(step=>{
    animations.forEach(a=>a.currentTime=duration*step/6);
    if((forward?step===5:step===1)&&+getComputedStyle(icon).opacity!==1)throw Error('Symbol did not fade with the cloud');
    return ['small','medium','cloud'].map(s=>+getComputedStyle(el.querySelector('.ig-thought-'+s)).opacity);
   });
   animations.forEach(a=>a.play());
   return values;
  },forward);
  console.log(forward?'thinking':'watching',frames);
  const expected=[[.5,0,0],[1,0,0],[1,.5,0],[1,1,0],[1,1,.5]];
  if(!forward)expected.reverse();
  frames.forEach((frame,i)=>frame.forEach((value,j)=>assert.ok(Math.abs(value-expected[i][j])<.01)));
  await page.waitForTimeout(850);
 }
 await check('watching','');
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForSelector('[data-ig-state="ended"]',{timeout:9500});
 await page.waitForTimeout(830);
 await check('thinking','');
 for(const width of [1440,768,701,390,700,1440]){
  await page.setViewportSize({width,height:960});
  assert.equal(await art.isVisible(),width>700);
  assert.equal(await page.locator('.ig-thought').isVisible(),width>700);
  if(width<=700)continue;
  await check('thinking','');
  await art.screenshot({path:'artifacts/cinema-thought-'+width+'.png'});
  console.log(width,await art.boundingBox());
 }
 for(const [answer,expected] of [['yes','yes'],['no','no'],['no',''],['yes','yes'],['yes',''],['no','no']]){
  await page.locator('[data-ig-answer='+answer+']').click();
  assert.equal(await scene.getAttribute('data-ig-pose'),'thinking');
  assert.equal(await scene.getAttribute('data-ig-pose-transition'),null);
  assert.ok(await scene.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.transitionProperty==='opacity'&&a.effect.target.closest('.ig-thought')).length===2));
  await page.mouse.move(10,20);
  await page.waitForTimeout(270);
  await check('thinking',expected);
  const rating=await page.locator('[data-ig-cinema]').getAttribute('data-ig-rated');
  await art.screenshot({path:'artifacts/cinema-thought-'+(rating||'clear')+'.png'});
 }
 await checkTurn(false);
 await check('watching','');
 await page.locator('[data-ig-toggle]').click();
 await page.waitForSelector('[data-ig-state="playing"]');
 await check('watching','');
 await checkTurn(true);
 await check('thinking','');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('[data-ig-answer=yes]').press('Enter');
 await check('thinking','yes');
 await page.locator('[data-ig-answer=yes]').press('Enter');
 await check('thinking','');
 await checkTurn(false);
 await check('watching','');
 await checkTurn(true);
 await check('thinking','');
 console.log('Passed playback, resize, crossfades, rating changes, unrating, replay and reduced motion.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
