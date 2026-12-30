import {conceptSections} from './concepts-page-b.mjs';

const notes = {
  corrections: ['Community notes', 'How could a correction reach you after you’ve watched a video?',
    '<path fill="#b8dccc" d="M5 6h22v16H15l-7 5v-5H5Z"/><path d="m11 14 4 4 7-8"/>'],
  'creator-actions': ['From watching to doing', 'Give viewers a way to try something they just learned.',
    '<path fill="#ffd099" d="M6 5h18v21H6z"/><path d="M10 11h9m-9 5h4m1 6 4 4 9-11"/>'],
  'designing-for-kids': ['Designing for kids', 'What might a video library chosen by people look like?',
    '<circle fill="#ffe09b" cx="16" cy="16" r="9"/><path d="M16 1v2m0 26v2M1 16h2m26 0h2M5 5l2 2m18 18 2 2M5 27l2-2M25 7l2-2M12 17q4 6 8 0"/>'],
  ai: ['Generative AI', 'Where might AI help viewers and creators? Where could it fall short?',
    '<path fill="#daccec" d="M13 4q1 11 11 13-10 1-11 12Q11 18 2 17 11 15 13 4Z"/><path d="M25 3v8m-4-4h8"/>'],
  'youtube-api-limits': ['What only YouTube can build', 'Five changes that need access to the player or the platform.',
    '<rect x="3" y="6" width="26" height="20" rx="5" fill="#f9b9a9"/><path fill="#fff9ea" d="M13 11v10l8-5Z"/>'],
  trust: ['Comments and trust', 'Keep bots out of conversations while giving people a fair hearing.',
    '<rect x="4" y="9" width="24" height="17" rx="6" fill="#afd7e6"/><path d="M16 9V4m-2 0h4m-8 11v2m12-2v2m-9 5h6"/>'],
  recommendations: ['Recommendations from people', 'Let viewers explain who a video is for and why it’s worth sharing.',
    '<path fill="#c7dbb0" d="M3 14 29 4l-9 24-6-9Z"/><path d="m14 19 8-9"/>'],
  algorithm: ['Opening up the algorithm', 'How much does your feedback really change your feed?',
    '<circle cx="13" cy="13" r="10" fill="#fcd5ae"/><path d="m21 21 7 7M8 15l4-4 3 3 3-4"/>'],
  incentives: ['Financial incentives', 'What if platforms earned more when people valued their time?',
    '<circle cx="16" cy="16" r="12" fill="#ffe1a0"/><path d="M20 11c-8-4-12 4-4 5s4 9-4 5m4-14v3m0 12v3"/>'],
  'broader-web': ['Beyond YouTube', 'Which of these ideas could work elsewhere on the web?',
    '<circle cx="16" cy="16" r="12" fill="#bce1cd"/><ellipse cx="16" cy="16" rx="6" ry="12"/><path d="M4 16h24"/>'],
};
const themes = [
  ['Trust &amp; accuracy', ['corrections', 'trust', 'ai']],
  ['Watching videos', ['creator-actions', 'designing-for-kids', 'recommendations', 'youtube-api-limits']],
  ['The bigger picture', ['algorithm', 'incentives', 'broader-web']],
];
const heading = `<div class="ideas-title"><h1>Ideas beyond Villow.</h1>
  <p>What could YouTube do differently? These are ideas we’d like to see tested. Most need YouTube itself to build them.</p></div>`;

function notebook(sections) {
  return `<header class="cb-hero"><div class="sp-width ideas-intro">${heading}
    <img src="assets/home-ride.webp" width="320" height="195" alt="">
  </div></header>
  <div class="ideas-book sp-width">${sections.map(({id,html})=>{
    const [name, purpose, icon] = notes[id];
    return `<details class="ideas-entry">
      <summary>
        <svg class="ideas-icon" width="36" height="36" viewBox="0 0 32 32" fill="none" stroke="#294f46" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
        <span class="ideas-name">${name}</span>
        <span class="ideas-purpose">${purpose}</span>
        <span class="ideas-sign" aria-hidden="true"></span>
      </summary>
      ${html}
    </details>`;
  }).join('')}</div>`;
}

function byTheme(sections) {
  const content = new Map(sections.map(({id,html}) => [id,html]));
  return `<header class="cb-hero">
    <div class="sp-width ideas-intro">${heading}</div>
  </header>
  <nav class="theme-picker" aria-label="Choose a theme" hidden>
    ${themes.map(([name,ids])=>`<button type="button" aria-controls="theme-${ids[0]}">${name}</button>`).join('')}
  </nav>
  ${themes.map(([name, ids], index) => {
    const [nextName, nextIds] = themes[(index+1)%themes.length];
    return `<div class="idea-theme" id="theme-${ids[0]}" role="region" aria-label="${name}">
      ${ids.map(id=>content.get(id)).join('')}
      <div class="ideas-continue"><a href="#${nextIds[0]}" data-next-theme>Next theme <strong>${nextName}</strong> <span aria-hidden="true">→</span></a></div>
    </div>`;
  }).join('')}`;
}

export function conceptStudyBody(preset) {
  const chapters = conceptSections();
  // Keep the selected content-fit treatment inside AI and API examples.
  return `<div class="concepts-ai-g ideas-study">${preset === 'i' ? notebook(chapters) : byTheme(chapters)}</div>`;
}
