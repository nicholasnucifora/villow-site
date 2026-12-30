// Exploratory proposal. YouTube survey/control descriptions checked against
// its official documentation on 25 November 2026; no comparative efficacy claim.
export const algorithmChapter = `<div class="concepts-expanded-grid cb-algorithm-intro">
 <div class="concepts-copy">
  <h2>Open up the algorithm.</h2>
  <p>If the other ideas on this page were put into practice, how would we know they were helping?</p>
  <p>We’d like greater visibility into recommendations now, so we could understand the starting point and compare what happens as changes are tested. It could show what helps, what still holds those changes back, and what to try next.</p>
  <p>For now, some of this is educated guesswork. Seeing more of the system could help us understand where a platform’s business incentives support its viewers’ interests—and where they pull apart.</p>
  <p>YouTube already gives viewers <a class="cb-inline-link" href="#algorithm-feedback">ways to guide their recommendations</a>. What’s harder to see is how much difference that feedback makes. That’s one place greater transparency could help.</p>
 </div>
 <figure class="cb-algorithm-lens" aria-labelledby="cb-algorithm-lens-caption">
  <span class="cb-algorithm-feed-label">The feed we see</span>
  <div class="cb-algorithm-feed" aria-hidden="true">
   <span class="cb-algorithm-card"><img src="assets/c-thumb-garden.webp" width="536" height="300" alt="" loading="lazy"></span>
   <span class="cb-algorithm-card"><img src="assets/c-thumb-mountain.webp" width="536" height="300" alt="" loading="lazy"></span>
   <span class="cb-algorithm-card"><img src="assets/c-thumb-pasta.webp" width="536" height="300" alt="" loading="lazy"></span>
  </div>
  <svg class="cb-algorithm-thread" viewBox="0 0 460 38" fill="none" aria-hidden="true"><path d="M230 1v13m0 0c0 13-88 6-88 23m88-23c0 13 88 6 88 23" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 5" stroke-linecap="round"/></svg>
  <svg class="cb-algorithm-venn" viewBox="0 0 460 250" role="img" aria-label="Overlapping circles for viewer interests and platform priorities, with a question mark where they meet. A question to investigate.">
   <defs><clipPath id="cb-algorithm-overlap"><circle cx="160" cy="123" r="115"/></clipPath></defs>
   <circle cx="160" cy="123" r="115" fill="#bfd3b6"/>
   <circle cx="300" cy="123" r="115" fill="#e1c6aa"/>
   <circle cx="300" cy="123" r="115" fill="#f6f1d9" clip-path="url(#cb-algorithm-overlap)"/>
   <g text-anchor="middle" fill="#345743"><text x="129" y="116">Viewer</text><text x="129" y="145">interests</text></g>
   <g text-anchor="middle" fill="#704c37"><text x="331" y="116">Platform</text><text x="331" y="145">priorities</text></g>
   <text class="cb-algorithm-question" x="230" y="142" text-anchor="middle" fill="#6f7652">?</text>
  </svg>
  <figcaption id="cb-algorithm-lens-caption">Where do they align?<br>Where do they pull apart?</figcaption>
 </figure>
</div>
<div class="cb-algorithm-feedback" id="algorithm-feedback">
 <div>
  <h3>How viewers currently guide their YouTube feed.</h3>
  <p>YouTube says recommendations draw on <a class="cb-inline-link" href="https://support.google.com/youtube/answer/16089387?hl=en" target="_blank" rel="noopener">watch and search history, subscriptions, likes and dislikes</a>, alongside signals such as clicks, watch time and shares. It says the balance varies across the platform.</p>
  <p>More explicit feedback includes <a class="cb-inline-link" href="https://blog.youtube/inside-youtube/on-youtubes-recommendation-system/" target="_blank" rel="noopener">satisfaction surveys</a> and <a class="cb-inline-link" href="https://support.google.com/youtube/answer/6342839?hl=en" target="_blank" rel="noopener">“Not interested” and “Don’t recommend channel”</a>. These let viewers say something about the experience, beyond whether they kept watching. It’s difficult to tell from the outside how much that feedback shapes recommendations.</p>
 </div>
 <div>
  <h3>Test whether Villow’s ideas change the feed.</h3>
  <p>Villow makes explicit feedback part of the viewing experience through its worth-watching rating. If YouTube adopted it, we’d still need to know whether that input actually changes what people see.</p>
  <p>We’d need data from enough viewers over time: what gets recommended, whether their feedback affects the next choices, and whether they’re more satisfied. Giving independent researchers a way to examine those trends could reveal which changes help and which need work.</p>
 </div>
</div>`;
