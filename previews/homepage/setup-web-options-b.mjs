export function setupWebOptionsB() {
 return `<section class="sp-width setup-web-options" id="web-app" aria-label="Two ways to get your Villow">
  <article class="setup-web-option setup-create-option" id="create" aria-labelledby="setup-create-heading">
   <h2 id="setup-create-heading">Create your own Villow.</h2>
   <p>Villow Setup guides you through creating your private Villow. Use it yourself, or invite friends. Setup takes about <strong>30 minutes</strong>.</p>
   <p class="setup-hosting-brief">Hosting for friends may require a paid plan. <a href="setup-hosting-b.html" data-hosting-link>See hosting costs and sharing</a></p>
   <div class="setup-create-actions"><a class="sp-button setup-download-button" href="/releases#setup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg><span>Villow Setup for Windows <small>Downloads and release notes</small></span></a><div class="setup-platform-note"><p class="setup-download-note">Villow Setup for macOS and Linux coming soon.</p><a class="setup-manual-link" href="manual-setup.html?path=both">Set up manually</a></div></div>
  </article>
  <article class="setup-web-option setup-join-option" id="join" aria-labelledby="setup-join-heading">
   <h2 id="setup-join-heading">Join a friend’s Villow.</h2>
   <ol class="setup-join-steps"><li>Ask your friend to invite your Google account.</li><li>Open their Villow link and sign in.</li></ol>
   <div class="setup-option-explanation">
    <h3>Choose a host you trust</h3>
    <p>Your host can see your subscriptions, recently watched channels and watch time. Villow encrypts your detailed watch history.</p>
    <a class="setup-privacy-link" href="/privacy-overview#where-your-data-lives" target="_blank" rel="noopener">Understand permissions and privacy</a>
   </div>
  </article>
 </section>`;
}
