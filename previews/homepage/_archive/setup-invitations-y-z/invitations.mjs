// The three invitations all lead to the existing interactive examples.
function invitation(preset) {
  const explore = `<a class="setup-habits" href="time-u.html">See Villow in action ${arrow}</a>`;
  const app = 'Explore channel stats and compare watch time with friends.';
  const extension = 'Try limits for videos, Shorts and recommendations.';
  const icon = path => `<span class="habits-icon" aria-hidden="true">${setupChoiceIcons[path]}</span>`;
  const designs = {
    x:`<div>
      <h2>Still deciding?</h2>
      <p>Compare the app and extension with interactive examples.</p>
    </div>${explore}`,
    y:`<div class="habits-examples">
      <p>${icon('web')}<span><strong>Villow app</strong> ${app}</span></p>
      <p>${icon('extension')}<span><strong>Villow extension</strong> ${extension}</span></p>
    </div>${explore}`,
    z:`<h2>See Villow in action.</h2>
    <div class="habits-products">
      <a class="setup-habits" href="time-u.html">${icon('web')}<span><strong>Villow app</strong>${app}</span>${arrow}</a>
      <a class="setup-habits" href="time-u.html#extension">${icon('extension')}<span><strong>Villow extension</strong>${extension}</span>${arrow}</a>
    </div>`,
  };
  return `<aside class="ways-invite" id="setup-habits" data-invite="${preset}" aria-label="Preview Villow">${designs[preset]}</aside>`;
}
