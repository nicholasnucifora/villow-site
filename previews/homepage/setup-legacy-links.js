import {previewPageURL} from './preview-pages.js';

// Earlier bookmarks pointed to the instructions on the comparison page.
const legacy = {'#web-app':'web','#create':'web','#join':'web','#extension':'extension','#use-together':'both'};
function openLegacyInstructions() {
  const path = legacy[location.hash];
  if (path) location.replace(`${previewPageURL('setup-instructions')}?path=${path}${location.hash}`);
}
window.addEventListener('hashchange', openLegacyInstructions);
openLegacyInstructions();
