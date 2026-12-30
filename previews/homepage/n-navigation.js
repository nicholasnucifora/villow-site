// Older homepage studies without the shared site directory still use this entry point.
const legacyHeader = document.querySelector('.version-n-story .n-header-slot > .i-header:not([data-site-directory])');
if (legacyHeader) {
  import('./scroll-navigation.js').then(({ initScrollNavigation }) => initScrollNavigation(legacyHeader));
}
