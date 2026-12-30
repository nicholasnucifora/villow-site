const introductions = {
  web:['Set up the Villow app.', 'Create your own private Villow, or join one run by someone you trust.'],
  extension:['Set up the Villow extension.', 'Your limits apply in the browser where you install Villow.'],
  both:['Set up the app and extension.', 'Start by creating your own Villow or joining a friend’s.'],
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const allowMotion = () => !reducedMotion.matches || document.body.hasAttribute('data-setup-preview-motion');

// Native smooth scrolling can still be suppressed by the OS after the
// local motion opt-in. Yield immediately to manual scrolling or navigation.
let moving;
export function scrollSetupTo(top) {
  moving?.abort();
  const from = scrollY;
  const distance = Math.max(0, Math.min(top,document.documentElement.scrollHeight-innerHeight)) - from;
  if (!allowMotion() || Math.abs(distance) < 5) {
    window.scrollTo({top:from+distance,behavior:'instant'});
    return;
  }
  const controller = moving = new AbortController();
  const {signal} = controller;
  const stop = () => controller.abort();
  for (const type of ['wheel','touchstart','pointerdown','keydown','resize','popstate','setup-motion-change']) {
    window.addEventListener(type,stop,{signal,passive:true});
  }
  reducedMotion.addEventListener('change',stop,{signal});
  const start = performance.now();
  const duration = Math.min(650,300+Math.abs(distance)*.34);
  function move(now) {
    if (signal.aborted) return;
    const t = Math.max(0,Math.min(1,(now-start)/duration));
    window.scrollTo({top:from+distance*t*t*(3-2*t),behavior:'instant'});
    if (t < 1) requestAnimationFrame(move);
    else stop();
  }
  requestAnimationFrame(move);
}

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
      const open = link.parentElement.hasAttribute('data-selected');
      link.setAttribute('aria-expanded',String(open));
      if (open) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    }
    web.hidden = path !== 'web' && path !== 'both';
    extension.hidden = path !== 'extension';
    connection.hidden = path !== 'both';
    if (!selected) return;

    const [heading,lead] = introductions[path];
    title.textContent = heading;
    steps.querySelector('#steps-intro').textContent = lead;
    for (const link of web.querySelectorAll('[data-hosting-link],.setup-manual-link')) {
      const url = new URL(link.href);
      url.searchParams.set('path',path);
      link.href = url.href;
    }
    // Keep the device selection when the standalone guide is reopened.
    if (path === 'extension' && !guides) {
      // Only lay out the requested device before the browser positions the
      // invitation anchor. The other two guides can be several screens tall.
      const requested = new URLSearchParams(location.search).get('device');
      const device = requested === 'ios' || requested === 'android' ? requested : 'computer';
      const panels = extension.querySelectorAll('[data-install-panel]');
      for (const panel of panels) panel.hidden = panel.dataset.installPanel !== device;
      guides = import('./setup-extension-guide-b.js')
        .then(({initialiseExtensionGuides}) => {
          initialiseExtensionGuides(extension);
          if (device !== 'computer') extension.querySelector(`[data-device="${device}"]`).click();
        })
        .catch(() => {
          // The static device instructions and store links remain available.
          for (const panel of panels) panel.hidden = false;
          guides = undefined;
        });
    }
  }

  function collapse(link) {
    moving?.abort();
    const url = new URL(location.href);
    url.searchParams.delete('path');
    url.searchParams.delete('device');
    url.hash = '';
    history.pushState(null,'',url);
    render(null);
    link.focus({preventScroll:true});
    // On phones a full comparison is taller than the screen. Keep the
    // choices in reach when returning from the instructions.
    if (allowMotion()) {
      const bottom = table.getBoundingClientRect().bottom;
      scrollSetupTo(Math.min(scrollY,scrollY+bottom-innerHeight+20));
    }
  }

  function visit(path) {
    const url = new URL(location.href);
    url.searchParams.set('path',path);
    if (path !== 'extension') url.searchParams.delete('device');
    url.hash = steps.id;
    if (location.href !== url.href) history.pushState(null,'',url);
    render(path);
    title.focus({preventScroll:true});
    if (allowMotion()) {
      // Keep the exact button that was pressed above the revealed steps.
      const rail = document.querySelector('.study-navigation')?.offsetHeight || 0;
      scrollSetupTo(scrollY + table.tFoot.getBoundingClientRect().top - rail);
    } else {
      // Reveal the introduction only if it would otherwise be below the fold.
      title.parentElement.scrollIntoView({behavior:'instant',block:'nearest'});
    }
  }

  steps.querySelector('.ways-compare').addEventListener('click',event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const heading = document.getElementById('setup-title');
    if (location.hash !== '#' + heading.id) history.pushState(null,'','#'+heading.id);
    heading.focus({preventScroll:true});
    scrollSetupTo(0);
  });

  for (const link of choices) {
    // The real href still opens the standalone guide in a new tab or without JS.
    link.setAttribute('role','button');
    link.setAttribute('aria-controls',steps.id);
    link.addEventListener('keydown',event => {
      if (event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) link.click();
    });
    link.addEventListener('click',event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.getAttribute('aria-expanded') === 'true') collapse(link);
      else visit(link.parentElement.dataset.path);
    });
  }

  const restore = () => render(new URL(location.href).searchParams.get('path'));
  window.addEventListener('popstate',restore);
  restore();
  if (!steps.hidden && location.hash === '#' + steps.id) {
    steps.scrollIntoView({block:'start',behavior:'instant'});
  }
}
