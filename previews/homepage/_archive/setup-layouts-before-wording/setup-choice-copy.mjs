// B is a short overview. F describes the choice in the viewer's words.
export const setupCopy = {
  b: {
    web: {
      lead:'Skip YouTube’s suggestions.',
      details:[
        'Watch your subscriptions and friends’ picks in a feed that ends.',
        'See viewing trends and set time limits that apply only in Villow.',
      ],
    },
    extension: {
      lead:'Keep watching on YouTube.',
      details:[
        'Keep your recommendations and set daily limits on time or videos.',
        'Each browser has its own limits. Add the app later for charts and sharing.',
      ],
    },
    both: {
      lead:'Bring your picks into Villow.',
      details:[
        'Save videos on YouTube, then switch to Villow to watch them.',
        'Watch with friends and track time spent on both in one place.',
      ],
    },
  },
  f: {
    web: {
      lead:'I want to catch up on my channels.',
      summary:'Watch your subscriptions in a feed that ends. Your charts and time limits cover Villow alone.',
    },
    extension: {
      lead:'I like YouTube. I just want a stopping point.',
      summary:'Limit time, videos or recommendations in this browser. You can start without the app.',
    },
    both: {
      lead:'I want to pick a few videos and stop browsing.',
      summary:'Save picks from YouTube, then switch to Villow to watch. Your charts include time on both.',
    },
  },
};

// One row label serves the three columns, including on phones.
export const comparisonRows = [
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
