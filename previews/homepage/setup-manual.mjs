// Pinned to the published web-app archive. Review its manifest, migrations and
// owner sign-in contract together when adapting the guide to another release.
import {distributionRepo} from '../../src/lib/releases.mjs';

const release = '0.1.2';
const releasePage = `https://github.com/${distributionRepo}/releases/tag/villow-app-v${release}`;
const checksum = '135d38f04b49dfde3d6aaaa41a4be026834438cb191478ee52695b9a5b20bb96';
const google = 'https://console.cloud.google.com';
const open = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const snippet = (label, value) => `<div class="manual-snippet"><div><span>${label}</span><button type="button" data-copy hidden aria-label="Copy ${label}">Copy</button></div><pre><code>${escape(value)}</code></pre></div>`;
const help = (title, content) => `<details class="manual-help"><summary>${title}</summary><div>${content}</div></details>`;
const fields = entries => `<dl class="manual-fields">${entries.map(([name, description]) => `<div><dt><code>${name}</code></dt><dd>${description}</dd></div>`).join('')}</dl>`;
const back = '<a class="manual-back" data-setup-return href="setup-instructions-b.html?path=both#create"><span aria-hidden="true">←</span> Back to setup options</a>';

const steps = [
 {
  id:'app-files', label:'Get the app files', title:'Get your copy of Villow.',
  lead:`This walkthrough uses web app ${release}, an alpha release. Start with an empty database and a Google test account while you try it out.`,
  body:`<ol>
    <li>On your computer, install ${open('https://nodejs.org/en/download', 'Node.js')} version <strong>22.x</strong> with npm. You’ll use the same terminal commands on macOS, Linux or Windows.</li>
    <li>Open the ${open(releasePage, `Villow ${release} app release`)}. Under <strong>Assets</strong>, download <code>villow-source.zip</code>. GitHub’s separate “Source code” downloads contain the desktop Setup project.</li>
    <li>Open a terminal in the folder containing the ZIP. Run this command and compare the result with the checksum below. Extract the ZIP once they match.
      ${snippet('Check the download', `node -e "console.log(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync('villow-source.zip')).digest('hex'))"`)}
      <p class="manual-digest">Expected SHA-256 <code>${checksum}</code></p></li>
    <li>Open the extracted folder containing <code>package.json</code>, <code>vercel.json</code> and <code>migrations</code>. Open your terminal in <em>this</em> folder for the rest of the guide.</li>
   </ol>`,
 },
 {
  id:'app-address', label:'Reserve an address', title:'Give your Villow an address.',
  lead:'Vercel hosts your app. Choose its permanent address now so Google knows where to send you after sign-in.',
  body:`<ol>
    <li>Sign in to ${open('https://vercel.com/dashboard', 'Vercel')} or create an account. Pick the account or team where you want to manage hosting and billing.</li>
    <li>From the extracted app folder, run these commands one at a time. If npm asks to install the Vercel CLI, confirm. Complete the sign-in prompt in your browser.
      ${snippet('Vercel commands', 'npx vercel login\nnpx vercel link')}</li>
    <li>When linking, choose your team, create a <strong>new project</strong>, give it a unique name and use the current folder (<code>./</code>) as its root.</li>
    <li>In that project’s <strong>Settings → Domains</strong>, find its production domain. If the list is empty, add an available <code>.vercel.app</code> domain to Production. Save the full address starting with <code>https://</code>, without a trailing slash.</li>
   </ol>
   <p class="manual-check">Keep this address handy. You’ll use exactly the same one in Google Cloud and Vercel.</p>`,
 },
 {
  id:'database', label:'Prepare the database', title:'Make a home for your feed.',
  lead:'Supabase stores your Villow’s settings, subscriptions and viewing history. The app files include the instructions for building its tables.',
  body:`<ol>
    <li>Open ${open('https://supabase.com/dashboard', 'Supabase')} and choose <strong>New project</strong>. Select your organisation and a nearby region, choose a database password and save it privately. Use a fresh PostgreSQL 17 project with the Data API enabled.</li>
    <li>In that project, open <strong>SQL Editor → New query</strong>. Open <code>migrations/fresh-baseline.sql</code> from the ZIP in a text editor, paste the entire file into the query and run it once. This file is for a new, empty project only.</li>
    <li>In a <strong>new query</strong>, run the contents of <code>migrations/postcondition.sql</code>. Continue when the single result is <strong>true</strong>.</li>
    <li>Copy the project URL from <strong>Connect</strong>. In <strong>Settings → API Keys</strong>, find the legacy <code>anon</code> and <code>service_role</code> keys used by this release. Save the URL and both keys in your password manager, each with its label.</li>
   </ol>
   ${help('The database check didn’t return true', '<p>Check the project name, confirm the first query succeeded, and check that both files came from the same ZIP. Keep the SQL error for diagnosis. Pause here if the check still fails. Re-running the baseline against tables that already exist is not a repair.</p>')}`,
 },
 {
  id:'google-sign-in', label:'Set up Google sign-in', title:'Connect your Google account.',
  lead:'Google handles sign-in and lets Villow work with YouTube on your behalf. Keep the same Google Cloud project selected throughout this step.',
  body:`<ol>
    <li>${open(google + '/projectcreate', 'Create a Google Cloud project')} and select it. Open ${open(google + '/apis/library/youtube.googleapis.com', 'YouTube Data API v3')} and choose <strong>Enable</strong>.</li>
    <li>Open ${open(google + '/auth/branding', 'Google Auth Platform')}. Choose <strong>Get started</strong> if prompted. Give the app a recognisable name, enter your support and contact emails, and choose <strong>External</strong> for the audience.</li>
    <li>Under ${open(google + '/auth/audience', 'Audience')}, keep the app in <strong>Testing</strong>. Under <strong>Test users → Add users</strong>, add the exact Google email you’ll use as the Villow owner and save. In Testing, Google’s authorisation for these permissions expires after seven days. Sign in again when prompted.
      ${help('Where do I add my test user?', '<p>Scroll down past “OAuth user cap” to find “Add users”.</p><img class="manual-reference" src="assets/manual-google-test-users.png" width="843" height="930" loading="lazy" alt="Google Cloud Audience screen with the Add users button highlighted under Test users.">')}</li>
    <li>Under ${open(google + '/auth/scopes', 'Data Access')}, choose <strong>Add or remove scopes → Manually add scopes</strong>. Paste these three lines, add them to the table, update and save. They let Villow identify your account and read and manage YouTube data.
      ${snippet('Google permissions', ['youtube.force-ssl','userinfo.email','userinfo.profile'].map(scope => 'https://www.googleapis.com/auth/' + scope).join('\n'))}</li>
    <li>Under ${open(google + '/auth/clients', 'Clients')}, choose <strong>Create client → Web application</strong>. For <strong>Authorised JavaScript origins</strong>, enter the production address from step 2. For <strong>Authorised redirect URIs</strong>, enter that address followed by <code>/api/auth</code>.</li>
    <li>Choose <strong>Create</strong>. Save the client ID and client secret in your password manager while the creation dialog is open.</li>
   </ol>
   <p class="manual-check">For an app at <code>https://my-villow.vercel.app</code>, the redirect URI would be <code>https://my-villow.vercel.app/api/auth</code>. Substitute your own domain in both fields.</p>`,
 },
 {
  id:'app-settings', label:'Connect the services', title:'Put the settings in Vercel.',
  lead:'Open your Vercel project’s Settings → Environment Variables. Select Production and add each name below with its own value.',
  body:`<h3>From your accounts</h3>${fields([
   ['VITE_APP_URL','Your production HTTPS address from step 2, without a trailing slash.'],
   ['VITE_SUPABASE_URL','The Supabase project URL from step 3.'],
   ['VITE_SUPABASE_ANON_KEY','The Supabase anon key.'],
   ['VITE_YOUTUBE_CLIENT_ID','The Google web client ID from step 4.'],
   ['SUPABASE_SERVICE_KEY','The Supabase service_role key. Keep it server-side.'],
   ['YOUTUBE_CLIENT_SECRET','The Google web client secret. Keep it server-side.'],
   ['VILLOW_EXPECTED_OWNER_EMAIL','The Google test user email you added in step 4.'],
  ])}
   <h3>For this installation</h3>
   <p>In a private terminal, type <code>node</code> and press Enter. Paste the following into the Node prompt. It generates fresh values on your computer.</p>
   ${snippet('Generate installation settings', `const { randomBytes, randomUUID, createHash } = require('node:crypto')
const secret = () => randomBytes(32).toString('hex')
const token = secret()
console.log({
  ENCRYPTION_KEY: secret(),
  CRON_SECRET: secret(),
  VILLOW_INSTALLATION_ID: randomUUID(),
  VILLOW_BOOTSTRAP_TOKEN_HASH: createHash('sha256').update(token).digest('hex')
})
console.log('Private recovery token:', token)`)}
   <p>Save the output in your password manager. Add the four named settings to Vercel, copying each value without its surrounding quotes. Keep the separate recovery token in your password manager only. Type <code>.exit</code> to leave Node.</p>
   <p class="manual-check">Villow uses <code>ENCRYPTION_KEY</code> to read saved Google credentials, so keep these same values when redeploying. Never prefix server-side secrets with <code>VITE_</code>—Vite exposes <code>VITE_</code> variables to the browser.</p>`,
 },
 {
  id:'first-sign-in', label:'Deploy and sign in', title:'Open your own Villow.',
  lead:'Deploy the app with the settings you just saved, then sign in once to claim it as the owner.',
  body:`<ol>
    <li>In the Vercel project’s build settings, select <strong>Vite</strong> and <strong>Node.js 22.x</strong>. Set the install command to <code>npm ci</code>, the build command to <code>npm run build</code> and the output directory to <code>dist</code>.</li>
    <li>From the linked folder containing <code>vercel.json</code>, run the production deployment.
      ${snippet('Deploy the app', 'npx vercel deploy --prod')}</li>
    <li>In Vercel’s <strong>Deployments</strong>, wait for <strong>Ready</strong> and check that your saved production domain is assigned to this deployment. Open that address and choose <strong>Continue with Google</strong>.</li>
    <li>Choose the owner email from step 4 and grant the requested permissions. When Villow opens <strong>Set up your quieter space</strong>, complete your profile, choose a daily limit and review your sharing settings. Select <strong>Launch Villow</strong> and open your feed. A test account with no recent subscription videos can have an empty feed.</li>
   </ol>
   ${help('Check that owner setup finished', `<p>Run this read-only query in the same Supabase SQL Editor. One row showing <strong>true</strong> means Villow recorded the owner, verified YouTube access and closed first-time setup.</p>${snippet('Check owner setup', 'select owner_id is not null\n  and youtube_verified_at is not null\n  and bootstrap_closed_at is not null as owner_ready\nfrom public.villow_installation\nwhere singleton;')}`)}
   ${help('Google won’t send me back to Villow', '<p>For a redirect mismatch, check the production address in Vercel, the JavaScript origin in Google and the redirect URI ending in <code>/api/auth</code>. For an access refusal, check the test user email, the owner email and all three permissions. After changing a Vercel environment value, deploy again so the change takes effect.</p>')}
   <p class="manual-check">Bookmark your production address. Once it’s running, you can close your terminal and open Villow from another device.</p>`,
 },
];

export function manualSetupBody() {
 const links = steps.map(({id,label}, index) => `<li><a href="#${id}"><span aria-hidden="true">${index + 1}</span>${label}</a></li>`).join('');
 const panels = steps.map(({id,title,lead,body}, index) => `<section class="manual-step" id="${id}" aria-labelledby="${id}-title">
  <p class="manual-counter">Step ${index + 1} of ${steps.length}</p>
  <h2 id="${id}-title" tabindex="-1">${title}</h2><p class="manual-lead">${lead}</p>
  <div class="manual-body">${body}</div>
  <div class="manual-actions">${index ? `<a class="manual-prev" href="#${steps[index - 1].id}">← Previous step</a>` : ''}
   ${steps[index + 1] ? `<a class="sp-button" href="#${steps[index + 1].id}">${steps[index + 1].label} <span aria-hidden="true">→</span></a>` : back}</div></section>`).join('');
 return `<div class="manual-page sp-width"><header class="manual-intro">${back}<h1>Set up Villow manually.</h1>
  <p>Host Villow yourself in your own accounts: Vercel to run the app, Supabase for its database, and Google Cloud to connect YouTube.</p></header>
  <div class="manual-layout"><nav class="manual-index" aria-label="Setup steps"><details open><summary>In this guide</summary><ol>${links}</ol></details></nav>
  <div class="manual-panels">${panels}</div></div><p class="sr-only" role="status" data-copy-status></p></div>`;
}
