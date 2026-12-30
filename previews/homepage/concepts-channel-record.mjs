// Fictional videos for the private channel-record interaction study.
// The corrections link to real source material; none describes a real creator.
import {aiConceptIcons} from './concepts-ai-icons.mjs';
const moonSource = 'https://science.nasa.gov/moon/top-moon-questions/';
const saturnSource = 'https://science.nasa.gov/saturn/facts/';
export const channelNotes = [
  {id:'dark-side', title:'NASA Finds a Side of the Moon That Never Sees Sunlight!', art:'moon', uploaded:'2017-02-12', upheld:'2017-02-18', note:'The far side of the Moon also receives sunlight. “Far side” describes the side facing away from Earth, not a side that stays dark.', source:moonSource, sourceLabel:'NASA · Moon questions'},
  {id:'asteroid', title:'Asteroid Will Hit Earth in March 2026!', art:'asteroid', uploaded:'2026-02-10', upheld:'2026-02-12', note:'The video names asteroid 2024 YR4. NASA’s update concerned a possible encounter in December 2032, not March 2026, and had already ruled out any significant Earth impact risk. It did not announce an incoming collision.', source:'https://science.nasa.gov/blogs/planetary-defense/2025/02/24/latest-calculations-conclude-asteroid-2024-yr4-now-poses-no-significant-threat-to-earth-in-2032-and-beyond/', sourceLabel:'NASA · Asteroid 2024 YR4 update'},
  {id:'rotation', title:'The Moon Has Stopped Spinning!', art:'moon', uploaded:'2026-06-12', upheld:'2026-06-16', note:'The Moon has not stopped rotating. One rotation takes the same time as one orbit around Earth, which is why we keep seeing the same side.', source:moonSource, sourceLabel:'NASA · Moon questions'},
  {id:'mars', title:'Blue Sunset Exposes NASA’s Fake Mars Footage!', art:'mars', uploaded:'2026-08-08', upheld:'2026-08-11', note:'A blue glow near the setting Sun can occur on Mars. Fine dust affects how sunlight travels through its atmosphere, so the colour alone does not show that a Mars image is fake.', source:'https://science.nasa.gov/solar-system/planets/mars/what-does-a-sunrise-sunset-look-like-on-mars/', sourceLabel:'NASA · Sunsets on Mars'},
  {id:'rings', title:'Saturn’s Rings Have Turned Solid!', art:'saturn', uploaded:'2026-10-06', upheld:'2026-10-09', note:'The rings are made of separate pieces of ice and rock. They have not become the continuous, solid surface shown in the video’s illustration.', source:saturnSource, sourceLabel:'NASA · Saturn facts'},
  {id:'phases', title:'Earth’s Shadow Is Swallowing the Moon Tonight!', art:'moon', uploaded:'2026-10-27', upheld:'2026-11-02', note:'The video shows an ordinary crescent Moon. That shape comes from our view of its sunlit half, not Earth’s shadow. Earth’s shadow produces a lunar eclipse, not the monthly cycle of phases.', source:moonSource, sourceLabel:'NASA · Moon questions'},
  {id:'eclipse', title:'Total Solar Eclipse Caught on Camera Today!', art:'eclipse', uploaded:'2026-11-17', upheld:'2026-11-20', note:'At 5:47, the video claims this eclipse is happening today. The footage is from 21 August 2017.', source:'https://science.nasa.gov/science-research/heliophysics/2017-total-solar-eclipse-news/', sourceLabel:'NASA · The 2017 eclipse'},
];
const dateLabel = value => new Date(`${value}T12:00:00Z`).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const escape = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

function thumbnail(art) {
  if (art === 'eclipse') return '<img src="assets/cb-eclipse.svg" alt="" width="536" height="300">';
  if (art === 'asteroid') return '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#243e4b"/><g fill="#d7dfc3"><circle cx="25" cy="16" r="1"/><circle cx="141" cy="60" r="1"/><circle cx="109" cy="74" r=".8"/></g><circle cx="29" cy="87" r="40" fill="#608f91"/><path d="m1 59 15 2 7 14 18 4 5 11H0Zm44-8 11 10-5 9-13-9Z" fill="#9fb18b"/><path d="m70 38 65-27-48 39Z" fill="#e7c88c" opacity=".7"/><path d="m78 38 40-16" stroke="#fff0b8" stroke-width="3" stroke-linecap="round"/><path d="m64 34 15 2 7 13-9 11-16-5-5-11Z" fill="#b6a28b"/><path d="m64 43 7-3 6 7-8 6Z" fill="#8d7c6e"/></svg>';
  const subject = art === 'saturn'
    ? '<ellipse cx="80" cy="45" rx="51" ry="13" transform="rotate(-22 80 45)" fill="none" stroke="#aebda5" stroke-width="7"/><circle cx="80" cy="45" r="26" fill="#d8bc86"/><path d="M54 40q26 9 52 0M55 51q25 8 50-1" fill="none" stroke="#b59668" stroke-width="5"/><path d="M29 45a51 13 0 0 0 102 0" transform="rotate(-22 80 45)" fill="none" stroke="#e1d5b4" stroke-width="7"/>'
    : art === 'mars'
      ? '<circle cx="94" cy="52" r="28" fill="#7198a2"/><circle cx="94" cy="55" r="10" fill="#d5e8dc"/><path d="M0 71 31 62 62 68 91 65 119 72 160 61V90H0Z" fill="#975d49"/><path d="M0 82 48 75 91 84 160 72V90H0Z" fill="#734c40"/>'
      : '<circle cx="82" cy="45" r="29" fill="#e2dfbd"/><g fill="#b2b89a"><circle cx="73" cy="30" r="8"/><circle cx="91" cy="51" r="10"/><circle cx="69" cy="58" r="5"/><circle cx="94" cy="31" r="4"/></g>';
  return `<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="${art === 'mars' ? '#4d6974' : '#244a50'}"/><g fill="#d7dfc3"><circle cx="19" cy="17" r="1.2"/><circle cx="132" cy="24" r="1"/><circle cx="40" cy="70" r=".8"/></g>${subject}</svg>`;
}

// Keep the exact Community Note seal; replace only its central tick.
const noteBadgePath = aiConceptIcons.notes.match(/<path d="([^"]+)"/)?.[1].split('M176.49')[0];
if (!noteBadgePath?.endsWith('Z')) throw new Error('Community Note badge shape changed');
export const channelRecordTriggerLabel = `<svg viewBox="0 0 256 256" aria-hidden="true"><path d="${noteBadgePath}" fill="currentColor"/><g fill="currentColor"><circle cx="96" cy="112" r="12"/><circle cx="160" cy="112" r="12"/></g><path d="M84 169Q128 125 172 169" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round"/></svg>`;

export const channelCreated = '2011-11-25';
export const recordDate = '2026-11-25';
const firstYear = Number(channelCreated.slice(0,4));
const lastYear = Number(recordDate.slice(0,4));
const firstRecentYear = lastYear - 2;
const years = Array.from({length:lastYear-firstYear+1},(_,i)=>firstYear+i);
const yearNotes = year => channelNotes.filter(note => note.uploaded.startsWith(String(year)));

export function recordYear(year) {
 const start = Date.parse(`${year}-01-01T00:00:00Z`);
 const end = Date.parse(year === lastYear ? `${recordDate}T00:00:00Z` : `${year+1}-01-01T00:00:00Z`);
 const rightward = (lastYear-year)%2 === 0;
 const position = date => {
  const fraction = (Date.parse(`${date}T00:00:00Z`)-start)/(end-start);
  return rightward ? fraction : 1-fraction;
 };
 const notes = yearNotes(year).map(note=>({...note,position:position(note.uploaded)}));
 const dots = notes.map(note=>`<button type="button" class="cb-record-dot" style="--note-position:${(6.6667+note.position*86.6666).toFixed(3)}%" data-channel-note="${note.id}" data-note-preview aria-label="Find in channel timeline: ${escape(note.title)} Uploaded ${dateLabel(note.uploaded)}" aria-haspopup="dialog"><span aria-hidden="true"></span></button>`).join('');
 const startX = year === firstYear ? 20+position(channelCreated)*260 : rightward ? 20 : 280;
 const endX = rightward ? 280 : 20;
 const turn = year === lastYear ? '' : rightward ? 'C296 18 296 42 280 42' : 'C4 18 4 42 20 42';
 return `<div class="cb-record-year" data-record-year="${year}"${year===firstRecentYear?' data-first-recent':''}>
  <div class="cb-record-year-path"><span>${year}</span><svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M${startX.toFixed(2)} 18H${endX}${turn}"/></svg>${year===firstRecentYear?'<svg class="cb-record-continuation" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path class="cb-record-tail" d="M8 6C8 12 12 18 20 18"/><path class="cb-record-join" d="M20-6C4-6 4 18 20 18"/></svg>':''}</div>
${year===firstRecentYear?'<button type="button" class="cb-record-expand" data-record-expand aria-label="Show earlier years" aria-expanded="false" aria-controls="cb-record-older"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V5m-5 5 5-5 5 5"/></svg><span>Earlier years</span></button>':''}
${dots}${year===firstYear?`<span class="cb-record-origin" style="left:${(startX/3).toFixed(3)}%" aria-label="Channel created ${dateLabel(channelCreated)}"></span>`:''}
 </div>`;
}

export const channelRecordContents = `<h4 id="cb-channel-record-title">Corrections over time</h4>
 <div class="cb-record-map" role="group" tabindex="0" aria-label="Channel corrections by year. Most recent three years shown.">
  <div id="cb-record-older" data-record-older hidden>${years.filter(year=>year<firstRecentYear).map(recordYear).join('')}</div>
  ${years.filter(year=>year>=firstRecentYear).map(recordYear).join('')}
 </div>
 <button type="button" class="cb-record-more" data-channel-history-open aria-haspopup="dialog">View entire timeline</button>`;

const historyEntries = notes => notes.map(note => `<li data-history-note="${note.id}"><button type="button" data-channel-note="${note.id}"><time datetime="${note.uploaded}">${dateLabel(note.uploaded)}</time><span class="cb-channel-history-video"><span class="cb-channel-thumb">${thumbnail(note.art)}</span><strong>${note.title}</strong></span></button><div class="cb-channel-history-note"><h3>Community note</h3><p>${note.note}</p><a class="cb-channel-note-source" href="${note.source}" target="_blank" rel="noopener">${note.sourceLabel} <span aria-hidden="true">↗</span></a></div></li>`).join('');
const historyYears = [...years].reverse().map(year=>`<section class="cb-channel-history-year${yearNotes(year).length?'':' cb-channel-history-empty'}" data-channel-history-year="${year}" data-history-start="${year}" data-history-end="${year}" tabindex="-1" aria-label="${year} channel history"><h3>${year}</h3>${yearNotes(year).length?`<ol class="cb-channel-history-list">${historyEntries([...yearNotes(year)].reverse())}</ol>`:'<p>No corrections on record</p>'}${year===firstYear?`<div class="cb-channel-history-origin"><span aria-hidden="true"></span><div><strong>Everyday Orbit begins</strong><time datetime="${channelCreated}">${dateLabel(channelCreated)}</time></div></div>`:''}</section>`).join('');
const historyOverview = `<nav class="cb-channel-history-overview" aria-label="Channel lifetime overview"><ol>${[...years].reverse().map(year=>`<li data-overview-year="${year}"><button type="button" data-history-jump="${year}" aria-label="Go to ${year}: ${yearNotes(year).length} ${yearNotes(year).length===1?'video':'videos'} with corrections"><span>${year}</span><span class="cb-history-year-marks" aria-hidden="true">${yearNotes(year).map(()=>'<i></i>').join('')}</span></button></li>`).join('')}</ol></nav>`;

export const channelRecordDialogs = `<div class="cb-channel-note-preview" id="cb-channel-note-preview" role="tooltip" popover="manual" hidden></div>
  ${channelNotes.map(note => `<template data-channel-preview="${note.id}"><div class="cb-channel-preview-video"><div class="cb-channel-thumb">${thumbnail(note.art)}</div><strong>${note.title}</strong></div><time class="cb-channel-preview-date" datetime="${note.uploaded}">Uploaded ${dateLabel(note.uploaded)}</time><p>${note.note}</p></template>`).join('')}
  <dialog class="cb-correction-dialog cb-channel-note-dialog" aria-labelledby="cb-channel-dialog-title">
    <div class="cb-dialog-head"><h2 id="cb-channel-dialog-title" tabindex="-1">Community note</h2><button class="cb-dialog-close" type="button" data-channel-dialog-close aria-label="Close channel note">${closeIcon}</button></div>
    <div data-channel-history hidden><p class="cb-channel-history-identity">Everyday Orbit · Fictional channel · Created ${dateLabel(channelCreated)}</p><div class="cb-channel-history-layout">${historyOverview}<div class="cb-channel-history-entries">${historyYears}</div></div></div>
    ${channelNotes.map(note => `<article data-channel-note-detail="${note.id}" hidden><div class="cb-dialog-video"><div class="cb-channel-thumb">${thumbnail(note.art)}</div><div><strong>${note.title}</strong><p>Everyday Orbit · Fictional channel</p><p>Uploaded ${dateLabel(note.uploaded)}</p></div></div><div class="cb-dialog-content"><h3>Community note</h3><p>${note.note}</p><a class="cb-channel-note-source" href="${note.source}" target="_blank" rel="noopener">${note.sourceLabel} <span aria-hidden="true">↗</span></a><p class="cb-channel-upheld">Note upheld ${dateLabel(note.upheld)}</p></div><button type="button" class="cb-record-more" data-channel-year="${note.uploaded.slice(0,4)}">View ${note.uploaded.slice(0,4)} in the timeline</button></article>`).join('')}
  </dialog>`;
