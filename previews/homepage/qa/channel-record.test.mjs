import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {channelRecordContents, channelRecordDialogs} from '../concepts-channel-record.mjs';

assert.ok(!channelRecordContents.includes('data-channel-year'),'The track and year labels are not interactive');
assert.ok(channelRecordContents.includes('data-channel-history-open'),'Full history has an explicit action');
assert.ok(channelRecordDialogs.includes('Uploaded 12 Feb 2017</time>'),'Dot previews include their upload dates');
for(let year=2011;year<=2026;year++) {
 assert.ok(channelRecordDialogs.includes(`data-channel-history-year="${year}"`),'Every year has a destination');
 assert.ok(channelRecordDialogs.includes(`data-history-jump="${year}"`),'Every year has an index action');
}
assert.ok(!channelRecordContents.includes('cb-record-now'),'The inferred present needs no Now caption');
assert.ok(!channelRecordContents.includes('--note-stem'),'Dots have no offset stems');

const node = (extra = {}) => ({
 events:{},attributes:{},style:{},hidden:true,closest:()=>null,
 addEventListener(name,handler){this.events[name]=handler;},
 setAttribute(name,value){this.attributes[name]=value;},
 removeAttribute(name){delete this.attributes[name];},
 toggleAttribute(name,enabled){if(enabled)this.attributes[name]='';else delete this.attributes[name];},
 focus(){document.activeElement=this;this.events.focus?.();},
 ...extra,
});
const dots = ['a','b'].map(id=>node({dataset:{channelNote:id},hasAttribute:name=>name==='data-note-preview',getBoundingClientRect:()=>({left:280,top:400,bottom:444,width:24})}));
const historyButton = node({dataset:{channelYear:'2017'}});
const fullHistoryButton = node();
const mapClasses = new Set();
const scrollCalls = [];
const animations = [];
const older = node({scrollHeight:312,animate(keyframes,options){const animation={keyframes,options,cancel(){this.cancelled=true;}};animations.push(animation);return animation;}});
const map = node({scrollTop:0,scrollTo(options){scrollCalls.push(options);this.scrollTop=options.top;},classList:{add:value=>mapClasses.add(value),remove:value=>mapClasses.delete(value),contains:value=>mapClasses.has(value)}});
const expandButton = node({hidden:false});
const record = node({hidden:false,dataset:{},getBoundingClientRect:()=>({right:308,bottom:610}),contains:item=>[...dots,fullHistoryButton].includes(item),querySelector:selector=>({'.cb-record-map':map,'[data-record-older]':older,'[data-record-expand]':expandButton,'[data-channel-history-open]':fullHistoryButton})[selector]});
const recordTrigger = node({focus(){document.activeElement=this;if(record.hidden)record.events.beforetoggle?.({newState:'open'});record.hidden=false;}});
const preview = node({id:'note-preview',popoverOpen:false,matches(){return this.popoverOpen;},showPopover(){this.popoverOpen=true;},hidePopover(){this.popoverOpen=false;},replaceChildren(content){this.content=content;},getBoundingClientRect:()=>({width:280,height:180})});
const title = node();
const targetYear = node({dataset:{historyStart:'2017',historyEnd:'2017'},scrollIntoView(options){this.scrollOptions=options;dialog.scrollTop=1100;}});
const targetNoteButton = node();
const targetNote = node({querySelector:()=>targetNoteButton,closest:()=>targetYear,scrollIntoView(options){this.scrollOptions=options;dialog.scrollTop=1100;}});
const sections = [[2026,120],[2025,1000],[2017,1200],[2011,1500]].map(([year,top])=>node({dataset:{historyStart:String(year),historyEnd:String(year)},getBoundingClientRect:()=>({top:top-dialog.scrollTop})}));
const jumps = Array.from({length:16},(_,i)=>node({dataset:{historyJump:String(2026-i)}}));
const overview = jumps.map((button,i)=>node({dataset:{overviewYear:String(2026-i)},querySelector:()=>button}));
const history = node({querySelector:selector=>selector.startsWith('[data-history-note=')?targetNote:selector==='[data-jump-target]'?(Object.hasOwn(targetNote.attributes,'data-jump-target')?targetNote:null):targetYear,querySelectorAll:selector=>selector==='[data-history-start]'?sections:selector==='[data-history-jump]'?jumps:overview});
const details = ['a','b'].map(id=>node({dataset:{channelNoteDetail:id}}));
const closeButton = node();
const dialog = node({
 open:false,showModal(){this.open=true;},close(){this.open=false;this.events.close();},
 classList:{toggle(){}},getBoundingClientRect:()=>({top:50}),scrollHeight:2000,clientHeight:500,
 querySelector:selector=>({'#cb-channel-dialog-title':title,'[data-channel-history]':history,'[data-channel-dialog-close]':closeButton,'.cb-dialog-head':{getBoundingClientRect:()=>({height:50})}})[selector],
 querySelectorAll:()=>details,
});
const document = {
 activeElement:null,
 body:{hasAttribute:()=>false},
 querySelector(selector){
  const id = selector.match(/^\[data-channel-preview="(.*?)"\]$/)?.[1];
  if (id) return {content:{cloneNode:()=>`preview-${id}`}};
  return {'#cb-channel-record':record,'.cb-channel-note-dialog':dialog,'#cb-channel-note-preview':preview,'.cb-channel-note-trigger':recordTrigger}[selector];
 },
 querySelectorAll:selector=>selector==='[data-channel-note]'?dots:[historyButton],
};
const window = node();
let citationCloses=0;
let reducedMotion=false;
const script = await readFile(new URL('../concepts-channel-record.js',import.meta.url),'utf8');
vm.runInNewContext(script.replace(/^import .*;\s*/m,''),{
 document,window,innerWidth:320,innerHeight:640,requestAnimationFrame:callback=>callback(),cancelAnimationFrame:()=>{},matchMedia:()=>({matches:reducedMotion}),
 closeActiveCitation(){citationCloses++;record.hidden=true;},
});

dots[0].events.pointerenter({pointerType:'touch'});
assert.equal(preview.hidden,true,'Touch does not need a hover step before opening a note');
dots[0].events.pointerenter({pointerType:'mouse'});
assert.equal(preview.content,'preview-a');
assert.equal(preview.hidden,false);
assert.equal(dots[0].attributes['aria-describedby'],'note-preview');
assert.equal(preview.style.left,'28px','A right-edge dot keeps its preview on screen');
assert.equal(preview.style.top,'212px','Preview moves above the dot when it would clip below');
dots[1].focus();
assert.equal(preview.content,'preview-b','Moving between dots replaces the preview');
assert.equal(dots[0].attributes['aria-describedby'],undefined,'The previous dot does not retain stale preview text');
dots[1].events.click();
assert.equal(dialog.open,true);
assert.equal(history.hidden,false,'A track dot opens the full channel timeline');
assert.ok(details.every(detail=>detail.hidden),'A track dot does not open an isolated note');
assert.equal(document.activeElement,targetNoteButton,'The matching video receives focus');
assert.equal(targetNote.scrollOptions.block,'start','The timeline scrolls to the matching video');
assert.equal(targetNote.attributes['data-jump-target'],'','The chosen note keeps a visible arrival highlight');
assert.equal(overview.find(year=>Object.hasOwn(year.attributes,'data-current')).dataset.overviewYear,'2017','The matching year is active');
assert.equal(preview.hidden,true);
assert.equal(citationCloses,1,'The parent popover closes so it cannot consume the modal’s Escape key');
historyButton.events.click();
assert.equal(targetNote.attributes['data-jump-target'],undefined,'Changing timeline destination clears the prior highlight');
assert.equal(history.hidden,false);
assert.ok(details.every(detail=>detail.hidden));
assert.equal(title.textContent,'Channel timeline');
assert.equal(document.activeElement,targetYear,'Year selection focuses that part of the history');
assert.equal(targetYear.scrollOptions.block,'start','Year selection scrolls to the matching year');
assert.equal(overview.find(year=>Object.hasOwn(year.attributes,'data-current')).dataset.overviewYear,'2017','The overview follows a jump to an older note');
assert.equal(citationCloses,1,'History navigation uses the existing modal');
closeButton.events.click();
assert.equal(dialog.open,false);
assert.equal(record.hidden,false,'Closing restores the parent record');
assert.equal(document.activeElement,dots[1],'Focus returns to the dot that opened the modal');
window.events.scroll();
assert.equal(preview.hidden,true,'A scrolled preview cannot remain detached from its dot');
dots[0].focus();
record.hidden=true;
record.events.toggle({newState:'closed'});
assert.equal(preview.hidden,true,'Closing the parent also dismisses the dot preview');
dots[0].events.pointerenter({pointerType:'mouse'});
assert.equal(preview.hidden,true,'A hidden record cannot reopen a stray preview');

record.events.beforetoggle({newState:'open'});
record.hidden=false;
expandButton.events.click();
assert.equal(older.hidden,false,'Expansion reveals the complete channel lifetime');
assert.equal(expandButton.hidden,true,'There is no collapse control after expansion');
assert.equal(mapClasses.has('is-expanded'),true);
assert.equal(document.activeElement,map,'The expanded record receives keyboard focus');
assert.equal(record.dataset.recordExpanded,'true','The popup grows vertically');
assert.equal(map.style.height,'','The expanded track takes its full natural height');
assert.equal(map.style.maxHeight,'','No old viewport cap constrains the expanded track');
assert.equal(animations[0].keyframes.height.join(','),'0px,312px','Older years unfold above the recent years');
assert.equal(record.dataset.recordRight,'308','Expansion retains the existing right edge');
assert.equal(record.dataset.recordBottom,'610','Expansion retains the existing bottom edge');
assert.equal(map.scrollTop,0,'Expanded years are shown together instead of in a small scrolling window');
fullHistoryButton.events.click({currentTarget:fullHistoryButton});
assert.equal(history.hidden,false,'The bottom action opens full history');
assert.equal(dialog.scrollTop,0,'Full history starts with the latest notes');
assert.equal(overview.find(year=>Object.hasOwn(year.attributes,'data-current')).dataset.overviewYear,'2026','Reopening history resets its overview');
jumps[9].focus();
jumps[9].events.click();
assert.equal(document.activeElement,jumps[9],'Year-index navigation preserves keyboard focus');
assert.equal(targetYear.scrollOptions.behavior,'instant','Clicking a year jumps immediately');
assert.equal(jumps[9].attributes['aria-current'],'location','The selected year is announced in the index');
dialog.events.scroll();
assert.equal(jumps[9].attributes['aria-current'],'location','The jump scroll event does not select the preceding year');
dialog.scrollTop=950;
dialog.events.scroll();
assert.deepEqual(overview.filter(year=>Object.hasOwn(year.attributes,'data-current')).map(year=>year.dataset.overviewYear),['2025'],'Each quiet year is highlighted individually');
dialog.scrollTop=1500;
dialog.events.scroll();
assert.equal(overview.filter(year=>Object.hasOwn(year.attributes,'data-current')).length,1);
assert.equal(overview.at(-1).attributes['data-current'],'','The end of history highlights the creation year');
closeButton.events.click();
assert.equal(older.hidden,true,'Returning from history opens the compact record again');
assert.equal(expandButton.hidden,false);
assert.equal(mapClasses.has('is-expanded'),false);
assert.equal(document.activeElement,fullHistoryButton,'The full-history action receives restored focus');
assert.equal(map.style.height,'');
assert.equal(record.dataset.recordExpanded,undefined,'Reopening resets the expanded popup size');
assert.equal(record.dataset.recordRight,undefined,'Reopening discards the previous expansion anchor');
assert.equal(animations[0].cancelled,true,'Reset cancels any expansion still in progress');
reducedMotion=true;
expandButton.events.click();
assert.equal(animations.length,1,'Reduced motion reveals all years without an animation');
dots[0].closest=()=>older.hidden?older:null;
dots[0].events.click();
closeButton.events.click();
assert.equal(document.activeElement,recordTrigger,'A now-hidden older dot never receives restored focus');
