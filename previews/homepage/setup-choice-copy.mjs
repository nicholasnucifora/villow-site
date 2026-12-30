// Each invitation follows the same comparison.
export const comparisonRows = [
  ['Your feed', 'Subscriptions and friends’ picks', 'Your usual YouTube feed', 'Villow + videos you save from YouTube'],
  ['YouTube recommendations', false, true, true],
  ['Customisable limits', true, true, true],
  ['Detailed viewing stats', true, false, true],
  ['Sync viewing data and limits across devices', true, false, true],
  ['Social features', true, false, true],
  ['Phones & tablets', true, {
    label:'Available with extra browser setup',
    detail:'Requires extra setup. Install the extension in a compatible browser, then open YouTube in that browser.',
  }, true],
];
