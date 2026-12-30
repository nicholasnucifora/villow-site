import {studyNavigation, studies} from './study-navigation.mjs';
import {sharingNote, studyArtwork} from './comparison-art.mjs';

// Keep the first round's local bookmarks working.
export const homeRefinements = [
  {key:'53', label:'Paddle', path:'/previews/home-clear-focus'},
  {key:'54', label:'Peek', path:'/previews/home-five-videos'},
  {key:'55', label:'Basking', path:'/previews/home-golden-hour'},
  {key:'56', label:'Cel shading', path:'/previews/home-stillwater'},
  {key:'57', label:'Petal hat', path:'/previews/home-two-pads'},
  {key:'58', label:'Follow me', path:'/previews/home-drifting-petal'},
  {key:'59', label:'Underwater', path:'/previews/home-koi'},
  {key:'60', label:'Duckling', path:'/previews/home-porcelain'},
  {key:'61', label:'Dragonfly', path:'/previews/home-jade'},
  {key:'62', label:'Lily nap', path:'/previews/home-apricot'},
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

function comparison(html, useStudyArtwork) {
  return html
    .replace(/(<section class="xl-compare-row [^>]+data-xl-topic="(\w+)"[\s\S]*?<div class="xl-pair">)/g,
      (_, row, topic) => row + `<p class="topic-question">${comparisons[topic].question}</p>`)
    .replace(/(<article id="xc-(\w+)-(pattern|villow)"[^>]*>[\s\S]*?)<\/article>/g, (_, cell, topic, side) => {
      const label = side === 'pattern' ? 'Other apps' : 'Villow';
      const heading = /<div class="rd-inline-heading" aria-hidden="true">[^<]+<\/div>/;
      const [lead, detail] = comparisons[topic][side];
      if (topic === 'streaks') cell = cell.replace(/<figcaption>.*?<\/figcaption>/, '');
      if (topic === 'usage') cell = cell.replaceAll('App Usage', 'Time Usage');
      if (useStudyArtwork) cell = studyArtwork(cell, topic, side);
      const explanation = useStudyArtwork && topic === 'social' && side === 'villow'
        ? detail.replace(' can ', ` ${sharingNote} `) : detail;
      const answer = `<p><span class="comparison-name">${label}</span> ${lead} <span class="comparison-detail">${explanation}</span></p>`;
      return cell.replace(heading, '').replace(/<p>[^<]+<\/p>\s*$/, answer) + '</article>';
    });
}

export function renderHomeStudy(source, key = '34') {
  const selected = key === '34';
  const useStudyArtwork = selected || key === '53';
  let html = source
    .replace(/<!-- study-navigation:start -->[\s\S]*?<!-- study-navigation:end -->/, studyNavigation(key, choices))
    .replace('</head>', '<link rel="stylesheet" href="home-selected.css"><script type="module" src="home-confetti.js"></script></head>')
    .replace('<body ', `<body data-home-layout="${key}" `)
    .replace('<div class="p27-scenery"', wave + '<div class="p27-scenery"')
    .replace(/(<div class="ifs-complete wf-complete"[^>]*>).*?<\/h3>/, '$1' + finish)
    .replace('data-xc-mode="switch"', 'data-xc-mode="switch" data-show-both');
  html = comparison(html, useStudyArtwork);
  html = html.replace('<footer class="n-footer shared-preview-footer"', '<footer data-spider-unoutlined class="n-footer shared-preview-footer"');
  const attribution = html.match(/<p class="rd-attribution i-width">.*?<\/p>/)?.[0];
  if (attribution) html = html.replace(attribution,'').replace('<div class="shared-footer-bottom">', attribution + '<div class="shared-footer-bottom">');
  if (useStudyArtwork) html = html.replace('</head>', '<link rel="stylesheet" href="usage-devices.css"><link rel="stylesheet" href="beside-video.css"><link rel="stylesheet" href="comparison-art.css"><script type="module" src="comparison-art.js"></script></head>');
  if (selected) return html;
  return html
    .replaceAll('Villow · Homepage 34', `Villow · Homepage ${key}`)
    .replace('</head>', '<link rel="stylesheet" href="home-refinements.css"></head>')
    .replace('<body ', `<body data-home-study="${key}" `)
    .replace('A feed you<br>can finish.', 'A feed you<br><span>can finish.</span>')
    .replace('Your watching. Your choice.', 'Your watching. <span>Your choice.</span>')
    .replace('Invite friends, add videos to a shared queue and watch in sync.', 'Up to 10 people can share a queue and watch in sync.');
}
