import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {join, sep} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {advisoryJSON, releaseHistory, windowsDownload} from '../src/lib/releases.mjs';
import {confirmChannelPointer, recordRelease} from './record-release.mjs';

const first = {product: 'app', version: '1.0.0', priority: 'routine', date: '2024-02-29', prerelease: false, notes: 'First release.'};

test('the machine feed retains every security release when a routine release follows it', () => {
  const security = {...first, version: '1.2.0', priority: 'security'};
  const newer = {...first, version: '1.10.0'};
  const windows = {...first, product: 'setup', windows: {asset: 'Villow.Setup_1.0.0_x64-setup.exe', sha256: 'a'.repeat(64)}};
  const feed = JSON.parse(advisoryJSON(releaseHistory([first, newer, windows, security])));
  assert.equal(feed.schemaVersion, 1);
  assert.deepEqual(feed.releases.map(({product, version, priority}) => [product, version, priority]), [
    ['app','1.10.0','routine'], ['app','1.2.0','security'], ['app','1.0.0','routine'], ['setup','1.0.0','routine'],
  ]);
  assert.equal(feed.releases.at(-1).windows, undefined);
  assert.deepEqual(JSON.parse(advisoryJSON(releaseHistory([]))).releases, []);
});

test('invalid records stop a build before they can become a notification or a download', () => {
  for (const delta of [
    {version: '01.0.0'}, {version: '1.0.2147483648'}, {version: '1.2.0-beta'},
    {date: '2026-02-29'}, {date: '0000-12-01'}, {priority: 'urgent'}, {notes: '   '},
    {notes: 'é'.repeat(524288)}, {product: 'setup'}, {product: 'extension'}, {windows: {}},
    {product: 'setup', windows: {asset: '../a_x64-setup.exe', sha256: 'a'.repeat(64)}},
  ]) assert.throws(() => releaseHistory([{...first, ...delta}]));
  assert.throws(() => releaseHistory([first, first]), /Duplicate/);
});

async function fixture(t) {
  const path = await mkdtemp(join(tmpdir(), 'villow-release-record-'));
  t.after(() => rm(path, {recursive: true, force: true}));
  return pathToFileURL(path + sep);
}

function published(tag, assets, changes) {
  return new Response(JSON.stringify({tag_name: tag, published_at: '2026-11-20T04:00:00Z', draft: false, prerelease: false, assets, ...changes}));
}

test('recording the reviewed Windows bytes produces a versioned download and cannot replace an old record', async t => {
  const directory = await fixture(t);
  const installer = new URL('local-candidate.exe', directory);
  const bytes = Buffer.from('synthetic release test');
  await writeFile(installer, bytes);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const asset = {name: 'Villow.Setup_1.0.0_x64-setup.exe', size: bytes.length, digest: `sha256:${sha256}`, state: 'uploaded'};
  const options = {directory, verifyInstaller: async file => assert.equal(file, installer), request: async url => {
    assert.equal(url, 'https://api.github.com/repos/nicholasnucifora/Villow-Setup/releases/tags/v1.0.0');
    return published('v1.0.0', [asset]);
  }};
  const args = {...first, product: 'setup', installer};
  await assert.rejects(recordRelease(args, {...options, verifyInstaller() { throw new Error('Untrusted Windows publisher'); }}), /Untrusted Windows publisher/);
  assert.deepEqual(await readdir(directory), ['local-candidate.exe']);
  const entry = await recordRelease(args, options);
  assert.equal(windowsDownload(entry), 'https://github.com/nicholasnucifora/Villow-Setup/releases/download/v1.0.0/Villow.Setup_1.0.0_x64-setup.exe');
  assert.deepEqual(entry.windows, {asset: asset.name, sha256});
  assert.deepEqual(JSON.parse(await readFile(new URL('setup-1.0.0.json', directory))), entry);
  assert.deepEqual(await recordRelease(args, options), entry);
  await assert.rejects(recordRelease({...args, priority: 'security'}, options), /Duplicate/);
  await writeFile(installer, 'different release test');
  await assert.rejects(recordRelease(args, options), /SHA-256/);
});

test('a missing, draft, mismatched or incomplete publication creates no advisory', async t => {
  const directory = await fixture(t);
  const assets = ['manifest.json','villow-source.zip','pointer.json'].map(name => ({name, state: 'uploaded', size: 128}));
  for (const request of [
    () => new Response('', {status: 404}),
    () => published('villow-app-v1.0.0', assets, {draft: true}),
    () => published('villow-app-v2.0.0', assets),
    () => published('villow-app-v1.0.0', assets.slice(0, 2)),
  ]) await assert.rejects(recordRelease(first, {directory, request}));
  assert.deepEqual(await readdir(directory), []);
  const pointer = {version: first.version, sha256: 'b'.repeat(64), url: 'https://github.com/nicholasnucifora/Villow-Setup/releases/download/villow-app-v1.0.0/manifest.json'};
  const channel = {generated_at: new Date(Date.now() - 60_000), expires_at: new Date(Date.now() + 60_000), releases: [pointer], revoked: []};
  const manifest = Object.assign(assets[0], {digest: `sha256:${pointer.sha256}`, browser_download_url: pointer.url});
  for (const delta of [{revoked: [pointer.sha256]}, {expires_at: new Date(0)}, {generated_at: new Date(Date.now() + 600_000)}, {releases: []}]) {
    assert.throws(() => confirmChannelPointer({...channel, ...delta}, manifest, first.version), /current signed channel/);
  }
  assert.throws(() => confirmChannelPointer(channel, {...manifest, digest: 'swapped'}, first.version), /current signed channel/);
  const entry = await recordRelease(first, {directory, request: () => published('villow-app-v1.0.0', assets), readChannel: async () => channel});
  assert.equal(entry.date, '2026-11-20');
});
