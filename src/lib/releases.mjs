export const distributionRepo = 'nicholasnucifora/Villow-Setup';
export const maxAdvisoryBytes = 1024 * 1024;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function validVersion(value) {
  return typeof value === 'string' && value.length <= 32 && versionPattern.test(value)
    && value.split('.').every(part => Number(part) <= 2147483647);
}

function compareVersions(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

export function tagFor({product, version}) {
  return product === 'app' ? `villow-app-v${version}` : `v${version}`;
}

export function windowsDownload(release) {
  return `https://github.com/${distributionRepo}/releases/download/${tagFor(release)}/${encodeURIComponent(release.windows.asset)}`;
}

// The site owns descriptive metadata. Signed update plans and version eligibility
// belong to Setup, so the advisory deliberately contains no installation commands.
export function advisoryJSON(records) {
  const releases = records.map(({product, version, priority, date, notes}) => ({product, version, priority, date, notes}));
  const json = JSON.stringify({schemaVersion: 1, releases});
  if (Buffer.byteLength(json) > maxAdvisoryBytes) throw new Error('The release advisory exceeds 1 MiB');
  return json;
}

export function releaseHistory(records) {
  const seen = new Set();
  for (const entry of records) {
    if (!entry || !['app', 'setup'].includes(entry.product) || !validVersion(entry.version)) {
      throw new Error('Each release needs a product and numeric major.minor.patch version');
    }
    const key = `${entry.product}-${entry.version}`;
    if (seen.has(key)) throw new Error(`Duplicate release ${key}`);
    seen.add(key);
    const date = new Date(`${entry.date}T00:00:00Z`);
    if (typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) || entry.date.startsWith('0000')
        || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== entry.date) {
      throw new Error(`Invalid release date for ${key}`);
    }
    if (!['routine', 'security'].includes(entry.priority) || typeof entry.notes !== 'string' || !entry.notes.trim()) {
      throw new Error(`Choose routine or security and supply release notes for ${key}`);
    }
    if (typeof entry.prerelease !== 'boolean') throw new Error(`Missing release status for ${key}`);
    if (entry.product === 'setup') {
      if (entry.prerelease || typeof entry.windows?.asset !== 'string' || !/^[\w .-]+_x64-setup\.exe$/i.test(entry.windows.asset)
          || !/^[a-f0-9]{64}$/.test(entry.windows.sha256 ?? '')) {
        throw new Error(`A public Windows release needs its reviewed x64 installer and SHA-256 for ${key}`);
      }
    } else if (entry.windows !== undefined) throw new Error(`A web-app release cannot supply a Windows download for ${key}`);
  }
  const sorted = [...records].sort((a, b) => a.product.localeCompare(b.product) || compareVersions(b.version, a.version));
  advisoryJSON(sorted);
  return sorted;
}
