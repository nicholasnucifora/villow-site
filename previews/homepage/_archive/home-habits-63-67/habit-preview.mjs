// A real link remains available before the optional preview opens.
export function habitPreview(arrow){
  return `<dialog class="habit-preview" aria-labelledby="habit-preview-title">
    <header><h2 id="habit-preview-title">Viewing habits</h2>
      <a href="time-u.html">Open full page${arrow}</a>
      <button type="button" autofocus aria-label="Close preview"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg></button>
    </header>
    <iframe title="Explore Villow’s viewing habits tools"></iframe>
  </dialog><script type="module" src="home-habit-preview.js"></script>`;
}
