// The saved studies and the Astro site share one set of page destinations.
import {deviceArtStudies} from './homepage-control-presets.js';

export const selectedConceptPreset = 'g';
export const conceptStudies = [[selectedConceptPreset, 'Content-fit box'], ['i', 'Notebook'], ['j', 'By theme']];
export const selectedTimePreset = 'u';
export const timeStudies = [[selectedTimePreset, 'By product']];
export const retiredTimeStudies = {
  a:null, b:'panorama', c:'explorer', d:'day-by-day', e:'topic-bar', f:'field-notes',
  g:'quick-read', h:'follow-a-day', i:'in-the-app', j:'walkthrough', k:'free-explore',
  l:'scroll-guide', m:'one-place', q:'pick-a-topic', r:'one-path', s:'at-a-glance',
  t:'try-it', v:'trends-first',
};
export const retiredConceptPresets = ['a', 'b', 'c', 'd', 'e', 'f', 'h'];
export const selectedSupportPreset = 'j';
// X is the selected comparison. The other tabs only vary its invitation.
export const setupStudies = [
  ['x', 'Still deciding', '/download'],
  ['aa', 'Short', '/previews/setup-short'],
  ['ab', 'Hands-on', '/previews/setup-hands-on'],
  ['ac', 'No setup', '/previews/setup-no-install'],
];
export const selectedSetupPreset = setupStudies.find(([, ,path])=>path==='/download')[0];
export const retiredSetupStudies = {
  b:'highlight', c:'filter', d:'ask-first', e:'quick-scan', f:'in-your-words',
  g:'details', h:null, i:'in-practice', j:'checklist', k:'simple-link', l:'two-demos',
  m:'week-preview', n:null, o:'original', p:'live-preview',
  q:'three-columns', r:'corner-title', s:'symbol-key', t:'weighted',
  u:'shared-centre', v:'left-edge', w:'compact',
  y:'examples', z:'by-product',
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
  [`time-${selectedTimePreset}.html`]: '/time-usage',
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
