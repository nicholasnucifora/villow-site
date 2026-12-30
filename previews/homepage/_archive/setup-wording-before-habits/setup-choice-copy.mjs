// G stays as the reference for the wording studies.
const original = [
  ['Your feed',
    'Subscriptions, friends’ picks and popular videos',
    {wide:'Your usual YouTube recommendations',short:'Videos YouTube suggests for you'},
    {wide:'Villow’s feed plus YouTube recommendations you save',short:'Villow’s feed plus videos you save from YouTube'}],
  ['Where you watch', 'In Villow', 'On YouTube', 'In Villow'],
  ['Time limits', 'Villow only', 'Each browser separately', 'Villow and connected browsers'],
  ['Sync watch time and limits across devices', true, false, true],
  ['Viewing charts', 'Time in Villow', false, 'Time in Villow and on YouTube'],
  ['Watch with friends', true, false, true],
  ['Phones & tablets', 'Web app on iPhone, iPad and Android', ['Firefox on Android', 'Orion on iPhone or iPad'], 'Save on mobile or desktop. Watch on your phone.'],
];

const recommendations = ['YouTube recommendations', false, true, true];
const limits = ['Time limits', true, {
  icon:'check',
  label:'Yes, each browser has its own limit',
  detail:'Each browser has its own time limit. To share one across your phone and computer, connect both browsers to Villow.',
}, true];
const sync = ['Sync watch time and limits across devices', true, false, true];
const friends = ['Watch with friends', true, false, true];
const charts = [{
  label:'Viewing charts',
  detail:'The app charts your time in Villow. Connect the extension to include time on YouTube in linked browsers.',
}, true, false, true];

const mobile = ['Phones & tablets',
  'Easy in your browser',
  {
    label:'Extra browser setup',
    detail:'Install the extension in Firefox on Android or Orion on iPhone or iPad. Open YouTube in that browser each time.',
  },
  {
    lead:'Easy with the app',
    label:'Extra browser setup',
    detail:'You can save videos on a computer and watch them in Villow on your phone. To save YouTube picks on mobile too, add the extension to Firefox on Android or Orion on iPhone or iPad.',
  },
];

export const comparisonRows = {
  g:original,
  h:[
    ['Your feed', 'Subscriptions and friends’ picks', 'Your usual YouTube feed', 'Villow + videos you save from YouTube'],
    recommendations,
    limits,
    sync,
    charts,
    friends,
    ['Phones & tablets', true, {
      icon:'setup',
      label:'Available with extra browser setup',
      detail:'It works with a little extra setup. You’ll need to open YouTube in a browser that supports the extension.',
    }, true],
  ],
  i:[
    ['Finding videos', 'Subscriptions, friends’ picks and videos popular in your country', 'Browse YouTube as usual', 'Save YouTube picks to your Villow feed'],
    ['With a 30-minute daily limit', '10 min on your phone, 20 left on your laptop', 'Each browser gets its own 30 minutes', '10 min on YouTube, 20 left in Villow'],
    recommendations,
    friends,
    charts,
    sync,
    mobile,
  ],
  j:[
    [{label:'Villow feed',detail:'Villow shows your subscriptions, friends’ picks and videos popular in your country.'}, true, false, true],
    recommendations,
    ['Save YouTube picks to Villow', false, false, true],
    friends,
    ['Chart time in Villow', true, false, true],
    ['Chart time on YouTube', false, false, true],
    sync,
    ['Time limits', 'Villow across your devices', 'YouTube in this browser only', 'Villow and YouTube in connected browsers'],
    mobile,
  ],
};
