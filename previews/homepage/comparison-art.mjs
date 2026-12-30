const tasks = ['Water plants', 'Walk the dog', 'Call Sam'];
const checklist = `<div class="watch-tasks" role="group" aria-label="To-do list">
  <b>To-do list</b>
  ${tasks.map((task, index) => `<label>
    <input type="checkbox"${index === 0 ? ' checked' : ''}>
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5"/>
      <path d="m5.8 10 2.8 2.8 5.8-6" pathLength="1"/>
    </svg>
    <span>${task}</span>
  </label>`).join('')}
</div>`;

export const sharingNote = `<span class="sharing-note"><button type="button" aria-describedby="sharing-tip">can</button><span id="sharing-tip" role="tooltip" hidden>Sharing your watch time with friends is completely optional.</span></span>`;

const hours = `<div class="watch-hours"><span>10h</span><span>0h</span></div>`;
const months = `<div class="watch-months"><span>Jan</span><span>Jun</span></div>`;

// Reuse the player's markup and the shared watch-time example from the base page.
export function studyArtwork(cell, topic, side) {
  if (topic === 'social' && side === 'villow') {
    return cell
      .replace('Shared watch time <span>Optional</span>', 'Shared watch time')
      .replace(/(<div class="m-shared-chart" role="img" aria-label=")[^"]+/, '$1Illustrative hours watched per fortnight from January to June. Alex joins in March. Both watch times trend down.')
      .replace(/<div class="m-shared-scale".*?<\/div>/, hours)
      .replace('viewBox="0 0 270 75"', 'viewBox="0 0 278 65"')
      .replace(/<path class="m-chart-grid"[^>]*>/, '<path class="shared-axes" d="M0 0V65H278"/>')
      .replace('M125 13V70', 'M125 14V65')
      .replace(/<circle class="m-join-point"[^>]*>/, '<path class="join-dot" d="M125 36h0"/>')
      .replace(/<text [^>]*class="m-join-label">Alex joins<\/text><\/svg>/, '</svg><span class="join-caption">Alex joins</span>')
      .replace(/<div class="m-shared-axis"[^>]*>.*?<\/div>/, months);
  }
  if (topic !== 'sidebar') return cell;
  return cell
    .replace('assets/r-video-lake.svg" width="1254" height="1254"', 'assets/home-dog-ride.webp" width="840" height="473"')
    .replace('A lake video', 'A video of a dog enjoying a car ride')
    .replace(/<div class="xl-task-visual">.*?<\/label><\/div>/, () => checklist);
}
