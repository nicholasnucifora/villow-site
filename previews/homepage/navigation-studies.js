import {timePageTitle} from './site-routes.js';

// Shared header and footer copy.
const familiarNavigation={
 primary:['Get involved','Get started'],
 project:'A Fix the Web project',
 description:'Villow is an app for YouTube, made by Fix the Web to show what better looks like.',
 groups:[
  ['Villow',['Get started',timePageTitle,'Hosting guide','Try Villow']],
  ['Help',['Questions','Contact','Privacy','Terms']],
  ['Community',['Get involved','Discord','Reddit']],
  ['Project',['Design concepts','Release notes','Partners','GitHub']],
 ],
};
export const navigationStudies={
 '33':{...familiarNavigation,name:'Natural Varela'},
 '34':{...familiarNavigation,name:'Soft Nunito'},
};
