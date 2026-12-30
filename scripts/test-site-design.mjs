import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir, readFile, stat} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {parse} from 'yaml';
import {designAliases, designPages, siteLink, renderDesignPage} from '../src/lib/site-design.mjs';
import {setupStudies} from '../previews/homepage/site-routes.js';
import {extensionStores} from '../src/lib/extension-store-links.js';
import siteDesignIntegration, {collectDesignAssets} from './site-design-integration.mjs';
import {DEMO_VIDEOS} from '../previews/homepage/assets/extension-story-demo/extension-story-demo.js';

const dist = new URL('../dist/', import.meta.url);

test('X keeps customisable limits green and explains only the mobile extension exception', () => {
  const html = renderDesignPage('download');
  assert.equal(siteLink('/previews/setup-short-labels'),'/download');
  assert.match(html,/data-study-page="setup" data-preview="x"/);
  const table = html.match(/<table class="ways-table"[\s\S]*?<\/table>/)[0];
  assert.deepEqual([...table.matchAll(/<th scope="col" data-path="(\w+)"/g)].map(m=>m[1]),['web','extension','both']);
  const rows = [...table.matchAll(/<tr><th scope="row">(.*?)<\/th>(.*?)<\/tr>/g)];
  const answers = cells => [...cells.matchAll(/<span class="sr-only">([^<]+)<\/span>/g)].map(m=>m[1]);
  assert.deepEqual(rows.map(row=>row[1]),[
    'Your feed','YouTube recommendations','Customisable limits','Detailed viewing stats',
    'Sync viewing data and limits across devices','Social features','Phones & tablets',
  ]);
  assert.match(rows[0][2],/Subscriptions and friends’ picks.*Your usual YouTube feed.*videos you save from YouTube/);
  assert.deepEqual(rows.slice(1).map(row=>answers(row[2])),[
    ['No','Yes','Yes'],
    ['Yes','Yes','Yes'],
    ['Yes','No','Yes'],
    ['Yes','No','Yes'],
    ['Yes','No','Yes'],
    ['Yes','Available with extra browser setup','Yes'],
  ]);
  assert.equal((table.match(/<details/g)||[]).length,1);
  assert.doesNotMatch(table,/ways-wrench|ways-question|Firefox|Orion|Safari|YouTube app/);
  assert.match(rows[6][2],/data-path="extension"><details.*<summary>.*ways-extra.*compatible browser.*open YouTube/);
  assert.deepEqual([...table.matchAll(/href="\/setup-instructions\?path=(\w+)"/g)].map(m=>m[1]),['web','extension','both']);
  const instructions=renderDesignPage('setup-instructions');
  assert.match(instructions,/Safari support isn’t available yet/);
  assert.match(instructions,/doesn’t run in the YouTube app/);
});

test('each setup invitation keeps a single viewing habits action and the same install choices', () => {
  const variants = [['x','download'],['aa','previews/setup-short'],['ab','previews/setup-hands-on'],['ac','previews/setup-no-install']];
  const table = html => html.match(/<tbody>[\s\S]*?<\/tbody>/)[0];
  const baseline = table(renderDesignPage('download'));
  for (const [key,path] of variants) {
    const guide = renderDesignPage(path).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.equal(table(guide),baseline);
    assert.equal((guide.match(/id="setup-habits"/g)||[]).length,1);
    assert.match(guide,/class="setup-habits" href="\/time-usage"/);
    const actions=[...guide.matchAll(/href="\/setup-instructions\?path=(\w+)(?:&amp;from=(\w+))?"/g)].map(m=>m.slice(1));
    assert.deepEqual(actions,['web','extension','both'].map(path=>[path,key==='x'?undefined:key]));
    assert.equal((guide.match(/<h1 id="setup-title" tabindex="-1">Three ways to use Villow\.<\/h1>/g)||[]).length,1);
    assert.match(guide,/<\/table>[\s\S]*?<section id="setup-steps"[^>]* hidden>[\s\S]*?<aside class="ways-invite"/);
    assert.doesNotMatch(guide,/data-habit-preview|<dialog class="habit-preview"|habits-(?:blooms|sun)\.svg/);
    assert.match(guide,/<h1[^>]*>[^<]+<\/h1>[\s\S]*?<table[\s\S]*?<thead><tr><td><\/td>/);
    assert.doesNotMatch(guide,/ways-features|ways-key|ways-corner|ways-picker/);
    assert.ok(guide.includes('data-invite="'+key+'"'));
    assert.match(guide,/data-chooser="x"/);
    const invitation = guide.match(/<aside class="ways-invite"[^>]*>([\s\S]*?)<\/aside>/)[1];
    assert.equal((invitation.match(/<a /g)||[]).length,1);
    assert.doesNotMatch(invitation,/habits-examples|habits-products/);
    if (key === 'x') {
      assert.match(invitation,/<p><strong>Still deciding\?<\/strong> Compare the app and extension with interactive examples\.<\/p>/);
      assert.doesNotMatch(invitation,/<h2/);
    } else if (key === 'aa') assert.doesNotMatch(invitation,/<p>/);
    else if (key === 'ab') assert.match(invitation,/viewing stats.*YouTube limits/);
    else assert.match(invitation,/without installing anything/);
    assert.equal((guide.match(/class="ways-collapse">Hide setup/g)||[]).length,3);
    const targets = [...invitation.matchAll(/class="setup-habits" href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(targets,['/time-usage']);
  }
  assert.match(renderDesignPage('time-usage'),/class="hb-invitation"[\s\S]*?<a class="sp-button" href="\/download">Set up Villow/);
});

test('Get started reuses the guides without a second product picker', () => {
  const guide = renderDesignPage('download');
  const instructions = renderDesignPage('setup-instructions');
  assert.doesNotMatch(guide,/data-instructions-path=|setup-path-choices/);
  assert.equal((instructions.match(/data-instructions-path=/g)||[]).length,3);
  assert.doesNotMatch(instructions,/setup-inline\.js|id="setup-steps"/);
  assert.match(guide,/class="ways-compare" href="#setup-title"/);
  assert.deepEqual([...guide.matchAll(/data-steps="(\w+)" hidden/g)].map(m=>m[1]),['web','connection','extension']);
  for(const id of ['create','join']) {
    const article = new RegExp('<article [^>]+id="'+id+'"[^>]*>[\\s\\S]*?<\\/article>');
    const content = instructions.match(article)[0];
    assert.ok(guide.includes(content),id+' has the same instructions on both pages');
  }
  const trust = guide.match(/<div class="setup-option-explanation">([\s\S]*?)<\/div>/)[1];
  assert.match(guide,/id="setup-join-heading">[^<]+<\/h2>\s*<ol class="setup-join-steps">/);
  assert.match(trust,/host can see your subscriptions, recently watched channels and watch time/);
  assert.match(trust,/encrypts your detailed watch history/);
  assert.doesNotMatch(trust,/encrypted copies/);
  assert.match(trust,/href="\/privacy-overview#where-your-data-lives"/);
  assert.match(guide,/data-extension-guide data-connected="false"/);
  assert.doesNotMatch(guide,/data-connected="true"|Preview the steps|setup-connection-details|sg-connected-layout/);
  assert.match(guide,/id="create"[\s\S]*id="join"[\s\S]*class="setup-path-branch ways-merge"[\s\S]*Connect the extension\./);
  const connection = guide.match(/<section class="ways-connect"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.match(connection,/<p>In the Villow app, go to <strong>Settings → Extension<\/strong>\.<\/p>/);
  assert.match(instructions,/data-extension-guide data-connected="true"/);
});

test('retired setup routes open the default without adding old layouts to the rail', () => {
  const html = renderDesignPage('download');
  for (const [key,slug] of [['y','examples'],['z','by-product']]) {
    assert.equal(siteLink('setup-'+key+'.html'),'/download');
    assert.equal(siteLink('/previews/setup-'+slug),'/download');
  }
  for (const slug of ['highlight','filter','ask-first','quick-scan','in-your-words','details','in-practice','checklist','simple-link','two-demos','week-preview','original','closer-look','live-preview','three-columns','corner-title','symbol-key','left-edge','compact','weighted','shared-centre','middle-ground']) {
    const path = '/previews/setup-'+slug;
    assert.equal(siteLink(path),'/download');
    assert.ok(!html.includes(path));
    assert.equal(renderDesignPage(path.slice(1)),null);
  }
  for(const key of ['g','h','i','j','k','l','m','n','p','q','r','s','t','u','v','w'])assert.equal(siteLink('setup-'+key+'.html'),'/download');
});

test('66 is the only homepage and keeps both Time Usage screens and four comparisons', async () => {
  const assets = await collectDesignAssets();
  assert.ok(!assets.has('session-timer.css'));
  assert.ok(!assets.has('home-refinements.css'));
  assert.ok(!assets.has('home-habit-preview.js'));
  assert.ok(assets.has('home-confetti.js'));
  assert.ok(assets.has('assets/p-meadow-simple.svg'));
  assert.ok(assets.has('home-selected.css'));
  for (const name of ['daylight-cel','turtle-paddle']) assert.ok(assets.has(`assets/home-${name}.webp`),name);
  for (const name of ['cel-skimmer','turtle-peek','turtle-bask','turtle-petal','turtle-follow',
    'turtle-dive','turtle-visitor','turtle-snooze']) assert.ok(!assets.has(`assets/home-${name}.webp`),name);
  const scenery = html => html.match(/<div class="p27-scenery"[^>]*>[\s\S]*?<\/div>/)?.[0];
  const html = renderDesignPage('index');
  assert.ok(scenery(html)?.includes('supplied-landscape/backdrop.webp'));
  for (const file of ['usage-devices.css','beside-video.css','comparison-art.css','comparison-art.js','assets/home-dog-ride.webp']) {
    assert.ok(assets.has(file), file);
  }
  const tabs = html.match(/<nav class="preview-tabs".*?<\/nav>/)[0];
  assert.deepEqual([...tabs.matchAll(/aria-label="Version (\d+):/g)].map(m=>m[1]), ['66']);
  assert.match(tabs, /href="\/" aria-label="Version 66: [^"]+" aria-current="page"/);
  assert.doesNotMatch(html, /session-timer|example-session|session-opening/);
  assert.ok(html.includes('/_design/home-selected.css'));
  assert.doesNotMatch(html, /sample-feed|data-sample-action|data-sample-replay/);
  assert.equal((html.match(/class="wf-thumbnail-actions"/g) || []).length, 5);
  assert.match(html, /class="finish-burst"/);
  assert.match(html, /That’s your feed for today\./);
  assert.match(html, /src="\/_design\/home-confetti\.js"/);
  assert.doesNotMatch(html, /All caught up\.|data-(?:preview|tune|replay)-finish|confetti-editor/);
  assert.ok(html.includes('data-show-both'));
  assert.equal(html.match(/class="friend-intro"/g)?.length, 1);
  assert.match(html, /class="friend-intro">[^<]+<a href="\/running-villow#free-limits">/);
  assert.match(html, /class="friend-intro">Set up a private Villow and invite your friends\. /);
  assert.match(html, /class="ics-message">\s*<p>“look at that face”/);
  const topics = ['streaks','sidebar','usage','social'];
  assert.deepEqual([...html.matchAll(/data-xl-topic="(\w+)"/g)].map(m=>m[1]), topics);
  assert.equal(html.match(/class="xl-pair"><p class="topic-question">/g)?.length, topics.length);
  const cells = [...html.matchAll(/<article id="xc-\w+-(pattern|villow)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cells.length, topics.length * 2);
  for (const [, side, cell] of cells) {
    const label = side === 'pattern' ? 'Other apps' : 'Villow';
    const marker = `<p><span class="comparison-name">${label}</span> `;
    assert.ok(cell.includes(marker));
    const art = cell.indexOf('class="xl-compare-art"');
    assert.ok(art >= 0);
    assert.ok(cell.indexOf(marker) > art);
    assert.doesNotMatch(cell, /class="rd-inline-heading"/);
    assert.equal(cell.match(/<p>/g)?.length, 1);
    assert.equal(cell.match(/class="comparison-detail"/g)?.length, 1);
    assert.doesNotMatch(cell, /App Usage|<figcaption>|Other apps<\/span> can /);
  }
  const section = html.match(/<section class="x-life"[\s\S]*?(?=<div class="n-closing-stack")/)[0];
  for (const file of ['usage-devices.css','beside-video.css','comparison-art.css','comparison-art.js']) {
    assert.ok(html.includes('/_design/' + file));
  }
  {
    const sidebar = section.match(/<section [^>]*data-xl-topic="sidebar"[\s\S]*?<\/section>/)?.[0];
    assert.ok(sidebar);
    assert.equal(section.match(/assets\/home-dog-ride\.webp/g)?.length, 2);
    assert.equal(section.match(/class="xl-watch-suggestion"/g)?.length, 3);
    assert.match(section, /class="watch-tasks" role="group" aria-label="To-do list"/);
    assert.equal(section.match(/type="checkbox"/g)?.length, 3);
    assert.equal(section.match(/type="checkbox" checked/g)?.length, 1);
    assert.doesNotMatch(section, /r-video-lake|p-video-pottery|Up next/);
    assert.match(sidebar, /<circle cx="10" cy="10" r="8.5"/);
    assert.doesNotMatch(section, /m-chart-grid|m-shared-scale|n-axis-head/);
    assert.match(section, /class="shared-axes" d="M0 0V65H278"/);
    assert.match(section, /aria-label="Illustrative hours watched per fortnight from January to June/);
    assert.match(section, /class="watch-hours"><span>10h<\/span><span>0h<\/span><\/div>/);
    assert.match(section, /class="watch-months"><span>Jan<\/span><span>Jun<\/span><\/div>/);
    assert.doesNotMatch(section, /<span>Optional<\/span>/);
    assert.match(section, /aria-describedby="sharing-tip">can<\/button><span id="sharing-tip" role="tooltip" hidden>Sharing your watch time with friends is completely optional\./);
  }
  const usage=section.match(/<section class="xl-compare-row [^>]*data-xl-topic="usage"[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(html,/habit-link|habit-preview|habit-postscript|Explore viewing habits|See group usage/);
  assert.doesNotMatch(section,/xc-timer-|xl-topic-timer/);
  assert.match(usage,/<strong>Time Usage<\/strong>/);
  assert.match(usage,/You can check in and adjust as you go\./);
  assert.match(html, /counts days off toward your streak\./);
  assert.match(html, /raise the daily viewing limit you set\./);
  assert.match(html, /<div class="rd-ui-mobile-top">Time Usage<\/div>/);
  const edge = html.match(/<svg class="home-horizon"[\s\S]*?<\/svg>/)[0];
  assert.match(edge, /M0 2C360 51 1080 51 1440 2/);
  assert.doesNotMatch(html, /home-feed-jump/);
  assert.doesNotMatch(html, /footer-spider-edge/);
  assert.match(html, /<footer data-spider-unoutlined class="n-footer shared-preview-footer"/);
  assert.doesNotMatch(html, /idea-symbol|study-ideas|rd-concepts-link|Ideas beyond Villow/);
  assert.doesNotMatch(html, /Keep the limits you chose/);
  assert.match(html, /<nav class="n-footer-nav" aria-label="Footer navigation">/);
  assert.match(html, /src="\/_design\/l-comparison.js"/);
  assert.ok(html.includes('Invite friends, add videos to a shared queue and watch in sync.'));
  assert.ok(html.indexOf('class="rd-attribution') > html.indexOf('aria-label="Footer navigation"'));
  assert.doesNotMatch(html, /class="scene-caption"|class="idea-moon"/);
  assert.equal((html.match(/YouTube is a trademark of Google LLC/g) || []).length, 1);
  assert.equal((html.match(/data-ifs-card=/g) || []).length, 5);
  assert.match(html, /class="i-primary" href="\/download"/);
  assert.match(html, /class="closing-button" href="\/download"/);
  for(const slug of ['clear-focus','five-videos','golden-hour','stillwater','two-pads',
    'drifting-petal','koi','porcelain','jade','apricot','habits-link','habits-switch',
    'habits-preview','habits-comparison','habits-late','session-timer']){
    assert.equal(designAliases['/previews/home-'+slug],'/');
  }
  assert.equal(siteLink('/34.html'),'/');
  for(let n=53;n<=69;n++)assert.equal(siteLink('/'+n+'.html'),'/');
  assert.equal(renderDesignPage('previews/home-session-timer'),null);
  assert.match(await readFile(new URL('previews/home-session-timer.html',dist),'utf8'),/data-home-layout="66"/);
});

test('active pages retain presets, keep navigation local and use existing community destinations', async () => {
  const {links} = parse(await readFile(new URL('../site.config.yaml', import.meta.url), 'utf8'));
  for (const page of designPages) {
    const html = renderDesignPage(page.slug);
    if (page.file !== '34.html') assert.doesNotMatch(html, /data-spider-unoutlined|home-selected\.css|data-home-layout=/);
    assert.match(html, /<html data-villow-site/);
    assert.match(html, /class="preview-rail study-navigation"/);
    for (const href of ['/faq','/privacy',links.reddit,links.discord]) assert.ok(html.includes(`href="${href}"`), `${page.path}: ${href}`);
    assert.doesNotMatch(html, /href="http:\/\/127\.0\.0\.1:4411\//);
    assert.ok(!links.terms || html.includes(`href="${links.terms}"`));
  }
  assert.equal(siteLink('/download#costs'), '/running-villow#free-limits');
  assert.equal(siteLink('/download#inviting-friends'), '/running-villow#friends-cant-join');
  assert.equal(siteLink('/running-villow#leaving'), '/hosting-details#leaving');
  assert.match(renderDesignPage('get-involved'), /help-notes-compact help-notes-honey-light/);
  assert.match(renderDesignPage('get-involved'), /href="\/partners">Partner with Villow/);
  assert.match(renderDesignPage('partners'), /href="\/contact#contact">Get in touch/);
  assert.match(renderDesignPage('get-involved'), /aria-label="Version J: Honey light" aria-current="page"/);
  assert.equal(siteLink('/previews/support-compact#supporter-notes'), '/get-involved#supporter-notes');
  assert.equal(siteLink('/previews/support-words#supporter-notes'), '/get-involved#supporter-notes');
  assert.match(renderDesignPage('design-concepts'), /concepts-ai-g/);
  assert.match(renderDesignPage('index'), /<h2>Project<\/h2><ul><li><a href="\/design-concepts">/);
  assert.deepEqual(designPages.filter(page=>page.file.startsWith('time-')).map(page=>page.file),['time-u.html']);
  for(const key of 'abcdefghijklmqrstuv')assert.equal(siteLink('/time-'+key+'.html#trends'),'/time-usage#trends');
  for(const slug of ['panorama','explorer','pick-a-topic','by-product','trends-first']){
    const path='/previews/time-'+slug;
    assert.equal(siteLink(path+'#extension'),'/time-usage#extension');
    assert.match(await readFile(new URL(path.slice(1)+'.html',dist),'utf8'),/data-study-page="time" data-preview="u"/);
  }
  const guide = renderDesignPage('time-usage');
  assert.deepEqual([...guide.matchAll(/aria-label="Version ([^"]+)"/g)].map(m=>m[1]),['U: By product']);
  assert.doesNotMatch(guide,/time-reader|Enlarge|Sample activity|data-limit-day|time-usage\/(?:desktop\/)?(?:recent|ratings|channels)\./);
  assert.match(guide, /class="tu-channels"/);
  assert.match(guide, /class="tu-rate"/);
  assert.match(guide, /Rated worth it/);
  assert.match(guide, /Skipped \(%\)/);
  assert.match(guide,/data-sheet="history"[\s\S]*?id="trends"[^>]+data-view-tab="3"/);
  assert.equal((guide.match(/<picture data-date="/g)||[]).length,14);
  for (const [,day] of guide.matchAll(/<picture data-date="(\d+)"/g)) {
    for (const screen of ['day-'+day+'-side','history-'+day,'phone-'+day]) {
      assert.ok(guide.includes('/_design/assets/time-usage/tour/'+screen+'.png'));
    }
  }
  const home=renderDesignPage('index');
  assert.match(home, /class="n-devices" id="across-devices"/);
  assert.match(home, /Consider unsubscribing from this channel/);
  assert.match(home, /Rory, Somehow/);
  assert.doesNotMatch(home, /data-rating-presets|viewing-review-example\.js/);
  assert.match(home, /class="n-device-set-laptop"/);
  assert.match(home, /class="n-device-set-tablet"/);
  assert.match(home, /class="n-device-set-phone"/);
  assert.doesNotMatch(home, /device-landscape-art|device-feed-art|device-iteration-art/);
  for (const path of ['/previews/home-cross-device','/previews/home-laptop-to-phone','/previews/home-device-coverage','/previews/home-device-landscapes','/previews/home-device-feed','/previews/home-device-view','/previews/home-device-outlines','/previews/home-device-cards','/previews/home-device-silhouettes','/previews/home-device-outline','/previews/home-device-set','/previews/home-phone-shorter','/previews/home-phone-smaller','/previews/home-phone-squarer','/previews/home-phone-slimmer','/previews/home-phone-true','/previews/home-phone-clear']) {
    assert.equal(designAliases[path], '/');
    assert.equal(siteLink(path + '#across-devices'), '/#across-devices');
    const aliasPage = await readFile(new URL(path.slice(1) + '.html', dist), 'utf8');
    assert.match(aliasPage, /class="n-device-set-laptop"/);
  }
  assert.match(home, /shared-video-stair-cat\.webp/);
  assert.match(home, /watch-together-wide-eyed-cat\.webp/);
  assert.match(home, /she’s crawling out of the depths/);
  assert.doesNotMatch(home, /class="r-watch-(?:state|runtime)"/);
  assert.equal(siteLink('/concepts-g.html#ai'), '/design-concepts#ai');
  assert.equal(siteLink('/previews/concepts-g#ai'), '/design-concepts#ai');
  assert.deepEqual(designPages.filter(page => page.file.startsWith('concepts-')).map(page => page.file), ['concepts-g.html','concepts-i.html','concepts-j.html']);
  const topics = slug => [...renderDesignPage(slug).matchAll(/<section class="cb-section [^"]+" id="([^"]+)"/g)].map(match => match[1]).sort();
  const original = topics('design-concepts');
  assert.equal(original.length, 10);
  assert.deepEqual(topics('previews/concepts-notebook'), original);
  assert.deepEqual(topics('previews/concepts-themes'), original);
  for (const preset of ['a','b','c','d','e','f','h']) {
    const path = `/previews/concepts-${preset}`;
    assert.equal(siteLink(`/concepts-${preset}.html#ai`), '/design-concepts#ai');
    assert.equal(siteLink(`${path}#ai`), '/design-concepts#ai');
  }
  assert.deepEqual(designPages.filter(page => /^help-/.test(page.file)).map(page => page.file), ['help-j.html']);
  for (const name of ['sage','margin','label','marks','type','horizons','field-notes','little-prints','emboss','bookcloth','endpapers','garden-icons','meadow-print','cut-leaves','leaf-tracings','leaf-shadows','sun-prints','honey-light','river-mist','clay-sage']) {
    assert.equal(siteLink(`/previews/support-${name}?example-messages=1#supporter-notes`), '/get-involved?example-messages=1#supporter-notes');
  }
});

test('only active browser dependencies are packaged, including the shared touch module', async () => {
  const assets = await collectDesignAssets();
  for (const name of ['recent.jpg','channels.png','desktop/channels.png','ratings.png','desktop/ratings.png']) {
    assert(!assets.has('assets/time-usage/'+name));
  }
  assert(!assets.has('help-support-showcase.js'));
  assert(!assets.has('help-support-experiments.css'));
  assert.ok(assets.has('assets/supporter-nature/leaf-shadows.svg'));
  assert(!assets.has('assets/supporter-nature/sun-prints.svg'));
  assert.ok(assets.has('horizontal-swipe.js'));
  assert.ok(assets.has('assets/villow-home-scene.html'));
  for (const {thumbnail} of DEMO_VIDEOS) assert.ok(assets.has(`images/extension-story/${thumbnail}`), thumbnail);
  assert.ok(assets.has('assets/navigation-fonts/Nunito-VariableFont_wght.ttf') || [...assets].some(name => /nunito/i.test(name)));
  for (const name of assets) {
    assert.doesNotMatch(name, /(?:^|\/)(?:_archive|qa|\.)|\.(?:mjs|ts|md)$/);
    assert.ok((await stat(new URL('_design/' + name, dist))).isFile(), name);
  }
});

test('the dev server serves styles after a preset is retired without restarting', async () => {
  const middleware = [];
  const design = {designPages:[{file:'help-j.html'}], designFileRoutes:{}};
  const server = {
    watcher:{add(){}, on(){}},
    middlewares:{use(handler){ middleware.push(handler); }},
    environments:{ssr:{runner:{import:async () => design}}},
  };
  siteDesignIntegration().hooks['astro:server:setup']({server});
  async function request(url) {
    let status, headers, body;
    const response = {
      writeHead(code, fields) { status = code; headers = fields; },
      end(content) { body = content; },
    };
    await middleware.at(-1)({url}, response, error => { if (error) throw error; });
    return {status, headers, body};
  }
  const style = '/_design/help-support-presets.css';
  const styled = await request(style);
  assert.equal(styled.status, 200);
  assert.match(styled.headers['Content-Type'], /^text\/css/);
  assert.match(styled.body.toString(), /\.help-supporters/);

  // The page renderer has switched to a new route table while this server is still running.
  design.designPages = [{file:'contact-a.html'}];
  design.designFileRoutes = {'help-j.html':'/contact'};
  assert.equal((await request(style)).status, 404);
  assert.equal((await request('/_design/secondary-preview.css')).status, 200);
  assert.equal((await request('/help-j.html?sample=1')).headers.Location, '/contact?sample=1');

  // A request during regeneration must not cache an unsuccessful scan.
  design.designPages = [{file:'missing-regression-test-page.html'}];
  await assert.rejects(request(style), {code:'ENOENT'});
  design.designPages[0].file = 'help-j.html';
  assert.equal((await request(style)).status, 200);
});

test('only the manual setup choice links to the walkthrough', async () => {
  const entries = [];
  for (const file of await readdir(dist, {recursive:true})) {
    if (!file.endsWith('.html') || file.startsWith('_design')) continue;
    const html = await readFile(new URL(file.replaceAll('\\', '/'), dist), 'utf8');
    for (const link of html.matchAll(/<a\b[^>]*href="\/previews\/manual-setup(?:[?#][^"]*)?"[^>]*>(.*?)<\/a>/gs)) {
      entries.push([file, link[1]]);
    }
  }
  const setupPaths = [
    ...setupStudies.map(([, ,path])=>path),
    siteLink('setup-instructions-b.html'),
    ...Object.keys(designAliases).filter(path=>designAliases[path]==='/download'),
  ];
  assert.deepEqual(entries.map(([file,label])=>[file.replaceAll('\\','/'),label]).sort(),
    setupPaths.map(path=>[path.slice(1)+'.html','Set up manually']).sort());
  assert.doesNotMatch(await readFile(new URL('sitemap.xml', dist), 'utf8'), /manual-setup/);
});

test('desktop setup resolves every detected store badge in the local build', async () => {
  const html = renderDesignPage('setup-instructions');
  const groups = [...html.matchAll(/data-badge-base="([^"]+)" data-desktop-only/g)];
  assert.equal(groups.length, 2);
  for (const [, base] of groups) {
    for (const {file} of extensionStores) {
      const url = new URL(base + file, 'https://local.test/setup-instructions');
      assert.ok((await stat(new URL(url.pathname.slice(1), dist))).isFile(), url.pathname);
    }
  }
});

test('rendered page resources all resolve inside the local build', async () => {
  for (const page of [...designPages, ...['privacy','faq','app-privacy','site-privacy','extension-privacy'].map(slug=>({slug,path:'/'+slug}))]) {
    const html = await readFile(new URL(page.slug + '.html', dist), 'utf8');
    for (const tag of html.matchAll(/<(?:script|link|img|image|use|video|audio|source)\b[^>]*>/g)) {
      if (/rel="canonical"/.test(tag[0])) continue;
      for (const match of tag[0].matchAll(/\s(?:src|href|poster)="([^"]+)"/g)) {
        if (/^(?:data:|#)/.test(match[1])) continue;
        const url = new URL(match[1], 'https://local.test' + page.path);
        assert.equal(url.hostname, 'local.test', `${page.path}: external asset ${match[1]}`);
        assert.ok((await stat(new URL(url.pathname.slice(1), dist))).isFile(), `${page.path}: ${url.pathname}`);
      }
    }
  }
});

test('normal public builds stop without explicit release approval', () => {
  const env = {...process.env};
  delete env.VILLOW_PUBLIC_RELEASE_APPROVED;
  const result = spawnSync(process.execPath, ['scripts/release-guard.mjs'], {env,encoding:'utf8'});
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Public release is disabled/);
});
