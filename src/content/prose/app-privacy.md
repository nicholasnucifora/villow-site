**Draft for review, 30 December 2026.** This revision has no effective date yet.

## Who this policy covers

This policy describes the standard Villow web app, developed by Nicholas Francis Nucifora, an individual/sole trader (ABN 68 737 669 690), based in Queensland, Australia, as a Fix the Web project. The [browser extension](link:extensionPrivacy) and [website](link:sitePrivacy) have separate policies.

**Your installation's operator is responsible for its service and stored data.** It may be you, someone who invited you, or the project operator if they expressly offer you an installation. The project does not automatically operate or receive the records from independently hosted installations. Before joining, check the operator identity, contact details and installation-specific privacy information shown there.

## What your privacy password protects

**Your browser unlocks your personal feed.** The host stores encrypted copies of your private records. Reading the database alone won’t unlock those copies. The host can still see your account, subscriptions, recent activity and information used to run Villow, even when sharing with other members is off.

### What is encrypted

- **Your feed and library.** Personal recommendations, which videos are in your feed, Watch Later, personal playlists, pins, clips and private copies of provider data.
- **Your detailed activity.** Viewing and opening history, saved video and playlist positions, ratings, personal viewing patterns and the detailed activity timeline. Villow also saves encrypted sequences of Worth it and Not worth it choices by date so it can calculate your graph after individual visits expire. These lists preserve order and counts without video or channel identifiers, titles or watch times.
- **Personal preferences.** Appearance and display choices, autoplay and reflection preferences, and custom break and bedtime reminder text. Villow excludes these private preferences when you share settings.
- **Older daily channel totals.** A separate encrypted archive holds older channel identifiers, retained names and daily viewing time, including group viewing time. The browser archives dates before yesterday in UTC. Recent counters can span about three local calendar dates so limits still work across time zones.

**Protection can take time after an upgrade.** Your browser converts earlier records in batches. It checks the saved encrypted copy before removing the corresponding readable data. The personal feed must finish opening before normal use. Some conversions, including older daily channel totals, can continue later. Until verification finishes, earlier records can still be readable, particularly if no unlocked browser is online. See the privacy guide under **Settings → More → Villow** for the separate checks on your feed, earlier activity, preferences and channel totals. Old backups can contain readable copies.

### What the host can still see

A Villow normally runs in its operator’s Vercel, Supabase and Google Cloud accounts. The operator controls the database, server credentials, backups and code your browser loads. A host that changes that code could capture information when you unlock or use the app. Only join a Villow run by someone you trust.

- **Account and operating information.** Your identity, subscriptions, Google connection, access permissions, filters, schedules, limits, streaks, sharing choices and information needed to manage the feed.
- **Activity summaries and recent records.** Daily, hourly and source totals, Activity mix categories, recent channel counters and records used to count playback once. These can connect a channel with a start time, opening time and watched seconds. They can reveal viewing patterns or help identify a video even when its private history entry is encrypted. Playback accounting records are scheduled for cleanup after about 30 days.
- **Requests and responses.** The server can see searches, subscriptions and videos it requests from YouTube, as well as details of videos saved through the extension. It encrypts private feed deliveries for your account before storing them. Identifiers used to coordinate updates, dates, sizes, revisions, queue status and request timing can remain visible.
- **Information you share or send.** Recipients and the host can read messages, recommendations and shared copies of clips and playlists. Other services receive information when you use their features, as explained below.

### Signing in and unlocking

Google sign-in identifies your account. You also need a separate Villow privacy password for ordinary signed-in use. The browser creates a random key and protects a copy with that password. Villow stores the protected copy on the server. The standard app keeps your password and unprotected key in the browser. On a new device, sign in and use the same privacy password. Choose a unique password of at least 15 characters. A weak or reused password can put your records at risk if the protected copy is stolen.

You set the password once. Villow does not offer a password change, email reset or administrator recovery for these records. Save it somewhere safe. An existing passkey from an earlier version can still unlock the original key. A passkey-only account must add a privacy password. If you lose access, read **Start fresh** below before deleting anything.

## How Villow is run

Each operator must provide accurate contact details, applicable policies, provider/region information and a workable way to handle privacy requests. Their installation may use a different version or configuration. Ask the operator about differences before using it.

In versions with release notices, your app server requests a public list of releases from villow.app and compares it with its installed version. The website receives the server’s network request. The check sends no account identifiers, hosting credentials or viewing records. Opening the release notes yourself visits the website in your browser.

The app's local policy flow separates terms agreement, privacy agreement and confirmation that the connected user is 16 or older. It records no date of birth. Published-mode acceptance records identify the account, installation/operator, document URLs, revision and acceptance time. A signed browser receipt lasts up to 30 days; server acceptance records remain with the account until its deletion and do not expire just because that cookie expires. Changed policy/operator details require another check. **Local review uses test-only state, not legal acceptance or production acceptance records.**

## YouTube API Services and Google permissions

Villow uses YouTube API Services for subscriptions, uploads, playlists, search, channel details and country charts, and uses YouTube's official embedded player.

Google sign-in requests:

- **Account email and profile**, to identify your account and show profile details.
- **`youtube.force-ssl`**, a broad YouTube permission with write access. [Google's scope description](https://developers.google.com/identity/protocols/oauth2/scopes#youtube) includes editing or deleting videos, ratings, comments and captions. This permission is broader than the operations Villow currently uses.

Villow does not receive your Google password. Subscribing or unsubscribing in Villow changes your YouTube subscriptions. Supported managed-playlist actions can change YouTube playlists. Villow's “worth your time” ratings stay in Villow; they are not YouTube likes. Saving a video from the extension into Villow is separate from changing a YouTube playlist. Broad policy agreement does not authorise a remote write action you have not chosen.

**Google credentials use a separate kind of encryption.** The server encrypts new Google access and refresh tokens with a server-controlled key so it can fetch updates when your browser is closed. The operator can use those credentials. Older readable credentials may remain until the server converts or replaces them. Your Villow privacy password does not protect these grants.

You can [revoke Google access in your Google Account](link:googleSecuritySettings). This stops further authorised access. Removal of stored information is a separate responsibility; see the controls and current limitations below.

By using the Villow web app, you agree to be bound by the [YouTube Terms of Service](link:youtubeTerms). Google's handling is described in the [Google Privacy Policy](link:googlePrivacyPolicy).

## Information and its purpose

### Account, settings and permissions

Google identity, email and profile details; chosen name, time zone and country; limits, schedules, bedtime, breaks, filters, sharing choices and integration settings support account access, your feed and preferences. Session credentials and companion tokens authenticate browsers and extensions. Policy records support versioned access and agreement checks. An ownership-transfer request identifies the existing owner and proposed recipient and expires after seven days.

### YouTube content

Subscriptions, followed channels' uploads, playlists, and video/channel details such as IDs, titles, thumbnails, dates and duration build the feed and library. Search and chosen country/topic charts use Google's services. These records include information imported automatically as well as videos you choose to save. They must not all be described as user-created bookmarks.

### Viewing and reflection

Villow records watch time by day, hour, channel and source; browsing time by page type; app opens; skips, finishes and optional worthwhile ratings; saved progress; breaks and allowance choices; and a 30-day Viewing Review. These show where time went, support chosen limits and inform transparent, rules-based suggestions. Ratings are optional. With extension sync on, Villow can distinguish daily YouTube video time from browsing time where supported. These daily website totals do not provide the hourly breakdown available for app playback.

Tracking is turned off for videos designated made for kids. Saving and recommending them can still work. Villow does not measure native YouTube apps, unrelated apps or your device's overall screen time.

### Optional tasks

Google Tasks and Todoist are separately authorised integrations. Google Tasks uses task-management access; Todoist uses `data:read_write`. Villow stores connection credentials and imported task details to display and synchronise supported changes.

These permissions include writing and deletion. A supported move between lists or providers may create a task at the destination and delete the original remote task. Disconnecting an integration removes its imported local rows and credentials; that disconnect action does not delete the provider's original tasks. Manage provider authorisations separately when needed, including Todoist's integration settings.

### Friends, recommendations and Watch together

Villow stores membership and profile information, recommendations, response/viewing/verdict indicators, shared items and the information you choose to share about activity, subscriptions or settings. Sharing controls are separate from the operator's database access. Sending a recommendation or joining a room shares the information needed for that feature even if unrelated activity-sharing controls are off.

Watch together stores room membership and invitations, shared queues, playback state and chat. Rooms support up to 10 accounts and require acceptance to join. Other members can see the material shared with them and may copy it outside Villow. Activity sharing starts off. Turning it on can show earlier activity in shared graphs. Group usage excludes your personal Activity mix breakdown and connected YouTube website time. A member can still see your name.

When you share a chart, your browser prepares an image for you to preview. You choose whether to save it or send it elsewhere. The image can contain your measurements, dates and visible categories, even with member sharing off. Downloaded images and copies held by recipients are outside later Villow cleanup.

### Connected browser extension

A connect link gives the extension a pairing credential and, for a private feed, a separate key limited to the video queue. Keep the full link private. The extension does not need your privacy password or the key that opens the rest of your personal feed.

**Both connection options** allow video saving, subscription and saved-status checks and Watch now progress. The server can read the original video details when you save. It stores an encrypted delivery for your feed and an encrypted copy of queue details for linked browsers. For a private feed, the extension encrypts the Watch now playback position before sending it. The server can still see the time of the update, a code for the queued video, its status, save time, duration and connection information. The position lets you resume playback and is separate from optional daily time reports.

**Connect with sync** also sends activity totals, settings, Shorts choices and feedback, and browser information. The server can read these to combine daily limits and show YouTube time in Villow. **Connect without sync** keeps those reports off. A save can still count toward a queue limit. You can change sync in extension settings without reconnecting. Enabling it can include earlier activity from today. Turning it off stops future optional reports and leaves earlier server records in place.

The [extension policy](link:extensionPrivacy) explains the fields, local copies, background retries and how to disconnect. Older versions and the limited reviewer site have different capabilities.

### Diagnostics

The installation stores operational information such as account identifiers, routes, status, request timings/counts and selected error classifications to diagnose failures and monitor provider usage. These are not anonymous simply because raw message bodies are omitted. Hosting and database providers may keep their own request, security and error records. Review a diagnostic export before sharing it with someone else.

### Required check-ins and optional feedback

Villow requires the first-use check-in before completing setup and further check-ins at the configured milestones, currently two weeks and three months after onboarding. These scheduled check-ins are a condition of continuing ordinary app use when due. If several milestones have passed, the app asks for the most recent due check-in. Settings and privacy controls remain accessible. The separate Feedback page is available for feedback you choose to send. Optional messages attached to project support payments are a different flow, covered by the [website policy](link:sitePrivacy).

These forms are hosted by [Tally](https://tally.so/help/privacy-policy). Displaying an embedded form contacts Tally before you submit answers and supplies a random participant code in the form address. That code is stored in your account settings, so your installation's operator can associate it with your account; it is not anonymous. Survey-completion timestamps are also stored locally and synchronised with account settings. Answers you submit go to the project operator to understand experience with Villow and improve the design. The form does not automatically upload your installation's private viewing records. The required/optional status of individual questions is shown in the form.

Avoid adding sensitive information that is unnecessary for feedback. Deleting an app account does not issue a deletion request for a Tally response; [contact the project](link:contact) about feedback records.

## Recipients and overseas handling

Recipients include your installation operator and their hosting/database providers, Google/YouTube, other members through the features you use, optional task providers, and the project operator/Tally for required check-ins and optional feedback. Standard providers' own policies include [Vercel](https://vercel.com/legal/privacy-notice), [Supabase](https://supabase.com/privacy), [Google](link:googlePrivacyPolicy) and [Todoist](https://www.todoist.com/privacy).

Villow adds no ads and does not sell viewing data. YouTube's embedded player can serve YouTube ads and receives data when its player loads and plays. Thumbnails and other provider content can also make requests before you press Play. External services receive ordinary browser/network information, such as the IP address needed to respond.

Providers may process information outside the operator's country. Your installation's provider regions, backups, support access and subprocessors determine where processing occurs; a Queensland operator or a “private” installation does not guarantee Australian storage. The operator must supply the relevant installation-specific details. Data may also be disclosed where necessary to comply with applicable law or address security incidents and legal claims.

## Storage on your device

The app uses a signed session cookie that expires after at most 30 days unless renewed. Your browser sends it over HTTPS. Page scripts cannot read the cookie. A session reference helps Villow recognise stale tabs. The standard app keeps Google tokens on the server and removes old browser token copies during the upgrade. The session cookie authenticates the browser. It cannot unlock your private records by itself.

**Remember this browser** is on by default. It stores key material and a protected copy of the unlock key in the browser’s IndexedDB so a signed-in browser can reopen your data. Anyone with access to that unlocked session may be able to read it. Use this option only on a trusted device. With it off, expect to enter your privacy password again when you reopen Villow.

The browser keeps encrypted feed and channel archive copies for faster loading and can queue encrypted playback changes while offline. It also uses localStorage, sessionStorage and IndexedDB for profile details, settings, pending edits and caches. Some of these local copies can be readable, including preferences and activity summaries. The app uses readable data in memory while unlocked. Browser extensions and downloaded files have their own storage.

**Log out** ends the app session and clears remembered unlock for this browser. Cached settings, content and activity may remain. Logging out does not revoke Google access or delete server records. Account deletion and Google disconnection attempt a local reset and report incomplete clearing. Use the browser’s site-data controls for remaining device data.

Cached API-bearing browser snapshots have a 30-day lifetime checked when accessed. Ordinary local edits do not restart that clock. A closed or suspended browser cannot run cleanup, and a local cache timestamp is not proof that its server source was freshly retrieved from YouTube.

## Retention in the current local implementation

The following are configured cleanup behaviors, not proof that a particular deployment has run them successfully. The operator must apply the migrations, run maintenance, resolve backlogs and account for provider backups.

- Viewing Review and several detailed viewing, break-response and operational-log source records use approximately 30-day cleanup windows. Measurements preserved in the separate archive below can remain longer.
- Detailed visits and the separate encrypted rating sequences have different lifetimes. The sequences and older daily channel archive can outlast the 30-day review window. Saved positions can also remain available after detailed visits expire. Encryption does not by itself set a deletion date.
- Country recommendation history uses a 14-day window. Recommendation deliveries and notes use a 365-day cleanup window in their original tables; authored notes preserved in the separate archive below can remain longer.
- Watch together rooms normally expire after six hours. Daily cleanup removes rooms more than 24 hours past expiry, subject to batch limits; this is not deletion exactly six hours after creation. Chat keeps the latest 100 messages per room, up to 1,000 characters each.
- Account preferences, authored tasks and some aggregate usage/history do not share one automatic expiry. They remain until their applicable removal/reset/deletion action or an operator retention process removes them. Saved content can lose its YouTube reference through the cleanup described below.
- Server maintenance starts refreshing YouTube details at about 25 days. The revised cleanup removes covered video references whose recorded source date is missing or at least 29 days old, together with covered expired playlist and recommendation copies. This can remove a saved item's link to its former YouTube video. Authored notes, clip titles/ranges and app measurements are preserved separately in an exportable archive, without copying the removed provider identifiers or metadata into it. That archive has no automatic expiry. Clearing tracked activity also removes archived activity and responses while preserving authored text and preferences; account deletion removes the remaining account-owned archive.
- **Coverage of older and shared API-data copies, and the source dates carried through every copy, remains incomplete.** The implemented cleanup is not a claim that all API data meets YouTube's retention rules. Public activation remains blocked on that review.
- Revocation retry records contain encrypted credentials for that purpose only and have a seven-day expiry; expired records are removed by maintenance. Short deletion-result receipts also expire after seven days. They do not restore the deleted account.
- Provider logs, backups, manual exports and survey responses have separate handling. The repository alone does not establish their retention or completed erasure. Operators must identify these copies and handle requests across them.

## Leaving, revoking and deleting

**Clear my activity** removes tracked history, ratings, usage, older channel history, personal streak history and tracked extension activity. Deleted usage leaves shared graphs. Past group streak breaks remain attributed to you. Your account, settings, subscriptions, saved library, messages and tasks stay. App sessions end and extensions must reconnect. New activity can then be recorded again.

**Start fresh** is a separate, irreversible choice on the unlock screen. Check your password manager and any device that can still open your account first. A wrong password never starts deletion. When you confirm a full reset, Villow removes the old key, encrypted feed and library, progress, ratings, detailed activity, older channel history, protected preferences and custom reminders. It also removes pending originals covered by an interrupted conversion. An older timeline-only account has a narrower reset, shown before confirmation.

A full reset keeps account membership, usage totals, limits and recent allowance counters, streak history, sharing permissions and shared copies such as messages and recommendations. Extension connections can remain, but an old private queue key cannot open a new feed. Create a new connect link if prompted. All app sessions end. Sign in again and set a new privacy password to continue.

**Delete my account** is provided in the revised local app's account settings, paused-access and policy-review flows. You do not need to accept new terms to request deletion. After verifying the account and confirming, it deletes the member's profile, settings, activity, saved library, local task records and account-owned shared content through the database deletion lifecycle, and invalidates its app sessions and extension connections. A retry receipt helps determine the result if a response is lost. The installation owner cannot be deleted while still responsible for that installation; ownership transfer or a controlled shutdown is required first.

Deletion attempts Google grant revocation immediately. If that cannot be confirmed, the result distinguishes pending or manual provider action. Encrypted revocation retries are bounded as described above; legacy credentials and Todoist authorisation may require manual removal at the provider. It does not delete your Google/YouTube account, videos, YouTube playlists or tasks stored by Google or Todoist.

**Disconnect Google** is separate from deleting the Villow account. The current local action removes credentials and the imported data covered by its confirmation, revokes companion connections and removes the protected feed associated with that Google connection. It retains the Villow account, privacy password protection, owner role, personal preferences, manual/Todoist tasks and covered authored records and measurements. Covered saved video and clip references are removed; retained authored content can therefore lose its link to a YouTube item. A protected identity fingerprint can be retained to recognise a later authorised reconnection to the same account; it remains personal data. **The audit has not yet established removal of every API-origin reference or shared copy. Public activation is blocked until that gap is resolved.**

You can opt in to downloading a JSON copy of retained notes, clip details and usage records when disconnecting. This export cannot restore your encrypted feed or privacy password. Copies you download remain outside later app cleanup. If the disconnection response is lost, the app reports uncertainty and cannot recover that result using the invalidated session. Contact your operator for help; do not treat a missing response as proof that disconnection failed or that all data was removed.

External revocation in Google is detected by scheduled validity checks. Inactive or owner-paused accounts must be included. Invalid or unverified grants trigger cleanup; a provider outage must not silently extend authorisation indefinitely. The current local implementation checks at about 25 days and targets cleanup at 29 days, with bounded batches and backlog reporting. This is not a guarantee of operation on an independently administered host.

The operator must meet applicable YouTube deletion requirements, including the shorter deadline for user-requested deletion or in-app revocation; those obligations do not become optional because a job failed. If a control is unavailable, or you need access, correction, deletion or help with a privacy complaint, contact your operator promptly. They may need proportionate identity verification and should explain the action taken and any lawful reason for retaining information.

Disconnecting an extension, clearing tracked activity, logging out, removing Google authorisation and deleting an account have different effects. None cancels separate financial support for the project. Other people's external copies and provider records need separate handling. See the [owner guidance](/running-villow#leaving).

## Google data, age and changes

Villow's use of Google API data is subject to the [Google API Services User Data Policy](link:googleApiUserDataPolicy), including its Limited Use requirements.

{tbd:appPolicyMinimumAge}

Material changes must be explained, with renewed agreement or specific permission where required. The required check-ins are described above; their timing must be shown in the app. General terms/privacy agreement does not itself submit survey answers or opt you into ad hoc feedback, task integrations, social sharing or extension activity synchronisation.

For a particular installation's records, contact its identified operator. For questions or complaints about the standard app or project-held feedback, email [support@villow.app](link:contact). Applicable privacy rights and regulator complaint routes depend on the relevant laws; this policy does not limit them. Australian users can seek guidance from the [Office of the Australian Information Commissioner](https://www.oaic.gov.au/privacy/privacy-complaints).

*Villow is not affiliated with, endorsed by, or sponsored by YouTube or Google. YouTube is a trademark of Google LLC.*
