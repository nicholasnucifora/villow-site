// The ring shapes, remaining arcs and end-of-feed notices follow the
// standalone extension in villow_extension/src/content/villow-content.js.
// Picking a scene here never changes the visitor’s YouTube settings.
const glyphs={
  seen:'<path d="M6.9 12s2.1-3.2 5.1-3.2S17.1 12 17.1 12s-2.1 3.2-5.1 3.2S6.9 12 6.9 12Z"/><circle cx="12" cy="12" r="1.55" stroke="none" fill="currentColor"/>',
  time:'<path d="M12 8.2V12h3.3"/>',
  watched:'<path d="M10.1 8.15 16.3 12 10.1 15.85Z" fill="currentColor" stroke="none"/>',
  saves:'<path d="M12 8.3v7.4M8.3 12h7.4"/>',
};

// Shorts is a page on YouTube, not a fourth limit in the extension toolbar.
const shortsIcon = `<svg class="vx-shorts-mark" aria-hidden="true" width="28" height="28" viewBox="0 0 24 24">
  <path fill="currentColor" fill-rule="evenodd" d="M13.8 1.1a4.7 4.7 0 0 1 4.3 8.35l-1.85.95a4.7 4.7 0 0 1 1.7 8.7l-7.75 3.8a4.7 4.7 0 0 1-4.3-8.35l1.85-.95a4.7 4.7 0 0 1-1.7-8.7ZM9.8 8.5v7l6.2-3.5Z"/>
</svg>`;

function ring(key){
  return `<svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round">
    <circle cx="12" cy="12" r="10"/>
    ${glyphs[key]}
  </svg>`;
}

function video(image,title,length){
  return `<div class="vx-video">
    <div><img data-still="${image}" alt=""><span>${length}</span></div>
    ${title}
  </div>`;
}

function notice(end){
  return `<div class="vx-notice"><strong>${end}</strong>
    Villow has stopped the feed from loading more. You can pick it up again tomorrow.
  </div>`;
}

function shortsPicker(){
  return `<div class="vx-shorts">
    <strong>${shortsIcon}Set your Shorts limit for today</strong>
    <div class="vx-minutes" role="group" aria-label="Shorts scrolling time in minutes">
      ${[5,10,15,20,30].map(n=>`<button type="button" data-minutes="${n}" aria-pressed="false">
        <b>${n}</b> minutes ${n===5?'<span>Recommended</span>':''}
      </button>`).join('')}
      <label>Custom <input type="number" min="1" max="1440" step="1" inputmode="numeric" aria-label="Custom minutes for Shorts" aria-describedby="vx-shorts" placeholder="e.g. 7"> minutes</label>
    </div>
  </div>`;
}

const examples=[
  {
    key:'seen',title:'Home recommendations',
    intro:'Give your Home feed a last row. Choose how many different videos you want to see each day and Villow stops loading more.',
    detail:'After 50 recommendations, you can still pick from what’s on screen. This limit won’t cut a video short.',
    scene:`<div class="vx-feed">
      ${video('c-thumb-garden','A small herb garden','13:04')}
      ${video('c-thumb-mountain','A walk through the valley','18:16')}
    </div>${notice('That’s 50 recommendations for today.')}`,
  },
  {
    key:'time',title:'Time on YouTube',
    intro:'Set a daily limit for browsing and watching. Less scrolling leaves more time to watch. When time runs out, the feed stops loading.',
    detail:'After 10 minutes of browsing, you can still start this 29-minute video. Villow pauses it 20 minutes in. You decide whether to continue.',
    scene:`<div class="vx-clock">10m of 30m on YouTube today</div>
      ${video('c-thumb-mountain','A hike to the summit','29:00')}`,
  },
  {
    key:'watched',title:'Videos per day',
    intro:'Choose how many videos to watch each day. A clip counts as much as a film. Is the next one worth one of your picks?',
    detail:'You’ve watched five videos. You can replay any of them. Open a sixth and Villow pauses it so you can decide whether to watch.',
    scene:`<div class="vx-watched">
      ${video('i-thumb-rain','Rain on the window','2:00')}
      ${video('c-thumb-garden','A small herb garden','13:04')}
      ${video('c-thumb-pasta','Fresh pasta by hand','14:42')}
      ${video('h-thumb-shelf','Building a shelf','18:05')}
      ${video('c-thumb-mountain','A day in the mountains','1:00:00')}
    </div>${notice('That’s 5 videos watched today.')}`,
  },
  {
    key:'shorts',title:'Shorts scrolling',
    intro:'Pick individual Shorts or set a daily scrolling limit to split across visits. Shorts count towards your YouTube time too.',
    detail:'Choose a time before you start scrolling. Once you’ve used it up, scrolling stops until tomorrow.',
    scene:shortsPicker(),
  },
];

function choice({key,title,intro}){
  return `<label class="vx-choice">
    <input type="radio" name="youtube-example" value="${key}" aria-describedby="vx-${key}" ${key==='seen'?'checked':''}>
    ${key==='shorts'?shortsIcon:ring(key)}<span><strong>${title}</strong><span>${intro}</span></span>
    <svg class="vx-cue" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </label>`;
}

function preview(){
  return `<figure class="vx-example">
    <div class="vx-context" aria-hidden="true">
      ${examples.map(({key,intro})=>`<div data-limit="${key}"${key==='seen'?'':' inert'}>${intro}</div>`).join('')}
    </div>
    <div class="vx-window">
      <div class="vx-top" role="group" aria-label="Preview a YouTube limit">
        <img src="assets/extension-youtube-logo.png" alt="YouTube">
        ${examples.filter(({key})=>key!=='shorts').map(({key,title})=>`<button type="button" data-ring="${key}" aria-pressed="${key==='seen'}" aria-label="${title}" title="${title}">${ring(key)}</button>`).join('')}
      </div>
      <div class="vx-scenes">
        ${examples.map(({key,scene})=>`<div data-limit="${key}"${key==='seen'?'':' inert'}>${scene}</div>`).join('')}
      </div>
    </div>
    <figcaption aria-live="polite" aria-atomic="true">
      ${examples.map(({key,detail})=>`<div id="vx-${key}" data-limit="${key}"${key==='seen'?'':' inert'}>${detail}</div>`).join('')}
    </figcaption>
  </figure>`;
}

export function extensionExamples(){
  return `<section class="vx">
    <header class="hb-guide"><div>
      <h2>Give YouTube a&nbsp;stopping point.</h2>
      <p>The browser extension works on YouTube, with or without the Villow app. Choose one daily limit or combine a few.</p>
    </div></header>
    <div class="vx-picker">
      <div class="vx-options" role="radiogroup" aria-label="Daily limit examples on YouTube">
        ${examples.map(choice).join('')}
      </div>
      ${preview()}
    </div>
    <div class="vx-connect">
      ${ring('saves')}
      <p><strong>Watching in the Villow app?</strong> Connect the extension to send your picks from YouTube to your feed. You can limit daily saves by number or total length. <button type="button" data-youtube-sources>See time spent on saved videos and Shorts</button></p>
    </div>
  </section>`;
}
