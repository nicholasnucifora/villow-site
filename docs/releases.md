# Recording a Villow release

The local website builds `/releases` and `/releases/v1.json` from the records in `src/content/releases/`. The release notes link lives in the Villow footer and site menu. The Windows link in the setup instructions opens `/releases#setup`.

## Decide what needs to ship

- **Web app change.** Prepare a versioned, signed app release in the web repository. An app release can use the existing Windows Setup if its manager version and update protocol are compatible. A Git push or a Vercel deployment alone does not create a Setup update.
- **Windows Setup change.** Build and qualify a new installer in Villow-Setup when the Windows program itself changes. Give the binary its own version. Preserve the application identifier and installation profile so that reopening it under the original Windows account can find the existing checkpoint and Windows credentials.
- **Browser extension change.** Use the extension’s browser-store release process. Installing the Windows manager does not update a browser extension.

The Windows PC runs the manager. The instance it creates runs on the owner’s Vercel and Supabase accounts. The manager can update an installation for which it has its original checkpoint and credentials. Manually hosted instances follow their own deployment procedure. Official app archives carry the release identity used for notices. An ordinary source checkout reports an unversioned build.

## Prepare the upgrade

For a web app release, specify the exact installed source manifests the destination supports. Verify those transitions against populated disposable databases, including backup, interrupted update, resume and authenticated app health. Skipping a version requires an explicitly supported path. Document any necessary intermediate step in the release notes. A security designation does not grant permission to run a migration or make an incompatible installation eligible.

Use the web repository’s `DEVELOPMENT_AND_RELEASES.md` and `RELEASE_OPERATIONS.md`, and the Setup repository’s `docs/app-updater.md` and `docs/release-checklist.md`. They cover candidate qualification, the existing signing identity, the renewable signed channel and Windows installer signing. Verify the frozen candidate on a disposable Windows account and disposable provider projects before offering it to owners.

## Record the published files

Publish approved artifacts to version-specific GitHub release tags in `nicholasnucifora/Villow-Setup`. Use `villow-app-vX.Y.Z` for an app release and `vX.Y.Z` for the Windows installer. Once a version has been announced, publish changed bytes under a new version. The website keeps one current Windows download and shows older release notes.

After confirming an authorized release, record it locally in the website checkout. Replace the uppercase placeholders in these commands. `--notes` accepts plain text. State what changed and any action an owner needs to take.

```powershell
npm run release:record -- --product app --version X.Y.Z --priority security --notes "WHAT WAS FIXED AND HOW TO UPDATE"
npm run release:record -- --product setup --version X.Y.Z --priority routine --installer "PATH-TO-VERIFIED-INSTALLER.exe" --notes "WHAT CHANGED IN SETUP"
npm run release:test
npm run build:local
```

Choose **security** when older installations of that product need the fix. Choose **routine** for ordinary improvements. The choice is required for every entry. If an app on 1.0.0 missed a security fix in 1.1.0, it still needs that fix after a routine 1.2.0 release. Someone already on 1.1.0 sees 1.2.0 as routine. App and Setup priorities are independent.

The recorder reads public GitHub release metadata without credentials. It checks the tag, publication date and expected assets. It looks for a sibling `Villow-Setup` checkout, or accepts `--setup-root PATH`. The website build itself is standalone.

- **Windows.** Record the installer on the Windows review machine with the signing workflow’s expected `VILLOW_CERT_SHA1` and `VILLOW_CERT_SUBJECT` (public certificate metadata). The recorder checks the uploaded x64 asset’s size and SHA-256 against the reviewed file. It asks Windows to verify the Authenticode status, publisher certificate, subject and timestamp using the same checks as Setup’s release workflow. Only a signed, non-prerelease installer enters the public download slot.
- **Web app.** The recorder uses Setup’s public keys and channel verifier to match the published manifest digest to a current, signed and unrevoked release. The historical September app alphas are listed as routine based on their published notes.

Review the new JSON file, local release page and both products’ notices. An identical rerun is safe. A changed record for an existing version is rejected. Preserve earlier security entries when adding later releases. The command only records the release locally. Website publication is a separate owner-approved step subject to the existing release guard.

## Advisory contract

Clients read the fixed HTTPS URL `https://villow.app/releases/v1.json`. Version 1 serves up to 1 MiB of UTF-8 JSON with `schemaVersion: 1` and a `releases` array. Each entry has a product (`app` or `setup`), a three-component numeric version (no leading zeros, each component at most 2147483647), priority (`routine` or `security`), an ISO calendar date, and nonblank plain-text notes. Each product/version pair occurs once. Clients compare versions numerically and independently of entry order. With no releases for a product, there is no published comparison. A network or validation error cannot establish that an installation is current.

The advisory only informs readers. Windows Setup authenticates the channel and compatible upgrade plan before it can apply an update. The website displays a fixed, version-specific installer link whose file matched the recorded digest. Keep the feed free of commands, credential requests and automatic installer actions.

## First rollout

Existing releases from before the advisory feature cannot check it. When the owner authorizes launch, publish the verified history and download destination first, release a compatible Setup, then communicate the first upgrade through the release page and existing support channels. Complete a supported update on a disposable installation and confirm that the hosted app now reports its new release. Its next notification can then arrive in-app.

## Local verification on 5 December 2026

The website, hosted app and Setup 0.2.1 agreed on skipped security fixes, later routine updates, current versions, versions ahead of the list and malformed records. The actual website history matched all three published app manifests in the signed channel. Desktop and phone browser checks reached the same release page from the footer and the setup instructions.

The Windows Alpha installer built from the local working tree opened its normal welcome screen with a Next button. The smoke test closed it there. The file was unsigned, 5,522,125 bytes, SHA-256 `177cfba45b30fd5118efb4aa87c2ead29ac5b14e0b432732cf20bcb2d5b5332c`. The website’s public download slot remains empty.

The local database lifecycle test used genuine 0.1.1 and 0.1.2 source bytes, synthetic destinations and disposable PostgreSQL. It exercised supported and refused version skips, rollback, backup restoration, credential preservation, lost responses, failed health checks and resumption. Its report is `artifacts/app-update-postgres-tests.json` in the Setup checkout. Provider responses were simulated.

For the first public upgrade, the development app (schema 237 at this check) still needs a reviewed transition from the published 0.1.2 database and candidate-specific qualification. Windows code signing, a clean installed/reopened test and an update on disposable real provider projects remain outstanding.
