import {chapters, capture, viewChoices, timeEnding} from './time-page.mjs';

export const topics = {
  trends: ['Overview', 'M3 4v16h18M6 14l4-4 4 3 6-8'],
  'daily-use': ['Viewing history', 'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1'],
  'when-you-watch': ['When you watch', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2'],
  'activity-mix': ['Activity mix', 'M4 9h3v11H4zm6.5-5h3v16h-3zm6.5 9h3v7h-3zM4 14h3m3.5-5h3'],
  'rate-recent': ['Rating videos', 'M12 20S3 14 3 8.5A4.75 4.75 0 0 1 12 6a4.75 4.75 0 0 1 9 2.5C21 14 12 20 12 20Z'],
  'group-usage': ['Group usage', 'M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM2 20a5.5 5.5 0 0 1 11 0M15 5a3.5 3.5 0 1 1 0 7m1 3a5.5 5.5 0 0 1 6 5'],
};

// The desktop app places the limits, colour key or people alongside the chart.
// Use the narrower guest captures when there isn't room for that second pane.
const wideHeights = {daily:1120, timeline:1302, weekday:1100, hourly:1120,
  sources:1098, group:1120, members:1120};

function screenshot(view) {
  const height = wideHeights[view.image];
  if (!height) return capture(view, false);
  return `<picture>
    <source media="(min-width: 880px)" srcset="assets/time-usage/desktop/${view.image}.png" width="2136" height="${height}">
    ${capture(view, false)}
  </picture>`;
}

function navigation() {
  return `<nav class="time-index" aria-label="Time usage topics">${chapters.map(({id}) => {
    const [name, path] = topics[id];
    return `<a href="#${id}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>${name}</a>`;
  }).join('')}</nav>`;
}

function plate(label, image) {
  return `<figure class="time-shot"><div class="time-pictures">${image}</div><figcaption>${label}</figcaption></figure>`;
}

function overview({title, views}, explorer) {
  const [trend] = views;
  const pair = [
    [trend, 'Average time spent per day', 'Your <strong>daily average</strong> covers the 30 days leading up to each date.'],
    [trend.second, 'Percentage of videos rated worth it', 'Your <strong>Worth it percentage</strong> is based on the last 30 videos you rated. “Not sure” doesn’t count.'],
  ];
  const heading = explorer ? 'h2' : 'h1';
  return `<section id="trends" class="time-overview" aria-labelledby="trends-title">
    <div class="time-spread">
      <header>
        <${heading} id="trends-title">${explorer ? title : 'Your time on YouTube.'}</${heading}>
        <p>See how much time you spend watching and how often it feels worthwhile.</p>
      </header>
      <div class="time-pair">${pair.map(([view, label, caption])=>`
        <div>${plate(label, capture(view, true))}<p>${caption}</p></div>`).join('')}
      </div>
      <p class="time-credit">From Time Usage in the Villow app</p>
    </div>
  </section>`;
}

function spread({id, title, intro, views}) {
  return `<section id="${id}" class="time-section" aria-labelledby="${id}-title">
    <div class="time-spread">
      <header><h2 id="${id}-title">${title}</h2><p>${intro}</p></header>
      ${viewChoices(title, views)}
      ${views.map(view => `<div class="time-view" id="view-${view.image}">
        ${plate(view.label, screenshot(view))}
        <div class="time-explanation"><p>${view.copy}</p>${view.detail ? `<p>${view.detail}</p>` : ''}</div>
      </div>`).join('')}
    </div>
  </section>`;
}

export function timeStudyBody(preset) {
  const [first, ...rest] = chapters;
  const pages = rest.map(spread).join('');
  if (preset === 'b') {
    return `<div class="time-study">${overview(first, false)}
      ${navigation()}${pages}</div>${timeEnding()}`;
  }
  return `<div class="time-study time-explorer">
    <header class="time-mast"><h1>Your time on YouTube.</h1>
      <img src="assets/w-watcher-evenings-v1.webp" width="158" height="116" alt="">
    </header>
    ${navigation()}
    <div class="time-pages">${overview(first, true)}${pages}</div>
  </div>${timeEnding()}`;
}
