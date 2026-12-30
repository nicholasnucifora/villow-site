import {socialPath} from './time-app-charts.js';
import {setupChoiceIcons} from './setup-choice-icons.mjs';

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
  ['daily','Daily use'],
  ['sources','Sources'],
  ['ratings','Ratings'],
  ['hours','Time of day'],
  ['week','Day of week'],
  ['group','Group total'],
  ['members','Members'],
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

export function explorer(board,guide) {
  const anchors={hours:'when-you-watch',sources:'activity-mix',group:'group-usage'};
  return `<section id="daily-use" class="tj-demo" aria-label="Time usage">
      <div class="tj-stage">
        <nav class="tj-index" aria-label="Time usage views">
          ${chapters.map(([key,label],i)=>`<button type="button" title="${label}"${anchors[key]?` id="${anchors[key]}"`:''} data-view="${key}" data-help="${explanations[key]}"${i===0?' aria-current="step"':''}>${shortcut(key)}${label}</button>`).join('')}
        </nav>
        <div class="tj-main">
          ${guide}
          ${board('daily')}
        </div>
      </div>
    </section>`;
}
