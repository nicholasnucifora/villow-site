const disclosure = document.querySelector('.watch-pattern-disclosure');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (disclosure && document.startViewTransition && CSS.supports('selector(:active-view-transition-type(watch-pattern))')) {
  disclosure.querySelector('summary').addEventListener('click', event => {
    if (reducedMotion.matches && !document.body.hasAttribute('data-r-preview-motion')) return;

    event.preventDefault();
    document.startViewTransition({
      types: ['watch-pattern'],
      update: () => {
        disclosure.open = !disclosure.open;
      }
    });
  });
}
