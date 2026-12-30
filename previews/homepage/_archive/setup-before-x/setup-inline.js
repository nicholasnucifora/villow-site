const introductions = {
  web:['Set up the Villow app.', 'Create your own private Villow, or join one run by someone you trust.'],
  extension:['Set up the Villow extension.', 'Your limits apply in the browser where you install Villow.'],
  both:['Set up the app and extension.', 'First, create or join a Villow. Then connect the extension.'],
};

export function enableInlineSetup(table, steps) {
  const choices = table.querySelectorAll('tfoot a');
  const title = steps.querySelector('#steps-title');
  const web = steps.querySelector('[data-steps="web"]');
  const extension = steps.querySelector('[data-steps="extension"]');
  const connection = steps.querySelector('[data-steps="connection"]');
  let guides;

  function render(path) {
    const selected = Object.hasOwn(introductions, path);
    steps.hidden = !selected;
    for (const cell of table.querySelectorAll('[data-path]')) {
      cell.toggleAttribute('data-selected', selected && cell.dataset.path === path);
    }
    for (const link of choices) {
      if (link.parentElement.hasAttribute('data-selected')) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    }
    if (!selected) return;

    const [heading,lead] = introductions[path];
    title.textContent = heading;
    steps.querySelector('#steps-intro').textContent = lead;
    web.hidden = path === 'extension';
    extension.hidden = path !== 'extension';
    connection.hidden = path !== 'both';
    for (const link of web.querySelectorAll('[data-hosting-link],.setup-manual-link')) {
      const url = new URL(link.href);
      url.searchParams.set('path',path);
      link.href = url.href;
    }
    // Load the interactive guide only when it is needed. Both extension
    // paths share one device choice, even after revisiting the table.
    if (path !== 'web' && !guides) {
      guides = import('./setup-extension-guide-b.js')
        .then(({initialiseExtensionGuides}) => initialiseExtensionGuides(steps))
        .catch(() => {
          // The static device instructions and store links remain available.
          guides = undefined;
        });
    }
  }

  function visit(path) {
    const url = new URL(location.href);
    url.searchParams.set('path',path);
    url.hash = steps.id;
    if (location.href !== url.href) history.pushState(null,'',url);
    render(path);
    title.focus({preventScroll:true});
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    steps.scrollIntoView({block:'start',behavior:reduced ? 'instant' : 'smooth'});
  }

  for (const link of choices) {
    // The real href still opens the standalone guide in a new tab or without JS.
    link.setAttribute('aria-controls',steps.id);
    link.addEventListener('click',event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      visit(link.parentElement.dataset.path);
    });
  }

  const restore = () => render(new URL(location.href).searchParams.get('path'));
  window.addEventListener('popstate',restore);
  restore();
  if (!steps.hidden && location.hash === '#' + steps.id) {
    steps.scrollIntoView({block:'start',behavior:'instant'});
  }
}
