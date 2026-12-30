// The saved studies and the Astro site share one set of page destinations.
import {deviceArtStudies} from './homepage-control-presets.js';

export const selectedConceptPreset = 'g';
export const conceptStudies = [[selectedConceptPreset, 'Content-fit box'], ['i', 'Notebook'], ['j', 'By theme']];
export const timeStudies = [
  ['a','App guide'], ['b','Panorama'], ['c','Explorer'],
  ['d','Day by day'], ['e','Topic bar'], ['f','Field notes'], ['g','Quick read'],
  ['h','Follow a day'], ['i','In the app'], ['j','Walkthrough'],
  ['l','Scroll guide'], ['k','Free explore'],
  ['m','One place'], ['r','One path'], ['s','At a glance'],
  ['t','Try it'], ['q','Pick a topic'],
  ['u','By product'], ['v','Trends first'],
];
export const retiredConceptPresets = ['a', 'b', 'c', 'd', 'e', 'f', 'h'];
export const selectedSupportPreset = 'j';
// Keep the rail in letter order while the selected study lives at /download.
export const setupStudies = [
  ['h', 'Short labels', '/download'],
  ['k', 'Simple link', '/previews/setup-simple-link'],
  ['l', 'Two demos', '/previews/setup-two-demos'],
  ['m', 'Week preview', '/previews/setup-week-preview'],
];
export const selectedSetupPreset = setupStudies.find(([, ,path])=>path==='/download')[0];
export const retiredSetupStudies = {
  b:'highlight', c:'filter', d:'ask-first', e:'quick-scan', f:'in-your-words',
  g:'details', i:'in-practice', j:'checklist', o:'original',
};

export const siteRoutes = {
  '34.html': '/',
  ...Object.fromEntries(deviceArtStudies.map(([key, , path]) => [`${key}.html`, path])),
  ...Object.fromEntries(setupStudies.map(([key, , path]) => [`setup-${key}.html`, path])),
  'setup-instructions-b.html': '/setup-instructions',
  'manual-setup.html': '/previews/manual-setup',
  'setup-hosting-b.html': '/previews/hosting-b',
  'setup-hosting-c.html': '/previews/hosting-c',
  'setup-hosting-d.html': '/running-villow',
  'time-a.html': '/time-usage',
  'time-b.html': '/previews/time-panorama',
  'time-c.html': '/previews/time-explorer',
  'time-d.html': '/previews/time-day-by-day',
  'time-e.html': '/previews/time-topic-bar',
  'time-f.html': '/previews/time-field-notes',
  'time-g.html': '/previews/time-quick-read',
  'time-h.html': '/previews/time-follow-a-day',
  'time-i.html': '/previews/time-in-the-app',
  'time-j.html': '/previews/time-walkthrough',
  'time-k.html': '/previews/time-free-explore',
  'time-l.html': '/previews/time-scroll-guide',
  'time-m.html': '/previews/time-one-place',
  'time-q.html': '/previews/time-pick-a-topic',
  'time-u.html': '/previews/time-by-product',
  'time-v.html': '/previews/time-trends-first',
  'time-r.html': '/previews/time-one-path',
  'time-s.html': '/previews/time-at-a-glance',
  'time-t.html': '/previews/time-try-it',
  [`concepts-${selectedConceptPreset}.html`]: '/design-concepts',
  'concepts-i.html': '/previews/concepts-notebook',
  'concepts-j.html': '/previews/concepts-themes',
  [`help-${selectedSupportPreset}.html`]: '/get-involved',
  'contact-a.html': '/contact',
  'partners-a.html': '/partners',
};

export function mainSiteURL(file) {
  if (typeof document === 'undefined' || !document.documentElement.hasAttribute('data-villow-site')) return null;
  return new URL(siteRoutes[file] || file, location.origin).href;
}
