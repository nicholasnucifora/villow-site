// Retired homepage 69. Only change this illustrative session.
const opening = `<div class="rd-ui-desktop session-opening">
  <div class="session-brand"><img src="assets/villow-mark-small-on-light.svg" width="24" height="27" alt="">Opening Villow…</div>
  <div class="session-progress" aria-hidden="true"></div>
  <div class="session-options" role="radiogroup" aria-label="Try a session timer">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M9 2h6m-3 0v3m6 2 2-2m-8 8 3-3"/><circle cx="12" cy="13.5" r="8.5"/>
    </svg>
    ${[5,15,30].map(minutes=>`<label><input type="radio" name="example-session" value="${minutes}"${minutes===30?' checked':''}><span>${minutes} min</span></label>`).join('')}
  </div>
</div>`;

// The timer is a real control, so keep it outside the phone illustration's
// image role. Both devices use the same frames and spacing as 66.
export function withSessionTimer(cell) {
  return cell.replace(/<div class="rd-usage-villow p-usage-villow"[^>]*>[\s\S]*?<div class="rd-ui-mobile" aria-hidden="true">/,
    `<div class="rd-usage-villow p-usage-villow">
      ${opening}
      <div class="rd-ui-mobile" role="img" aria-label="Watch time chart with Time Usage selected in the phone’s navigation.">`);
}
