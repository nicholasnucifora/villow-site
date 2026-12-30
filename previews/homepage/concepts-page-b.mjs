import {conceptsPageBody} from './concepts-page-a.mjs';
import {researchCitation} from './concepts-citations.mjs';
import {aiConceptIcons} from './concepts-ai-icons.mjs';
import {channelRecordTriggerLabel, channelRecordContents, channelRecordDialogs} from './concepts-channel-record.mjs';
import {algorithmChapter} from './concepts-algorithm.mjs';
import {incentivesChapter} from './concepts-incentives.mjs';
import {escapeLink,siteLinks} from './site-links.mjs';

// B presents the concepts as open chapters and can add examples of its own.
const chapters = [
 {id:'corrections',label:'Community notes',short:'Community notes',color:'#edf2e5'},
 {id:'creator-actions',label:'A real-world next step',short:'Next steps',color:'#f6edda'},
 {id:'designing-for-kids',label:'Designing for kids',short:'Designing for kids',color:'#f3e8dd'},
 {id:'ai',label:'Exploring technology',short:'AI ideas',color:'#f7f4e9'},
 {id:'youtube-api-limits',color:'#f1e7e1'},
 {id:'trust',label:'Comments, bots and trust',short:'Comments &amp; trust',color:'#eaf0e3'},
 {id:'recommendations',label:'Recommendations from people',short:'Discovery',color:'#eee7d9'},
 {id:'algorithm',label:'An open algorithm',short:'The algorithm',color:'#f3e8dd'},
 {id:'incentives',label:'Financial incentives',short:'Incentives',color:'#edf2e5'},
 {id:'broader-web',color:'#fbfaf3'},
];
const footerColor = '#e5ebdc';
// Explicit, off-centre crest/trough points give each boundary a flowing swish.
// The second curve mirrors the first; both keep horizontal tangents at the edges.
const curves = [
 'M0 66 C150 66 220 16 410 16 C650 16 730 108 970 108 C1180 108 1280 52 1440 52 L1440 128 L0 128 Z',
 'M0 52 C160 52 260 108 470 108 C710 108 790 16 1030 16 C1220 16 1290 66 1440 66 L1440 128 L0 128 Z',
];
const wave = (color,index) => `<svg class="cb-wave" viewBox="0 0 1440 128" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path fill="${color}" d="${curves[index%curves.length]}"/></svg>`;

const aiIdeas = [
  {
    id:'chapters', icon:'chapters', tabLabel:'Video chapters', title:'Generate chapters for a video',
    benefit:'Chapters can make it easier to find a specific part of a video. Viewers could request chapters on a video that has none. The creator would see how many people asked and could write the chapters or use AI for a draft.',
    caution:'YouTube allows automatic chapters <strong>by default</strong> on new uploads. Creators have to <a class="cb-inline-link" href="https://support.google.com/youtube/answer/9884579?hl=en" target="_blank" rel="noopener">turn them off manually</a>. People have found the chapters to be generic, poorly timed or inappropriate for the video. <a class="cb-inline-link" href="https://www.reddit.com/r/youtube/comments/1y3gzha/wtf_youtube/" target="_blank" rel="noopener">One viewer reported finding them on a death announcement</a>. Another concern is that creators could feel pressured to use AI or write chapters themselves when they don’t have the time.',
    stance:'YouTube should test an opt-in feature that lets creators request AI-drafted chapters. The tool should prompt creators to check the titles and timestamps, make any corrections and approve the chapters before they go live. A note below the chapter list would tell viewers when AI helped draft it.',
  },
  {
    id:'video-conversations', icon:'chat', tabLabel:'Talk with AI', title:'Talk with AI about a video',
    benefit:'Ask questions, unpack an argument or explore sources with an AI that can refer to the video and its transcript. If a conversation raises a potentially misleading claim, it could prompt the viewer to <a class="cb-inline-link cb-ai-idea-link" href="#ai-community-notes">consider a community note</a>.',
    caution:'AI can sound confident while missing context or getting things wrong. A chat could also draw attention away from the video and discussion with other people.',
    stance:'We’d want to test whether this helps viewers understand a video without reducing conversation with other people. Track whether the option changes how often viewers comment. If it proves useful, keep it optional, link answers to the video and sources, and make it easy to return to watching. A concern raised in chat should lead to checking the evidence before proposing a note.',
  },
  {
    id:'community-notes', icon:'notes', tabLabel:'AI for community notes', title:'AI for community notes',
    benefitLabel:'Why assistance matters.',
    benefit:'It isn’t realistic to expect viewers to research every video they watch. Finding sources, checking claims and writing a clear note takes time, and the work is voluntary. Notes also need reviewers with different perspectives to weigh in. That is a lot to ask without help.',
    requestedCheck:'AI could check factual claims in the transcript against sources and draft a note tied to the relevant moment. A video’s More menu could offer “Request AI fact-check,” focusing the work on videos viewers want checked. Testing could help decide how many requests should trigger a review.',
    caution:'AI can hallucinate details, misread claims or reflect biases in its training data. A request for a check would flag a video for review; it would not establish that the video is wrong.',
    stance:'We’d explore this as an aid to note writers. Drafts would credit AI assistance and stay in review until contributors with different perspectives have checked the evidence and agreed the note is helpful. <a class="cb-inline-link" href="https://communitynotes.x.com/guide/en/api/overview" target="_blank" rel="noopener">X already accepts AI-written notes for human review</a>.',
  },
];

function aiChapter() {
  return `<div class="concepts-ai-intro cb-ai-intro">
    <h2>Generative AI.</h2>
    <p>On platforms like YouTube, we think most uses of generative AI are likely to do more harm than good—and we’re sceptical YouTube is getting that balance right today.</p>
    <p>Just as Villow tries to keep what’s worthwhile about social media while cutting back its harms, we’re taking the same measured approach to AI. Here are three optional ways it could genuinely help.</p>
    <p>Each would need a clear benefit to justify its costs—including reliability, data use and energy.</p>
  </div>
  ${ideaReader('ai', 'Generative AI ideas', aiIdeas, idea => `<div class="cb-ai-discussion">
    <div class="cb-ai-benefit">
      <p class="cb-ai-point"><strong>${idea.benefitLabel || 'Benefit.'}</strong> <span>${idea.benefit}</span></p>${idea.requestedCheck ? `
      <p class="cb-ai-point"><strong>How AI could help.</strong> <span>${idea.requestedCheck}</span></p>` : ''}
    </div>
    <p class="cb-ai-point cb-ai-concern"><strong>Concern.</strong> <span>${idea.caution}</span></p>
    <p class="cb-ai-point cb-ai-stance"><strong>Our take.</strong> <span>${idea.stance}</span></p>
  </div>`)}`;
}

function ideaReader(group, label, ideas, renderCopy) {
  return `<div class="cb-ai-reader${group === 'api' ? ' cb-api-reader' : ''}">
    <div class="cb-ai-tabs" role="tablist" aria-label="${label}" hidden>
      ${ideas.map(idea => `<button type="button" class="cb-ai-tab" role="tab" id="${group}-tab-${idea.id}" aria-controls="${group}-${idea.id}">${idea.icon ? `
        <span class="cb-ai-icon" aria-hidden="true">${aiConceptIcons[idea.icon]}</span>` : ''}
        <span>${idea.tabLabel}</span>
      </button>`).join('')}
    </div>
    <div class="cb-ai-panels">
      ${ideas.map(idea => `<article class="cb-ai-panel" id="${group}-${idea.id}">
        <h3>${idea.title}</h3>
        ${renderCopy(idea)}
      </article>`).join('')}
    </div>
  </div>`;
}

// These illustrations are demonstrations of proposals, not live features.
const eclipseSource = 'https://science.nasa.gov/science-research/heliophysics/2017-total-solar-eclipse-news/';
const eclipseDuration = 10 * 60;
const eclipseClaimTime = 5 * 60 + 47;
const eclipseNoteStart = eclipseClaimTime - 30;
const eclipseNoteEnd = eclipseClaimTime + 30;
const videoTime = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const videoPosition = seconds => `${(seconds / eclipseDuration * 100).toFixed(3)}%`;
const correctionNote = `At ${videoTime(eclipseClaimTime)}, the video claims this eclipse is happening today. The footage is from 21 August 2017. <a href="${eclipseSource}" target="_blank" rel="noopener">NASA: the 2017 eclipse</a>`;
const noteRating = name => `<fieldset class="cb-note-rating"><legend>Was this note helpful?</legend><label><input type="radio" name="${name}" value="yes"> Yes</label><label><input type="radio" name="${name}" value="somewhat"> Somewhat</label><label><input type="radio" name="${name}" value="no"> No</label></fieldset>`;

const watchNote = `<aside class="concepts-note" aria-label="Community note example">
  <div class="cb-note-heading"><span class="concepts-note-symbol" aria-hidden="true">${aiConceptIcons.notes}</span><h3>Community note</h3></div>
  <p class="cb-note-example">${correctionNote}</p>
  ${noteRating('cb-note-inline')}
</aside>`;

const thumbnailLabels = `<div class="cb-citation cb-feed-note">
  <a class="cb-feed-note-trigger" href="${eclipseSource}" target="_blank" rel="noopener" data-citation-trigger aria-label="Community noted. Read the correction about the eclipse date">
    ${aiConceptIcons.notes} Community noted
  </a>
  <div class="cb-citation-popover cb-feed-note-popover" id="cb-feed-note" data-placement="above" popover="manual" role="dialog" aria-labelledby="cb-feed-note-title" hidden>
    <strong class="cb-citation-title" id="cb-feed-note-title">A correction to the date</strong>
    <span class="cb-citation-finding">Viewers added this note because the title says “today”. The footage shows the solar eclipse of 21 August 2017.</span>
    <a class="cb-citation-source" href="${eclipseSource}" target="_blank" rel="noopener">See NASA’s eclipse record <span aria-hidden="true">↗</span></a>
    <button class="cb-citation-close" type="button" aria-label="Close community note"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>
</div>
<time class="cb-eclipse-duration" datetime="PT10M" aria-label="10 minutes">${videoTime(eclipseDuration)}</time>`;

const watchControls = `<div class="cb-watch-player" role="img" aria-label="Paused video at ${videoTime(eclipseClaimTime)} of ${videoTime(eclipseDuration)}. Community note covers ${videoTime(eclipseNoteStart)} to ${videoTime(eclipseNoteEnd)}.">
  <div class="cb-watch-track" aria-hidden="true" style="--cb-playhead:${videoPosition(eclipseClaimTime)};--cb-note-start:${videoPosition(eclipseNoteStart)};--cb-note-end:${videoPosition(eclipseNoteEnd)}">
    <span class="cb-watch-played"></span><span class="cb-watch-note-range"></span><span class="cb-watch-playhead"></span>
  </div>
  <div class="cb-watch-controls" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 4.5v15L20 12z"/></svg>
    <svg class="cb-watch-volume" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>
    <span class="cb-watch-clock">${videoTime(eclipseClaimTime)} / ${videoTime(eclipseDuration)}</span>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="m9.5 3-.7 2.6-2 .9-2.4-.7-2 3.4 1.8 1.9v1.8l-1.8 1.9 2 3.4 2.4-.7 2 .9.7 2.6h5l.7-2.6 2-.9 2.4.7 2-3.4-1.8-1.9v-1.8l1.8-1.9-2-3.4-2.4.7-2-.9-.7-2.6z"/><circle cx="12" cy="12" r="3"/></svg>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>
  </div>
</div>`;

function eclipseVideo(overlay) {
  return `<figure class="cb-eclipse-video">
    <div class="cb-eclipse-image">
      <img src="assets/cb-eclipse.svg" alt="Illustration of an eclipse over mountains" width="536" height="300">${overlay}
    </div>
    <figcaption class="cb-eclipse-title">Total Solar Eclipse Caught on Camera Today!</figcaption>
  </figure>`;
}

const channelProfile = `<article class="cb-channel-profile" aria-labelledby="cb-channel-name">
  <header class="cb-channel-header">
    <span class="cb-channel-avatar" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none"><defs><linearGradient id="cb-orbit-sky" x1="8" y1="4" x2="56" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#284d51"/><stop offset="1" stop-color="#102e35"/></linearGradient><linearGradient id="cb-orbit-planet" x1="22" y1="18" x2="43" y2="46" gradientUnits="userSpaceOnUse"><stop stop-color="#f0d8a4"/><stop offset="1" stop-color="#b58b63"/></linearGradient><clipPath id="cb-orbit-disc"><circle cx="32" cy="32" r="14"/></clipPath></defs><circle cx="32" cy="32" r="32" fill="url(#cb-orbit-sky)"/><g fill="#ecedce"><circle cx="13" cy="15" r="1"/><circle cx="48" cy="13" r=".8"/><circle cx="49" cy="48" r="1"/><circle cx="17" cy="49" r=".7"/></g><ellipse cx="32" cy="32" rx="26" ry="8" transform="rotate(-27 32 32)" stroke="#c9ceb1" stroke-width="4"/><circle cx="32" cy="32" r="14" fill="url(#cb-orbit-planet)"/><g clip-path="url(#cb-orbit-disc)" stroke="#bc996e" stroke-width="3" opacity=".5"><path d="M16 24c9 4 20 4 32 0M15 32c12 5 24 5 35 0M17 40c11 4 22 3 31-1"/></g><path d="M6 32a26 8 0 0 0 52 0" transform="rotate(-27 32 32)" stroke="#e6dcc0" stroke-width="4"/><path d="M6 32a26 8 0 0 0 52 0" transform="rotate(-27 32 32)" stroke="#adbda8" stroke-width="1"/></svg></span>
    <div class="cb-channel-identity"><h3 id="cb-channel-name">Everyday Orbit</h3><span>Science · Fictional channel</span></div>
    <div class="cb-citation cb-channel-notes">
      <button class="cb-channel-note-trigger" type="button" data-citation-trigger aria-label="Channel corrections. View notes">${channelRecordTriggerLabel}</button>
      <div class="cb-citation-popover cb-channel-record-popover" id="cb-channel-record" data-alignment="end" data-avoid-anchor="true" popover="manual" role="dialog" aria-labelledby="cb-channel-record-title" hidden>
        ${channelRecordContents}
        <button class="cb-citation-close" type="button" aria-label="Close channel notes record"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
    </div>
  </header>
  <div class="cb-channel-explanation">
    <div>
      <h4>Priority in the algorithm</h4>
      <p>A strong track record on factual accuracy could earn a channel more priority in recommendations. Repeated, substantiated misinformation could lower it.</p>
      <h4>Where this could help</h4>
      <p>Any channel making factual claims—including interviews, podcasts and everyday commentary. The aim is to reward care with the facts and accountability to viewers.</p>
    </div>
    <svg class="cb-channel-record-arrow" viewBox="0 0 48 88" fill="none" aria-hidden="true"><path d="M5 80C30 78 42 48 30 5M24 14L30 5L38 11"/></svg>
  </div>
</article>`;

const corrections = `<div class="cb-notes-layout">
  <div class="cb-notes-pair">
    <div class="concepts-copy">
      <h2>Community notes.</h2>
      <p>We’d like a correction to reach you while you’re choosing a video, or when a note is added to something you watched last week. <a class="cb-inline-link" href="https://support.google.com/youtube/answer/14925346?hl=en" target="_blank" rel="noopener">YouTube already shows notes below videos</a>. Opening up note writing beyond the US would let more people contribute.</p>
      <div class="cb-notes-video-copy">
        <h3>Notes when you need them</h3>
        <p>Research on X suggests notes can slow the spread of misleading posts.${researchCitation(1)} We’d keep corrections and their sources within reach as people choose a video, watch it or visit its channel, so they can check a claim whenever it comes up.</p>
      </div>
      <h3>Getting the system right</h3>
      <p>Community notes only work when people have reason to trust them. They need reliable sources, agreement across different perspectives, fair ways to challenge mistakes, and strong safeguards against coordinated abuse—so people can trust the notes they see.</p>
    </div>
    <div class="cb-eclipse-demo">
      <fieldset class="cb-view-picker">
        <legend class="sr-only">Preview community notes</legend>
        <label><input class="sr-only" type="radio" name="cb-video-view" value="feed" checked><span>In your feed</span></label>
        <label><input class="sr-only" type="radio" name="cb-video-view" value="watch"><span>While watching</span></label>
        <label><input class="sr-only" type="radio" name="cb-video-view" value="channel"><span>On their channel</span></label>
      </fieldset>
      <div class="cb-eclipse-scene">
        <div class="cb-eclipse-feed">${eclipseVideo(thumbnailLabels)}</div>
        <div class="cb-eclipse-watch">
          ${eclipseVideo(watchControls)}
          ${watchNote}
        </div>
        ${channelProfile}
      </div>
    </div>
  </div>
  <div class="cb-notes-pair cb-later-note">
    <div class="concepts-copy">
      <h3>When a note comes later</h3>
      <p>A claim can spread before a note appears.${researchCitation(2)} <a class="cb-inline-link" href="https://communitynotes.x.com/guide/en/contributing/notifications" target="_blank" rel="noopener">X can notify people who liked, replied to or reposted a post</a>. On YouTube, a new note could also reach anyone who watched that video in the past two weeks, even if all they did was press play.</p>
      <p>Updates could arrive together once a day. If a note is withdrawn, people who received it could also be told.</p>
    </div>
    <button class="concepts-notification cb-notice" type="button" data-correction-open aria-haspopup="dialog"><strong><span class="cb-notice-icon" aria-hidden="true">${aiConceptIcons.notes}</span><span>Community note on a watched video</span></strong><img class="cb-notice-thumbnail" src="assets/cb-eclipse.svg" alt="" width="536" height="300"><span class="cb-notice-video">Total Solar Eclipse Caught on Camera Today!</span></button>
  </div>
</div>
<dialog class="cb-correction-dialog" aria-labelledby="cb-dialog-title"><div class="cb-dialog-head"><h2 id="cb-dialog-title">A correction to a video you watched</h2><button type="button" class="cb-dialog-close" aria-label="Close correction" data-correction-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="cb-dialog-video"><img src="assets/cb-eclipse.svg" alt="Illustration of an eclipse over mountains" width="536" height="300"><div><strong>Total Solar Eclipse Caught on Camera Today!</strong><p>You watched 8 of 10 minutes · 1 week ago</p></div></div><div class="cb-dialog-content"><h3>Community note</h3><p>${correctionNote}</p>${noteRating("cb-note-dialog")}</div></dialog>
${channelRecordDialogs}`;

const designingForKids = `<div class="concepts-expanded-grid">
  <div class="concepts-copy">
    <h2>How could YouTube work better for kids?</h2>
    <p>A kids’ version is outside Villow’s scope. Building one would mean taking on extra legal and privacy responsibilities, as well as reviewing videos and responding to safety concerns over time.</p>
    <p>We think YouTube’s experience for kids still falls short, even with the controls it gives parents. That’s why ClockwiseTV caught our attention.</p>
  </div>
  <div class="cb-clockwise-card">
    <h3>ClockwiseTV</h3>
    <p>The ClockwiseTV team is trying a different approach for kids aged 8–12. They describe a human-reviewed video library and sessions that kids and parents set together, with a clear stopping point built into the app.</p>
    <p>We haven’t tried it ourselves. Some of ClockwiseTV’s ideas could pair well with Villow’s, and we’re curious what combination would serve kids and families best.</p>
    <a class="sp-link" href="https://www.clockwisetv.com/" target="_blank" rel="noopener">Explore ClockwiseTV&nbsp;<span aria-hidden="true">↗</span></a>
  </div>
</div>`;

const apiIdeas = [
  {
    id:'after-watching', tabLabel:'After watching', title:'Was it worth watching?',
    paragraphs:[
      'Villow gives viewers the option to privately rate a video “Worth watching” or “Not worth watching.” YouTube’s rules keep that prompt outside the embedded player, where it’s easier to miss.',
      'YouTube could put that question right in the player when a video ends, in the space it uses to suggest what to watch next. That would give viewers a moment to reflect and a natural place to stop.',
    ],
  },
  {
    id:'greyscale', tabLabel:'Greyscale', title:'How greyscale changes the page',
    paragraphs:['YouTube could offer an optional greyscale mode to make the page feel less busy. It could test where people find it helpful, from the feed and its thumbnails to the video itself.'],
  },
  {
    id:'time-nudges', tabLabel:'Time nudges', title:'A gentle nudge when time is nearly up',
    paragraphs:['The page could gradually lose colour as you approach the daily limit you set. If you snooze your bedtime reminder, the page could stay in greyscale until it’s time to remind you again. Both would be optional ways to notice the time without another pop-up.'],
  },
  {
    id:'thumbnails', tabLabel:'Thumbnails', title:'More ways to see thumbnails',
    paragraphs:['YouTube could let people hide thumbnails or make them less prominent with softer colours or lower contrast. It could test whether those options make it easier to decide what to watch.'],
  },
  {
    id:'audio-only', tabLabel:'Audio-only mode', title:'Listen in the background',
    paragraphs:[
      'YouTube could offer a listening mode for music while you work, a talk while you cook, or a sleep track at bedtime. It would play just the audio and show simple playback controls. Comments and recommendations would stay out of sight until you return to watching.',
      'You could choose to leave background listening out of your usage charts, so they show how much time you spent actively watching videos or browsing YouTube.',
      'For apps like Villow, <a class="cb-inline-link" href="https://developers.google.com/youtube/terms/developer-policies" target="_blank" rel="noopener">YouTube’s developer policies</a> prohibit separating audio from an embedded video or using a hidden player for background playback.',
    ],
  },
];

const youtubeApiLimits = `<div class="cb-api-intro">
  <h2>What only YouTube can build cleanly.</h2>
  <p>Villow’s web app uses YouTube’s embedded player and API. Some features work less intuitively than we’d like because we have to design around limits on the player, videos and thumbnails set by <a class="cb-inline-link" href="https://developers.google.com/youtube/terms/developer-policies" target="_blank" rel="noopener">YouTube’s developer policies</a>.</p>
  <p>YouTube runs the player and the platform behind it. That gives it room to build these ideas directly into the viewing experience and bring them to far more people.</p>
</div>
${ideaReader('api', 'Ideas to explore on YouTube', apiIdeas, idea => `<div class="cb-ai-discussion">${idea.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('\n        ')}</div>`)}`;

const exampleCouncilEmail = 'alexchen@example.org';
const localCouncillor = `<span class="cb-citation"><button class="cb-councillor-ref" type="button" data-citation-trigger>local councillor</button><span class="cb-citation-popover cb-councillor-popover" id="cb-councillor-source" popover="manual" role="dialog" aria-labelledby="cb-councillor-source-title" hidden>
  <span class="cb-citation-title" id="cb-councillor-source-title">How the contact is chosen</span>
  <span class="cb-citation-finding">Villow could match the area you choose to a council ward, then look up the councillor’s name and office email in the council’s public directory.</span>
  <span class="cb-citation-scope">The councillor, email address and source are fictional.</span>
  <span class="cb-citation-source">Example source: Riverside Ward directory</span>
  <button class="cb-citation-close" type="button" aria-label="Close councillor source"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
</span></span>`;
// Villow's web app renders this check-circle drawing for ActionIcon slot="todo".
const todoIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m7.5 12 3 3 6-6"/></svg>';

const creatorActions = `<div class="concepts-expanded-grid cb-action-grid">
  <div class="concepts-copy">
    <h2>Turn watching into doing.</h2>
    <p>A video can make you care about an issue. Get involved would help you take part or let the people who make decisions know what you’d like to see change.</p>
    <p id="get-involved-area" class="cb-topic-anchor">Working out who to contact and what to do next takes time. Villow could do that research up front and put a practical next step beside the video. When location matters, it could tailor the guidance to the area you choose.</p>
  </div>
  <figure class="concepts-action-scene cb-action-example">
    <fieldset class="cb-view-picker">
      <legend class="sr-only">Get involved examples</legend>
      <label><input class="sr-only" type="radio" name="cb-action-example" value="contact" checked><span>Email a councillor</span></label>
      <label><input class="sr-only" type="radio" name="cb-action-example" value="event"><span>Save for later</span></label>
      <label><input class="sr-only" type="radio" name="cb-action-example" value="outside"><span>Outside your area</span></label>
    </fieldset>
    <div class="concepts-action-layout">
      <div class="cb-action-views">
        <div class="concepts-video cb-action-state cb-action-pickleball">
          <img src="assets/creator-action-pickleball.svg" alt="" width="536" height="300" loading="lazy">
          <span>Why pickleball belongs in more public parks</span>
        </div>
        <div class="concepts-video cb-action-state cb-action-event">
          <img src="assets/creator-action-repair-cafe.svg" alt="" width="536" height="300" loading="lazy">
          <span>Inside a repair café: fixing what we’d throw away</span>
        </div>
        <div class="concepts-video cb-action-state cb-action-outside">
          <img src="assets/creator-action-street-trees.svg" alt="" width="536" height="300" loading="lazy">
          <span>What a street tree does for your neighbourhood</span>
        </div>
      </div>
      <div class="concepts-action-panel">
        <div class="cb-note-heading">
          <span class="cb-action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M17 7H10M17 7V14"/></svg></span>
          <h3>Get involved</h3>
        </div>
        <div class="cb-action-views">
          <div class="cb-action-state cb-action-contact">
            <strong>Ask for more public pickleball courts</strong>
            <p>Email Alex Chen, your ${localCouncillor} in Brisbane, about adding courts people can use for free.</p>
            <p><a class="cb-example-email" href="mailto:${exampleCouncilEmail}">${exampleCouncilEmail}</a></p>
            <a class="cb-email-action" href="mailto:${exampleCouncilEmail}">Open in email app</a>
          </div>
          <div class="cb-action-state cb-action-event">
            <strong>Volunteer at a repair café</strong>
            <p>Example event in Footscray, Melbourne · Saturday, 10&nbsp;am–noon</p>
            <p>Help check in visitors and match them with a volunteer repairer.</p>
            <button type="button" class="cb-add-action" aria-pressed="false" data-add-action>${todoIcon}<span data-add-action-label>Add to your to-do list</span></button>
          </div>
          <div class="cb-action-state cb-action-outside">
            <strong>Apply for a free tree in Sydney</strong>
            <p>This example giveaway is only for Sydney households. The area you chose is outside the city.</p>
          </div>
        </div>
      </div>
    </div>
  </figure>
</div>`;

// The app's existing #public-sharing links now land at Recommendations from people.
const recommendations = `<div class="concepts-expanded-grid">
  <div class="concepts-copy cb-topic-anchor" id="public-sharing">
    <h2>Let people recommend what’s worth watching.</h2>
    <p>YouTube uses watch time alongside other signals to help recommend videos. What if people could also recommend the videos that really stayed with them?</p>
    <p>Giving people a few boosts each week, say three, could give meaningful videos a better chance of finding an audience. Viewers could opt into topics like climate change or beauty, decide which interests to prioritise, and see videos others boosted in those topics. We’d want to <a class="cb-inline-link" href="#algorithm">test whether the resulting feed is any better</a>.</p>
    <p><a class="cb-inline-link" href="https://support.google.com/youtube/answer/15334500?hl=en" target="_blank" rel="noopener">YouTube Hype</a> lets viewers boost recent videos from smaller creators. This proposal would extend that idea to all channels and videos, using viewers’ recommendations to help shape discovery across the platform.</p>
  </div>
  <figure class="cb-discovery-card" aria-label="Example of a video recommended by viewers">
    <div class="cb-discovery-thumbnail"><img src="assets/c-thumb-mountain.webp" width="536" height="300" alt="An illustrated mountain valley"></div>
    <figcaption><h3>How we brought a river back to life</h3><p>The Valley Project</p><span class="cb-discovery-recommended"><span aria-hidden="true">★</span> Recommended by viewers</span></figcaption>
  </figure>
</div>`;

const firstChapters = {
 algorithm: algorithmChapter,
 incentives: incentivesChapter,
 'broader-web': `<div class="concepts-expanded-grid">
  <div class="concepts-prose">
    <h2>Beyond YouTube.</h2>
    <p>These examples focus on YouTube, though many of the ideas translate beyond it—some directly, some with adjustments, and a few only where YouTube works the way it does.</p>
    <p>Over at Fix the Web, we’re building a companion guide to the principles behind these designs and broader ideas for social media.</p>
  </div>
  <div class="cb-fix-the-web-stage" data-button-spidey>
    <a class="cb-fix-the-web-link" href="${escapeLink(new URL('/villow',siteLinks.fixTheWeb))}" aria-label="Explore the wider ideas at Fix the Web" data-spider-ignore>
      <span class="cb-fix-the-web-face">
        <img src="assets/fixtheweb-logo.svg" alt="" width="174" height="38">
        <span>Explore the wider ideas</span>
        <span class="cb-fix-the-web-eyelet" data-spider-anchor aria-hidden="true"></span>
        <span class="cb-fix-the-web-spider-fallback" aria-hidden="true"><img src="spidey/base-spider.svg" alt="" width="62" height="42"></span>
      </span>
    </a>
    <canvas aria-hidden="true"></canvas>
    <div class="cb-fix-the-web-thread-hits" data-spider-thread-hits aria-hidden="true"></div>
    <div class="cb-fix-the-web-bob" data-spider-bob aria-hidden="true"></div>
  </div>
</div>`,
 'designing-for-kids': designingForKids,
 'youtube-api-limits': youtubeApiLimits,
 corrections,
 'creator-actions': creatorActions,
 recommendations,
 trust: `<div class="concepts-expanded-grid concepts-trust-grid"><div class="concepts-copy"><h2>Fight bots and fake comments.</h2><p>Comments should be a place for people to talk to people. Fake accounts and coordinated bots can make it hard to know who to trust, hollowing out that human connection.</p><p><a class="cb-inline-link" href="https://support.google.com/youtube/answer/3399767?hl=en" target="_blank" rel="noopener">YouTube prohibits fake engagement</a>, yet automated spam and coordinated accounts remain widespread. Filtering out bots without wrongly flagging real people is hard, so stronger enforcement also needs a fair way to challenge mistakes.</p></div><aside class="concepts-trust-position"><h3>What Villow can do.</h3><p>Villow gives you a quieter space to share and discuss videos with people you know.</p><p>That helps in your own circle, though it can’t fix public comment sections. Solving that will take sustained work from platforms—so people can trust there’s a real person on the other side.</p></aside></div>`
};

export function conceptSections() {
 const bodies = new Map(Array.from(conceptsPageBody().matchAll(/<details class="concepts-topic" id="([^"]+)">\s*<summary>[\s\S]*?<\/summary>\s*<div class="concepts-topic-content">([\s\S]*?)<\/div>\s*<\/details>/g),match=>[match[1],match[2]]));
 return chapters.map(({id,color},i)=>{
  const body=id==='ai'?aiChapter():firstChapters[id]??bodies.get(id);
  if (!body) throw new Error(`Missing content for concepts chapter: ${id}`);
  const labelledBody=body.replace('<h2>',`<h2 id="cb-title-${id}">`);
  return {id, html:`<section class="cb-section cb-${id}" id="${id}" aria-labelledby="cb-title-${id}" style="--cb-band:${color}"><div class="sp-width cb-chapter"><div class="concepts-topic-content">${labelledBody}</div></div>${wave(chapters[i+1]?.color||footerColor,i+1)}</section>`};
 });
}

export function conceptsPageBodyB() {
 return `<header class="cb-hero"><div class="sp-width cb-hero-inner"><h1>Ideas beyond Villow.</h1><p class="cb-hero-lead">Designs for a more thoughtful YouTube. Most would need YouTube itself to build and test them.</p></div>${wave(chapters[0].color,0)}</header>${conceptSections().map(chapter=>chapter.html).join('')}`;
}
