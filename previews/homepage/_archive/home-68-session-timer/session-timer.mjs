const feed = `<div class="session-feed" role="img" aria-label="A home feed full of videos ready to watch">
  <div class="session-feed-bar" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 11 12 2l10 9v10H15v-7H9v7H2Z"/></svg>
    Home
    <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"><circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/></svg>
  </div>
  ${['mountain','pasta','garden'].map(name=>`<div class="session-video" aria-hidden="true">
    <img src="assets/c-thumb-${name}.webp" width="536" height="300" alt="" loading="lazy">
  </div>`).join('')}
</div>`;

// Only change this illustrative session. No countdown or saved settings.
const opening = `<div class="session-opening">
  <div class="session-brand"><img src="assets/villow-mark-small-on-light.svg" width="24" height="27" alt="">Opening Villow…</div>
  <div class="session-progress" aria-hidden="true"></div>
  <div class="session-options" role="radiogroup" aria-label="Try a session timer">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M9 2h6m-3 0v3m6 2 2-2m-8 8 3-3"/><circle cx="12" cy="13.5" r="8.5"/>
    </svg>
    ${[5,15,30].map(minutes=>`<label><input type="radio" name="example-session" value="${minutes}"${minutes===30?' checked':''}><span>${minutes} min</span></label>`).join('')}
  </div>
</div>`;

export const sessionTimerRow = `<section class="xl-compare-row xl-reveal" data-xl-reveal data-xc-selected="villow" data-xl-topic="timer" aria-labelledby="xl-topic-timer">
  <h3 class="xl-pair-topic" id="xl-topic-timer">Session timer</h3>
  <div class="xl-pair"><p class="topic-question">When do you decide how long to watch?</p>
    <article id="xc-timer-pattern" data-xc-face="pattern" tabindex="-1" class="xl-compare-cell xl-cell-pattern" aria-labelledby="xl-pattern-column xl-topic-timer">
      <div class="xl-compare-art">${feed}</div>
      <p><span class="comparison-name">Other apps</span> open straight to a feed of videos. <span class="comparison-detail">It’s easy to start watching before you decide when to stop.</span></p>
    </article>
    <article id="xc-timer-villow" data-xc-face="villow" tabindex="-1" class="xl-compare-cell xl-cell-villow" aria-labelledby="xl-villow-column xl-topic-timer">
      <div class="xl-compare-art">${opening}</div>
      <p><span class="comparison-name">Villow</span> lets you set a timer while your feed loads. <span class="comparison-detail">Choose <span data-session-minutes>30</span> minutes for this visit. Your daily limit stays the same.</span></p>
    </article>
  </div>
</section>`;
