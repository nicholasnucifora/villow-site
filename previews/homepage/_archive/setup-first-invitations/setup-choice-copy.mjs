// All four invitations follow the same comparison.
export const comparisonRows = [
  ['Your feed', 'Subscriptions and friends’ picks', 'Your usual YouTube feed', 'Villow + videos you save from YouTube'],
  ['YouTube recommendations', false, true, true],
  ['Time limits', true, true, true],
  ['Detailed viewing stats', true, false, true],
  ['Sync viewing data and limits across devices', true, false, true],
  ['Watch together, compare stats & build group streaks', true, false, true],
  ['Phones & tablets', true, {
    label:'Available with extra browser setup',
    detail:'Yes, with a little extra setup. Install the extension in a compatible browser and open YouTube there each time.',
  }, true],
];
