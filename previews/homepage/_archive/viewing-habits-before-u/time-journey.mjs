import {socialPath} from './time-app-charts.js';
import {setupChoiceIcons} from './setup-choice-icons.mjs';

// The overview is readable without operating any controls. The two original
// plots remain available, with their independent time bases, for closer reading.
const pencil=`<svg aria-hidden="true" class="tj-pencil" viewBox="0 0 220 18" preserveAspectRatio="none">
  <path d="M3 12Q81 -5 213 8Q220 8 217 12Q95 5 6 16Q0 16 3 12Z" fill="#e7b25c"/>
  <path d="M42 13Q108 6 181 14" fill="none" stroke="#e7b25c" stroke-linecap="round" stroke-width="2"/>
</svg>`;
const branch=`<svg class="tj-branch" viewBox="0 0 146 99" fill="none" aria-hidden="true">
  <path d="M9 91C54 95 74 53 114 27M72 63Q85 45 75 20M42 84Q57 66 43 48M88 48Q108 38 128 47" stroke="#396857" stroke-width="3" stroke-linecap="round"/>
  <path d="M48 71C30 66 27 51 29 39C44 42 53 51 48 71Z" fill="#6ba582"/>
  <path d="M77 40C56 30 64 13 69 7C85 15 84 27 77 40Z" fill="#afc983"/>
  <path d="M92 43Q101 13 131 13Q131 37 92 43" fill="#518969"/>
  <path d="M63 72Q80 58 101 66Q89 87 63 72Z" fill="#86b69a"/>
  <path d="M118 47Q110 35 121 32Q127 27 133 40Q146 42 141 51Q140 56 131 55Q122 67 116 58Q110 54 118 47Z" fill="#f0b56d"/>
  <circle cx="128" cy="48" r="5" fill="#79482a"/>
</svg>`;

// Keep the names next to the seven shortcuts, including at phone widths.
const shortcutArt={
  trends:'M3 4v16h18M6 14l4-4 4 3 6-8',
  daily:'M5 20V12M12 20V4M19 20V9',
  sources:'M7 2h10M4 5h16M5 9h14q3 0 3 3v6q0 3-3 3H5q-3 0-3-3v-6q0-3 3-3Z',
  ratings:'M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Z',
  hours:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  week:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM8 3v4M16 3v4M3 10h18M8 15h.15M12 15h.15M16 15h.15',
  timeline:'M4 6h6m4 0h6M4 12h13M4 18h3m4 0h9M8 4v4M14 10v4M17 16v4',
  videos:'M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM10 9l5 3-5 3Z',
  channels:'M3 6h14v15H3ZM7 11a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM5 19c0-5 10-5 10 0M7 2h14v15',
  review:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
};
export function shortcut(key){
  if(key==='extension')return setupChoiceIcons.extension;
  if(key==='members')return `<svg viewBox="0 0 256 256" fill="currentColor" width="24" height="24" aria-hidden="true"><path d="${socialPath}"/></svg>`;
  if(key==='group')return `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" aria-hidden="true">
    <path opacity=".28" d="M2 11l7-6 6 3 7-5v17H2Z"/>
    <path d="M2 16l7-5 6 3 7-5v11H2Z"/>
    <path d="M2 11l7-6 6 3 7-5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" width="21" height="21" aria-hidden="true"><path d="${shortcutArt[key]}"/>${key==='sources'?'<path d="M10 11.5l6 3.5-6 3.5Z" fill="currentColor" stroke="none"/>':''}</svg>`;
}
const chapters=[
  ['daily','Daily use','Select a day to see what you watched and how you rated it. The green line shows the limit you had that day.'],
  ['sources','Sources','Which videos came from friends, playlists or subscriptions? Hover over a colour or tap a fortnight for the breakdown.'],
  ['ratings','Ratings','See how many minutes felt worth it, how many didn’t and how much you’ve yet to rate.'],
  ['hours','Time of day','Drag across the chart to set a watch-free time. Choose the people icon to compare routines.'],
  ['week','Day of week','Hover over a weekday to check its average and limit. Select the bar to adjust that day.'],
  ['group','Group total','Select a name to highlight their time in the group total. Use the eyes to change who counts.'],
  ['members','Members','Select a name to follow their line across fortnights. Use the eyes to choose whose lines you see.'],
];

const explanations={
  daily:'Which days went over the green line? Pick a bar to see what you watched and how you rated it. Use Daily limits to plan for busier days.',
  sources:'Do you spend more time on subscriptions or recommendations? Use the colour key to hide sources, then check a fortnight for the breakdown.',
  ratings:'One long film can take up more time than ten clips. Use the colour key to see how many minutes felt worth it, and how many you haven’t rated yet.',
  hours:'If a quick look turns into a late night, pick the days in Daily limits and drag across the chart to set aside watch-free time.',
  week:'A single limit might suit your weekdays but leave too little time on Saturday. Compare your averages, then select a day to adjust its limit.',
  group:'Is your group watching less over time? Pick a name in People to highlight their share of each fortnight. Use the eyes to change who counts.',
  members:'A group total can hide individual patterns. Use the eyes in People to compare your time with a friend’s or follow the group average.',
};

export function reading(trend) {
  return `<details class="tj-reading">
    <summary>See the trends in Villow</summary>
    <div><figure>${trend('average')}<figcaption>Each point averages the 30 days up to that date.</figcaption></figure>
    <figure>${trend('worth')}<figcaption>Each point covers 30 videos rated Worth it or Not worth it, in watch order. Some days have no ratings.</figcaption></figure></div>
  </details>`;
}

function opening(guided,trend){
  if(!guided) return `<section id="trends" class="tj-open">
    <h1>Where does <em>your time${pencil}</em> go?</h1>
    <p>Villow tracks your daily average and the percentage of videos you rate worth watching. Pick a day, follow a habit or see how your group compares.</p>
    ${reading(trend)}
  </section>`;
  return `<section id="trends" class="tj-letter">
    <span class="tt-label">Time usage</span>
    <h1>From an hour a day<br>to <em>half an hour.</em>${branch}</h1>
    <p>Here the daily average fell by half in eight weeks. Of the last 30 videos rated, <strong>26 felt worth watching.</strong></p>
    ${reading(trend)}
  </section>`;
}

export function journey(preset, board, trend){
  const guided=preset==='l';
  return opening(guided,trend)+explorer(board,guided);
}

export function explorer(board,guided=false,guide=null,linkTopics=false){
  const anchors=linkTopics?{hours:'when-you-watch',group:'group-usage'}:{};
  return `<section id="daily-use" class="tj-demo" aria-label="Time usage">
      <div class="tj-stage">
        <nav class="tj-index" aria-label="Time usage views">
          ${chapters.map(([key,label,text],i)=>`<button type="button" title="${label}"${anchors[key]?` id="${anchors[key]}"`:''} data-view="${key}" data-help="${guided?text:explanations[key]}"${i===0?' aria-current="step"':''}>${guided?'<i aria-hidden="true"></i>':shortcut(key)}${label}</button>`).join('')}
        </nav>
        <div class="tj-main">
          ${guide??`<header class="tj-hint">
            <div aria-live="polite"><h2>Daily use</h2><p>${guided?chapters[0][2]:explanations.daily}</p></div>
            <div class="tj-controls">
              ${guided?'<span class="tj-prompt">Scroll to follow along</span>':''}
              ${guided ? '<button type="button" data-run><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4L20 12L7 20Z"/></svg><span>Take a tour</span></button>' :
                '<button type="button" data-prev aria-label="Previous view"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5M11 6L5 12L11 18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg></button><span class="tt-sr" data-position>1 of 7</span>'}
              <button type="button" data-follow hidden>Resume guide</button>
              <button type="button" data-next aria-label="Next view">${guided?'':'<span>Next view</span>'}<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12H19M13 6L19 12L13 18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg></button>
            </div>
          </header>`}
          ${board('daily')}
        </div>
      </div>
    </section>`;
}
