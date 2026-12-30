import {createHash, randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createReadStream} from 'node:fs';
import {link, readdir, readFile, stat, unlink, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual, parseArgs} from 'node:util';
import {distributionRepo, releaseHistory, tagFor, validVersion} from '../src/lib/releases.mjs';

const recordsDir = new URL('../src/content/releases/', import.meta.url);
const standardSetupRoot = new URL('../../Villow-Setup/', import.meta.url);

async function fileDigest(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

export function confirmChannelPointer(channel, asset, version, now = Date.now()) {
  const pointer = channel.releases.find(item => item.version === version);
  if (Date.parse(channel.expires_at) <= now || Date.parse(channel.generated_at) > now + 5 * 60_000
      || channel.releases.length > 32 || !pointer || channel.revoked.includes(pointer.sha256)
      || asset.digest !== `sha256:${pointer.sha256}` || asset.browser_download_url !== pointer.url) {
    throw new Error(`App ${version} must match a published, unrevoked manifest in the current signed channel`);
  }
}

async function loadAppChannel(request, setupRoot) {
  // Publisher-side only. Use Setup's reviewed verifier and trust pins directly.
  const {publisherKey, readAuthenticatedChannel} = await import(new URL('release-automation/channel-format.mjs', setupRoot));
  const trust = JSON.parse(await readFile(new URL('src-tauri/trust.json', setupRoot), 'utf8'));
  const channelURL = `https://github.com/${distributionRepo}/releases/download/villow-channel/channel.json`;
  if (trust.repository !== distributionRepo || trust.manifest_url !== channelURL) throw new Error('Unexpected Setup distribution configuration');
  const response = await request(channelURL, {signal: AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error(`Cannot read the signed app channel (HTTP ${response.status})`);
  const envelope = await response.json();
  const channel = readAuthenticatedChannel(envelope, {
    publicKey: publisherKey(trust.public_keys[envelope.key_id]), keyId: envelope.key_id, repository: distributionRepo,
  });
  if (channel.sequence < trust.minimum_sequence) throw new Error('The signed channel predates the Setup trust configuration');
  return channel;
}

function verifyWindowsInstaller(installer) {
  if (process.platform !== 'win32') throw new Error('Record a Windows installer on the Windows signing or review machine');
  const thumbprint = process.env.VILLOW_CERT_SHA1;
  const subject = process.env.VILLOW_CERT_SUBJECT;
  if (!/^[a-f\d]{40}$/i.test(thumbprint ?? '') || !subject?.trim()) {
    throw new Error('Use the expected public certificate thumbprint and subject from the Setup signing configuration');
  }
  // Query Windows directly so recording a release also works on PCs with a
  // restricted PowerShell script execution policy. Treat the path only as data.
  const inspect = [
    "$ErrorActionPreference = 'Stop'",
    '$env:PSModulePath = "$PSHOME\\Modules"',
    '$signature = Get-AuthenticodeSignature -LiteralPath $env:VILLOW_REVIEW_INSTALLER',
    '[pscustomobject]@{status=$signature.Status.ToString(); thumbprint=$signature.SignerCertificate.Thumbprint; subject=$signature.SignerCertificate.Subject; timestamped=[bool]$signature.TimeStamperCertificate} | ConvertTo-Json -Compress',
  ].join('\n');
  const powershell = resolve(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
  const evidence = JSON.parse(execFileSync(powershell, ['-NoProfile', '-NonInteractive', '-Command', inspect], {
    env: {...process.env, VILLOW_REVIEW_INSTALLER: resolve(installer)}, windowsHide: true, timeout: 60_000, encoding: 'utf8',
  }));
  if (evidence.status !== 'Valid' || evidence.thumbprint?.toLowerCase() !== thumbprint.toLowerCase()
      || evidence.subject !== subject || evidence.timestamped !== true) {
    throw new Error('The Windows installer must have the expected valid, timestamped Authenticode signature');
  }
}

export async function recordRelease({product, version, priority, notes, installer, 'setup-root': setupPath},
  {directory = recordsDir, request = fetch, readChannel = loadAppChannel, verifyInstaller = verifyWindowsInstaller} = {}) {
  if (!['app', 'setup'].includes(product) || !validVersion(version) || !['routine', 'security'].includes(priority) || !notes?.trim()) {
    throw new Error('Supply --product app|setup, --version X.Y.Z, --priority routine|security and --notes "What changed"');
  }
  if (Boolean(installer) !== (product === 'setup')) throw new Error('Supply --installer <reviewed Windows installer> for Setup releases only');
  const tag = tagFor({product, version});
  const response = await request(`https://api.github.com/repos/${distributionRepo}/releases/tags/${tag}`, {
    headers: {Accept: 'application/vnd.github+json'}, signal: AbortSignal.timeout(15000), redirect: 'error',
  });
  if (!response.ok) throw new Error(`Cannot confirm the public release ${tag} (HTTP ${response.status})`);
  const publication = await response.json();
  if (publication.tag_name !== tag || publication.draft !== false || !publication.published_at || !Array.isArray(publication.assets)) {
    throw new Error(`No matching published release for ${tag}`);
  }
  const entry = {product, version, priority, date: publication.published_at.slice(0, 10), prerelease: publication.prerelease, notes: notes.trim()};
  if (product === 'setup') {
    const size = (await stat(installer)).size;
    const sha256 = await fileDigest(installer);
    const matches = publication.assets.filter(asset => asset.state === 'uploaded' && /_x64-setup\.exe$/i.test(asset.name)
      && asset.size === size && asset.digest === `sha256:${sha256}`);
    if (!size || matches.length !== 1) throw new Error('The published x64 installer must match the reviewed local file by size and SHA-256');
    if (publication.prerelease !== false) throw new Error('The public Windows download requires a qualified release');
    await verifyInstaller(installer);
    entry.windows = {asset: matches[0].name, sha256};
  } else {
    for (const name of ['manifest.json', 'pointer.json', 'villow-source.zip']) {
      if (!publication.assets.some(asset => asset.name === name && asset.state === 'uploaded' && asset.size > 0)) {
        throw new Error(`App release ${tag} is missing ${name}`);
      }
    }
    const setupRoot = setupPath ? pathToFileURL(resolve(setupPath) + '/') : standardSetupRoot;
    const channel = await readChannel(request, setupRoot);
    confirmChannelPointer(channel, publication.assets.find(asset => asset.name === 'manifest.json'), version);
  }
  const history = await Promise.all((await readdir(directory)).filter(name => name.endsWith('.json'))
    .map(async name => JSON.parse(await readFile(new URL(name, directory), 'utf8'))));
  const existing = history.find(item => item.product === product && item.version === version);
  if (existing && isDeepStrictEqual(existing, entry)) return entry;
  releaseHistory([...history, entry]);
  const target = new URL(`${product}-${version}.json`, directory);
  const temp = new URL(`.${randomUUID()}.tmp`, directory);
  await writeFile(temp, JSON.stringify(entry, null, 2) + '\n', {flag: 'wx'});
  try {
    // Publish a complete record atomically and refuse to replace a concurrent record.
    await link(temp, target);
  } finally {
    await unlink(temp);
  }
  return entry;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const {values} = parseArgs({options: Object.fromEntries(
    ['product', 'version', 'priority', 'notes', 'installer', 'setup-root'].map(name => [name, {type: 'string'}]),
  )});
  const entry = await recordRelease(values);
  console.log(`Verified local release record: ${entry.product} ${entry.version} (${entry.priority})`);
}
