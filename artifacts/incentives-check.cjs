const {chromium} = require(process.env.USERPROFILE + '/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
(async () => {
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
 for(const width of [1440,390,320,810,1024,768]){
  const page=await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>console.warn(e.message));
  await page.goto('http://127.0.0.1:4411/design-concepts#incentives');
  const section=page.locator('#incentives');
  await section.waitFor();
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(await section.evaluate(e=>[e.previousElementSibling.id,e.nextElementSibling.id]),['algorithm','broader-web']);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  await section.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  assert.deepEqual(await section.locator('b').allTextContents(),['92%','$460','24%','$120']);
  assert.equal(await section.locator('input,button,output,table,h3').count(),0);
  for (const what of ['img','strong','span:first-of-type','span:last-of-type']) {
   const [a,b]=await section.locator('.cb-revenue-video '+what).evaluateAll(els=>els.map(e=>e.getBoundingClientRect().top));
   assert.equal(a,b);
  }
  if([1440,390,320,810].includes(width))await section.screenshot({path:'artifacts/incentives-'+width+'.png'});
  if(width===390)await section.locator('figure').screenshot({path:'artifacts/incentives-videos.png'});
  await section.locator('a').click();
  await page.waitForURL('**#algorithm-feedback');
  assert.ok(await page.locator('#algorithm-feedback').evaluate(el=>el.getBoundingClientRect().top>=0 && el.getBoundingClientRect().top<innerHeight));
  console.log(width, 'ok');
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


