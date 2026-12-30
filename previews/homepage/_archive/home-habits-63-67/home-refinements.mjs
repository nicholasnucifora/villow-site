import {habitPreview} from './habit-preview.mjs';
import {studyNavigation, studies} from './study-navigation.mjs';
import {sharingNote, studyArtwork} from './comparison-art.mjs';

// Numeric and named bookmarks for the retired pond studies lead back to 34.
export const retiredHomeRefinements = [
  'clear-focus','five-videos','golden-hour','stillwater','two-pads',
  'drifting-petal','koi','porcelain','jade','apricot',
].map((slug,i)=>({key:String(53+i),path:'/previews/home-'+slug}));

export const homeRefinements = [
  {key:'63',label:'Direct link',path:'/previews/home-habits-link'},
  {key:'64',label:'Second look',path:'/previews/home-habits-switch'},
  {key:'65',label:'Quick preview',path:'/previews/home-habits-preview'},
  {key:'66',label:'In context',path:'/previews/home-habits-comparison'},
  {key:'67',label:'After the tour',path:'/previews/home-habits-late'},
];
const choices = [...studies, ...homeRefinements.map(({key, label}) => [key, label])];

// All layouts use Soft Nunito's landscape and lower edge.
const wave = '<svg class="home-horizon" aria-hidden="true" viewBox="0 0 1440 40" preserveAspectRatio="none"><path fill="#fbfaf3" d="M0 2C360 51 1080 51 1440 2V40H0Z"/></svg>';

const finish = `<svg class="finish-icon" viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <circle cx="48" cy="48" r="42" fill="#d6eddb"/>
    <circle cx="48" cy="48" r="32" fill="#268269"/>
    <path d="m32 48 11 11 21-23" stroke="#fffdf2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <h3 tabindex="-1">That’s your feed for today.</h3>
  <canvas class="finish-burst" aria-hidden="true"></canvas>`;

// All homepage presets share the same four comparisons.
const comparisons = {
  streaks: {
    question: 'Does a day off break your streak?',
    pattern: ['reset your streak when you miss a day.', 'Keeping the streak becomes the reason to return.'],
    villow: ['counts days off toward your streak.', 'It resets if you raise the daily viewing limit you set.'],
  },
  sidebar: {
    question: 'What’s next after this video?',
    pattern: ['show you what to watch next.', 'It’s tempting to line up just one more.'],
    villow: ['shows what you planned to do next.', 'Seeing your plans makes it easier to close the tab.'],
  },
  usage: {
    question: 'How easy is it to check your time?',
    pattern: ['bury watch time in settings or leave it out.', 'The harder it is to find, the less often you check.'],
    villow: ['keeps watch time and limits within reach.', 'You can check in and adjust as you go.'],
  },
  social: {
    question: 'What’s worth counting?',
    pattern: ['show likes and follower counts publicly.', 'There’s always a bigger number to chase.'],
    villow: ['has no public likes or follower counts.', 'You and your friends can reflect on time spent watching.'],
  },
};

function comparison(html) {
  return html
    .replace(/(<section class="xl-compare-row [^>]+data-xl-topic="(\w+)"[\s\S]*?<div class="xl-pair">)/g,
      (_, row, topic) => row + `<p class="topic-question">${comparisons[topic].question}</p>`)
    .replace(/(<article id="xc-(\w+)-(pattern|villow)"[^>]*>[\s\S]*?)<\/article>/g, (_, cell, topic, side) => {
      const label = side === 'pattern' ? 'Other apps' : 'Villow';
      const heading = /<div class="rd-inline-heading" aria-hidden="true">[^<]+<\/div>/;
      const [lead, detail] = comparisons[topic][side];
      if (topic === 'streaks') cell = cell.replace(/<figcaption>.*?<\/figcaption>/, '');
      if (topic === 'usage') cell = cell.replaceAll('App Usage', 'Time Usage');
      cell = studyArtwork(cell, topic, side);
      const explanation = topic === 'social' && side === 'villow'
        ? detail.replace(' can ', ` ${sharingNote} `) : detail;
      const answer = `<p><span class="comparison-name">${label}</span> ${lead} <span class="comparison-detail">${explanation}</span></p>`;
      return cell.replace(heading, '').replace(/<p>[^<]+<\/p>\s*$/, answer) + '</article>';
    });
}

export function renderHomeStudy(source, key = '34') {
  const selected = key === '34';
  let html = source
    .replace(/<!-- study-navigation:start -->[\s\S]*?<!-- study-navigation:end -->/, studyNavigation(key, choices))
    .replace('</head>', '<link rel="stylesheet" href="home-selected.css"><script type="module" src="home-confetti.js"></script></head>')
    .replace('<body ', `<body data-home-layout="${key}" `)
    .replace('<div class="p27-scenery"', wave + '<div class="p27-scenery"')
    .replace(/(<div class="ifs-complete wf-complete"[^>]*>).*?<\/h3>/, '$1' + finish)
    .replace('data-xc-mode="switch"', 'data-xc-mode="switch" data-show-both');
  html = comparison(html);
  html = html.replace('<footer class="n-footer shared-preview-footer"', '<footer data-spider-unoutlined class="n-footer shared-preview-footer"');
  const attribution = html.match(/<p class="rd-attribution i-width">.*?<\/p>/)?.[0];
  if (attribution) html = html.replace(attribution,'').replace('<div class="shared-footer-bottom">', attribution + '<div class="shared-footer-bottom">');
  html = html.replace('</head>', '<link rel="stylesheet" href="usage-devices.css"><link rel="stylesheet" href="beside-video.css"><link rel="stylesheet" href="comparison-art.css"><script type="module" src="comparison-art.js"></script></head>');
  if (selected) return html;
  return habitsStudy(html,key)
    .replaceAll('Villow · Homepage 34', `Villow · Homepage ${key}`)
    .replace('</head>', '<link rel="stylesheet" href="home-refinements.css"></head>')
    .replace('<body ', `<body data-home-study="${key}" `);
}

const arrow=`<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>`;
const miniChart=`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 19h18M6 14v-4m6 4V4m6 10V8"/></svg>`;
const look=`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>`;
const habitLink=(text,target='')=>`<a class="habit-link" href="time-u.html${target}">${text}${arrow}</a>`;

// Only the invitation changes. Keep the two interactive examples, the
// comparison artwork and the final setup action from the selected homepage.
function habitsStudy(html,key){
  html=html.replace(/<p>In <a [^>]+>Time Usage<\/a>, Villow suggests[^<]*<\/p>/,
      '<p>Villow uses what you watch, skip and rate to suggest changes to your feed and limits. You see why each suggestion came up. You decide what changes.</p>')
    .replace(/Explore <a [^>]+>when you watch<\/a> by day or hour\./,'See when you watch by day or hour.');
  const underExample=content=>html.replace(/(\s*<\/div>\s*<\/section>\s*<!-- watch-pattern:end -->)/,`<div class="habit-action">${content}</div>$1`);
  switch(key){
    case '63':
      return underExample(habitLink('Explore viewing habits'));
    case '64':
      return underExample(habitLink(miniChart+'Try the chart in Viewing habits','#when-you-watch'));
    case '65':
      return underExample(`<a class="habit-link" href="time-u.html" data-habit-preview>${look}Preview viewing habits</a>`)
        .replace('</body>',`${habitPreview(arrow)}</body>`);
    case '66':
      return html.replace('You can check in and adjust as you go.',habitLink('Explore viewing habits'))
        .replace('reflect on time spent watching.','reflect on time spent watching. '+habitLink('See group usage','#group-usage'));
    case '67':
      return html.replace('<div class="n-closing-stack">',`<aside class="habit-postscript i-width" id="viewing-habits" aria-labelledby="habits-question">
        <div aria-hidden="true" class="habit-prints">
          <img loading="lazy" width="536" height="300" src="assets/c-thumb-mountain.webp" alt="">
          <img loading="lazy" width="536" height="300" src="assets/c-thumb-garden.webp" alt="">
          <svg width="58" height="58" viewBox="0 0 60 60" fill="none">
            <circle cx="30" cy="30" r="29" fill="#fbc18d"/><circle cx="30" cy="30" r="23" fill="#fff9e6"/>
            <path d="M30 15v15l11 6" stroke="#30594f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div><h2 id="habits-question">Where did that hour go?</h2>
          <p>See how Villow breaks down a day, from the videos you chose to the time you spent scrolling.</p>
        </div>
        ${habitLink('Explore viewing habits','#history')}
      </aside><div class="n-closing-stack">`);
    default:throw Error('Unknown homepage study '+key);
  }
}
