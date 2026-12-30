export function initScrollNavigation(header) {
  // Keep the original space occupied when the header moves to the viewport.
  let slot = header.parentElement;
  if (!slot.classList.contains('n-header-slot')) {
    slot = document.createElement('div');
    slot.className = 'n-header-slot';
    header.before(slot);
    slot.append(header);
  }

  const rail = header.hasAttribute('data-site-directory') && document.querySelector('.preview-rail.study-navigation');
  let railHeight = 0;
  if (rail && getComputedStyle(rail).position === 'sticky') {
    const updateRailHeight = () => {
      railHeight = rail.getBoundingClientRect().height;
      header.style.setProperty('--navigation-rail-height', `${railHeight}px`);
    };
    updateRailHeight();
    new ResizeObserver(updateRailHeight).observe(rail);
  }

  let previous = window.scrollY;
  let floating = false;
  let ticking = false;
  let revealFrame = 0;

  const update = () => {
    const current = window.scrollY;
    const delta = current - previous;
    if (current <= 1) {
      floating = false;
      cancelAnimationFrame(revealFrame);
      header.classList.remove('n-header-floating', 'n-header-scrolled', 'n-header-hidden');
    } else if (delta < -3 && (floating || slot.getBoundingClientRect().bottom <= railHeight)) {
      if (!floating) {
        floating = true;
        header.classList.add('n-header-floating', 'n-header-scrolled', 'n-header-hidden');
        header.getBoundingClientRect();
        revealFrame = requestAnimationFrame(() => {
          if (floating) header.classList.remove('n-header-hidden');
        });
      } else {
        header.classList.remove('n-header-hidden');
      }
    } else if (floating && delta > 3 && !header.contains(document.activeElement) && !header.hasAttribute('data-directory-open')) {
      cancelAnimationFrame(revealFrame);
      header.classList.add('n-header-hidden');
    }
    if (Math.abs(delta) > 3) previous = current;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('n-header-hidden'));
}
