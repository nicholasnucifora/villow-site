import {examples} from './time-examples.mjs';

export const chapters = [
  {
    id: 'trends',
    title: 'How have things changed?',
    intro: 'In the Villow app, Time Usage shows how much you watch and how often you feel it was worth your time.',
    views: [{
      label: 'Trends', image: 'average', height: 448,
      alt: 'Average time spent per day over time.',
      second: {image: 'worth', height: 448, alt: 'Percentage of videos rated worth it, from earlier ratings to the latest.'},
      copy: '<strong>Average time spent per day</strong> looks back over the 30 days leading up to each date.',
      detail: '<strong>Percentage of videos rated worth it</strong> looks at the last 30 videos you rated Worth it or Not worth it. Each video counts once, however long it was.',
    }],
  },
  {
    id: 'daily-use',
    title: 'Where does your time go?',
    intro: 'From a fortnight of daily totals, follow a single day into your <strong>Viewing history</strong>.',
    views: [
      {
        label: 'Daily use', image: 'daily', height: 1120,
        alt: 'Daily use chart with a bar for each day and a line showing the limit in effect that day.',
        copy: 'Choose a day to see its channels and ratings. Select Timeline to open that day in Viewing history.',
      },
      {
        label: 'Timeline', image: 'timeline', height: 1342,
        alt: 'One Saturday in Viewing history, with morning and afternoon activity separated by a six-hour break.',
        copy: 'Follow one day, hour by hour. In the app, hover over a video or tap it to see what you watched and how you rated it.',
      },
      {
        label: 'Channels', image: 'channels',
        copy: 'Open Channels &amp; sources in Viewing history to see which channels you watched most over the past fortnight. Choose columns like time watched or how often you skipped videos.',
      },
    ],
  },
  {
    id: 'when-you-watch',
    title: 'When do you watch?',
    intro: 'Look for patterns across the week or throughout the day. If you spot a habit you’d like to change, your limits are right there.',
    views: [
      {
        label: 'Day of week', image: 'weekday', height: 1088,
        alt: 'When you watch, showing average time for each weekday over eight weeks.',
        copy: 'See your average for each day of the week. In Daily limits, you can change the limit for one weekday without affecting the others.',
      },
      {
        label: 'Time of day', image: 'hourly', height: 1120,
        alt: 'The Time of day chart shows how viewing is distributed from midnight to midnight.',
        copy: 'See which hours you tend to spend in Villow. You can set aside watch-free time right on the chart, for instance during dinner.',
      },
    ],
  },
  {
    id: 'activity-mix',
    title: 'What fills that time?',
    intro: 'In <strong>Activity mix</strong>, each bar shows your daily average for a fortnight. Switch between Sources and Ratings to see how that time breaks down.',
    views: [
      {
        label: 'Sources', image: 'sources', height: 1098,
        alt: 'Sources with a fortnight selected. The breakdown includes subscriptions, videos saved from YouTube, recommendations and browsing.',
        copy: 'See time spent browsing, watching subscriptions or following friends’ recommendations. Playlists and search are grouped with other sources.',
        detail: 'Connect the extension to see time on YouTube in that browser, including Shorts scrolling.',
      },
      {
        label: 'Ratings', image: 'ratings',
        copy: 'See how much time you spent on videos you rated Worth it or Not worth it. Videos you haven’t rated and those you marked Not sure stay separate.',
      },
    ],
  },
  {
    id: 'rate-recent',
    title: 'Was it worth your time?',
    intro: 'Rate a video as you watch, or open <strong>Rate recent</strong> to catch up on a few at once. Swipe or choose Worth it, Not worth it or Not sure. You can always leave a video unrated.',
    views: [{
      label: 'Rate recent', image: 'recent',
      copy: 'Your ratings help shape <strong>Suggested adjustments</strong>. If you skip most uploads from a channel, for example, Villow might suggest changing how often you see it. You can check the reasons and decide whether to make a change.',
    }],
  },
  {
    id: 'group-usage',
    title: 'How about your friends?',
    intro: 'If you and your friends choose to share your watch time, <strong>Group usage</strong> brings your totals together. Your video history and ratings stay out of this chart.',
    views: [
      {
        label: 'Group total', image: 'group', height: 1120,
        alt: 'The Group total chart shows each person’s contribution to the group’s time over four fortnights.',
        copy: 'See how much time the group spent watching each fortnight and how much each person contributed.',
      },
      {
        label: 'Members', image: 'members', height: 1120,
        alt: 'The Members chart showing the selected average alongside the group average.',
        copy: 'Follow your time alongside the group average. Choose the people you’d like to include in the comparison.',
      },
    ],
  },
];

export function capture({image, height, alt}, eager) {
  if (examples[image]) return examples[image]();
  return `<img src="assets/time-usage/${image}.png" width="1248" height="${height}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

export function viewChoices(title, views) {
  return views.length === 1 ? '' : `<div class="time-choices" role="group" aria-label="${title}" hidden>
    ${views.map(({label, image}, i) => `<button type="button" aria-pressed="${i === 0}" aria-controls="view-${image}">${label}</button>`).join('')}
  </div>`;
}

function chapter({id, title, intro, views}, index) {
  const heading = index ? 'h2' : 'h1';
  return `<section class="time-chapter" id="${id}" aria-labelledby="${id}-title">
    <div class="sp-width time-layout">
      <div class="time-intro">
        <${heading} id="${id}-title">${title}</${heading}>
        <p>${intro}</p>${viewChoices(title, views)}
      </div>
      ${views.map((view, i) => `<div class="time-view" id="view-${view.image}">
        <div class="time-copy"><p>${view.copy}</p>${view.detail ? `<p>${view.detail}</p>` : ''}</div>
        <figure class="time-shot">
          <div class="time-pictures">${capture(view, !index && !i)}${view.second ? capture(view.second, false) : ''}</div>
          <figcaption>${view.label}</figcaption>
        </figure>
      </div>`).join('')}
    </div>
  </section>`;
}

export function timePageBody() {
  return chapters.map(chapter).join('') + timeEnding();
}

export function timeEnding() {
  return `
    <div class="time-start"><a class="sp-button" href="setup-b.html">Set up your feed</a></div>`;
}
