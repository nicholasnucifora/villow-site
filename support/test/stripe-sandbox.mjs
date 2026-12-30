// Astro dev only. Use the existing sandbox links and an isolated checkout database.
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { createWorker, stripeClient } from '../worker.mjs';
import { LinkConfigError, projectConfig, verifiedLink } from '../lib/config.mjs';
import { randomToken } from '../lib/privacy.mjs';
import { database } from './helpers.mjs';

const origins = [4411, 4412].flatMap(port => [`http://127.0.0.1:${port}`, `http://localhost:${port}`]);
const localAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const allowedMethods = { config: 'GET', supporters: 'GET', 'exchange-rates': 'GET', setup: 'POST', checkout: 'POST', 'checkout-status': 'POST' };
const testKey = /^(?:sk|rk)_test_[A-Za-z0-9]+$/;

async function readSandboxKey() {
  try {
    const source = await readFile(join(homedir(), '.villow', 'stripe-sandbox.env'), 'utf8');
    return parseEnv(source).STRIPE_SECRET_KEY?.trim() || '';
  } catch {
    return '';
  }
}

function reply(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function describeSetupFailure(error) {
  if (error instanceof LinkConfigError) return error.message;
  if (error.type === 'StripeConnectionError') return 'The local server couldn’t establish a secure connection to Stripe. Restart the sandbox server with the system certificate store.';
  if (error.statusCode === 401) return 'Stripe rejected this test key. Copy the current secret key from Villow Support Testing and try again.';
  if (error.statusCode === 403) return 'Stripe didn’t allow this key to read the sandbox Payment Link. Check the key’s permissions or use the sandbox secret key.';
  if (error.statusCode === 404 || error.code === 'resource_missing') {
    return 'Stripe couldn’t find the existing Villow Payment Link with this key. Check that the Dashboard is open to sandbox acct_1UXQtn3AH36bMHbI.';
  }
  return 'Stripe returned an unexpected error while verifying the Villow sandbox link.';
}

export async function createStripeSandbox({ stripe, readKey = readSandboxKey } = {}) {
  const source = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  const { vars } = JSON.parse(source.replace(/^\s*\/\/.*$/gm, ''));
  const { villow } = JSON.parse(vars.PROJECTS_JSON);
  const env = {
    DB: database(), STRIPE_MODE: 'test', EMAIL_HASH_SECRET: randomToken(),
    // The isolated checkout retrieves Stripe's payment status on return.
    STRIPE_WEBHOOK_SECRET: `whsec_${randomToken()}`,
    PROJECTS_JSON: JSON.stringify({ villow: { ...villow, origin: origins[0], additional_origins: origins.slice(1) } }),
  };
  const worker = createWorker({ stripe, checkoutReturnPath: '/support?stripe-sandbox=1' });
  let connectedKey = '';

  return async (req, res) => {
    const origin = `http://${req.headers.host}`;
    if (!origins.includes(origin) || !localAddresses.has(req.socket.remoteAddress)) return reply(res, 403, { error: 'Open the Stripe sandbox on the local Villow site.' });
    const url = new URL(req.url, origin);
    const match = url.pathname.match(/^\/__support-sandbox(\/v1\/projects\/villow\/([a-z-]+))$/);
    if (!match || !Object.hasOwn(allowedMethods, match[2])) return reply(res, 404, { error: 'Unknown Stripe sandbox action.' });
    const [, route, action] = match;
    if (req.method !== allowedMethods[action]) return reply(res, 405, { error: 'Method not allowed.' });
    if (req.method === 'POST' && req.headers.origin !== origin) return reply(res, 403, { error: 'Origin not allowed.' });

    let body;
    if (req.method === 'POST') {
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 4096) return reply(res, 413, { error: 'Request too large.' });
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks);
    }
    if (action === 'setup') {
      let key;
      try { key = JSON.parse(body.toString('utf8'))?.key?.trim(); } catch { return reply(res, 400, { error: 'Enter a Stripe sandbox test key.' }); }
      if (!testKey.test(key)) return reply(res, 400, { error: 'Use a key from Villow Support Testing beginning with sk_test_ or rk_test_.' });
      const setupEnv = { ...env, STRIPE_SECRET_KEY: key };
      try {
        const { link } = await verifiedLink(stripe || stripeClient(setupEnv), setupEnv, projectConfig(setupEnv, 'villow'), 'once');
        if (!link.active) throw new LinkConfigError('inactive', 'The existing Villow sandbox Payment Link is inactive.');
      } catch (error) {
        return reply(res, 400, { error: describeSetupFailure(error) });
      }
      connectedKey = key;
      return reply(res, 200, { connected: true });
    }

    const key = connectedKey || await readKey();
    const enabled = testKey.test(key);
    if (!enabled && req.method === 'POST') return reply(res, 503, { error: 'Connect Villow Support Testing to enable checkout.' });
    const request = new Request(origin + route + url.search, { method: req.method, headers: req.headers, body });
    const response = await worker.fetch(request, { ...env, STRIPE_SECRET_KEY: enabled ? key : '', PAYMENTS_ENABLED: String(enabled) });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  };
}
