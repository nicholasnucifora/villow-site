import {studyNavigation} from './study-navigation.mjs';
import {sharingNote, studyArtwork} from './comparison-art.mjs';

// Keep saved links to the old pond and Viewing habits studies working.
export const retiredHomeRefinements = [
  'clear-focus','five-videos','golden-hour','stillwater','two-pads',
  'drifting-petal','koi','porcelain','jade','apricot',
  'habits-link','habits-switch','habits-preview',
].map((slug,i)=>({key:String(53+i),path:'/previews/home-'+slug}))
  .concat({key:'67',path:'/previews/home-habits-late'},
    {key:'69',path:'/previews/home-session-timer'});

export const homeRefinements = [
  {key:'66',label:'Four comparisons',path:'/'},
];
const selectedHome = homeRefinements.find(({path})=>path==='/').key;
export function homeNavigation(key = selectedHome) {
  return studyNavigation(key, homeRefinements.map(({key,label})=>[key,label]));
}

// All layouts use Soft Nunito's landscape and lower edge.
const wave = '<svg class="home-horizon" aria-hidden="true" viewBox="0 0 1440 40" preserveAspectRatio="none"><path fill="#fbfaf3" d="M0 2C360 51 1080 51 1440 2V40H0Z"/></svg>';

const finish = `<svg class="finish-icon" viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <circle cx="48" cy="48" r="42" fill="#d6eddb"/>
    <circle cx="48" cy="48" r="32" fill="#268269"/>
    <path d="m32 48 11 11 21-23" stroke="#fffdf2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <h3 tabindex="-1">That’s your feed for today.</h3>
  <canvas class="finish-burst" aria-hidden="true"></canvas>`;

// The selected homepage keeps these four comparisons together.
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

export function renderHomeStudy(source, key = selectedHome) {
  let html = source
    .replace(/<!-- study-navigation:start -->[\s\S]*?<!-- study-navigation:end -->/, homeNavigation(key))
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
  // 66 keeps the examples on the page, with setup as the next action.
  html = html.replaceAll('Villow · Homepage 34', `Villow · Homepage ${key}`)
    .replace(/<p>In <a [^>]+>Time Usage<\/a>, Villow suggests[^<]*<\/p>/,
      '<p>Villow uses what you watch, skip and rate to suggest changes to your feed and limits. You see why each suggestion came up. You decide what changes.</p>')
    .replace(/Explore <a [^>]+>when you watch<\/a> by day or hour\./,'See when you watch by day or hour.');
  return html;
}
