const examples = [
  {image: 'balcony', title: 'How to grow tomatoes on a small balcony', worthIt: 92, revenue: 460},
  {image: 'giant', title: 'This ONE trick grew a giant tomato overnight!', worthIt: 24, revenue: 120},
];

export const incentivesChapter = `<div class="concepts-expanded-grid">
  <div class="concepts-copy">
    <h2>Change the financial incentives.</h2>
    <p>What if YouTube earned more when people felt their time was well spent? Governments may need to step in to make that happen.</p>
    <p>One idea is to tie part of YouTube’s ad revenue to the share of viewers who rate a video “Worth it”. Those ratings could also help decide which creators earn more per view and whose videos get recommended.</p>
    <p>There are drawbacks. If ad breaks depended on your ratings, you could mark every video “Not worth it” to avoid ads. Creators might also push for positive ratings to protect their income.</p>
    <p>To get the balance right, we’d first need to <a class="cb-inline-link" href="#algorithm-feedback">see how the algorithm responds to feedback</a>. How do we account for different rating habits without overlooking a feed that keeps letting someone down?</p>
  </div>
  <figure class="cb-revenue-example">
    ${examples.map(video => `<div class="cb-revenue-video">
      <img src="assets/incentives-${video.image}.svg" alt="" width="536" height="300" loading="lazy">
      <strong>${video.title}</strong>
      <span><b>${video.worthIt}%</b> rated “Worth it”</span>
      <span><b>$${video.revenue}</b> creator earnings</span>
    </div>`).join('')}
    <figcaption>Illustrative figures for two videos with 100,000 views each.</figcaption>
  </figure>
</div>`;
