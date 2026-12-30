import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createStripeSandbox } from './stripe-sandbox.mjs';
import { fakeStripe, session } from './helpers.mjs';

const origin = 'http://127.0.0.1:4411';

async function request(handle, action, body, { address = '127.0.0.1', requestOrigin = origin } = {}) {
  const req = Object.assign(Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []), {
    url: `/__support-sandbox/v1/projects/villow/${action}`,
    method: body ? 'POST' : 'GET',
    headers: { host: '127.0.0.1:4411', origin: requestOrigin, 'content-type': 'application/json' },
    socket: { remoteAddress: address },
  });
  let status, contents;
  await handle(req, { writeHead(code) { status = code; }, end(value) { contents = JSON.parse(value); } });
  return { status, contents };
}

test('local sandbox reuses the configured link and confirms a selected USD payment on return', async () => {
  const stripe = fakeStripe();
  const checkout = { kind: 'once', amount: '10', currency: 'USD' };
  const list = stripe.paymentLinks.listLineItems;
  let usedLink;
  stripe.paymentLinks.listLineItems = id => { usedLink = id; return list('plink_once'); };
  stripe.checkout.sessions.retrieve = async () => {
    const { metadata } = stripe.checkout.sessions.lastParams;
    return session({ payment_link: null, metadata, currency: 'usd', amount_total: 1000, customer_details: null });
  };
  const handle = await createStripeSandbox({ stripe, readKey: () => '' });
  assert.equal((await request(handle, 'config')).contents.enabled, false);
  assert.equal((await request(handle, 'checkout', checkout)).status, 503);
  assert.equal((await request(handle, 'setup', { key: 'sk_live_fixture' })).status, 400);
  assert.equal((await request(handle, 'setup', { key: 'sk_test_fixture' }, { requestOrigin: 'https://example.com' })).status, 403);
  assert.deepEqual(await request(handle, 'setup', { key: 'sk_test_fixture' }), { status: 200, contents: { connected: true } });
  assert.equal((await request(handle, 'checkout', checkout, { address: '192.0.2.1' })).status, 403);
  assert.equal((await request(handle, 'checkout', checkout, { requestOrigin: 'https://example.com' })).status, 403);
  assert.equal((await request(handle, 'config')).contents.mode, 'test');

  assert.equal((await request(handle, 'checkout', checkout)).status, 200);
  const params = stripe.checkout.sessions.lastParams;
  assert.equal(params.metadata.support_link, usedLink);
  assert.match(usedLink, /^plink_1UXQuP/);
  assert.deepEqual(params.line_items[0].price_data, { product: 'prod_support', currency: 'usd', unit_amount: 1000 });
  assert.equal(params.adaptive_pricing.enabled, false);
  const returned = new URL(params.success_url);
  assert.equal(returned.searchParams.get('stripe-sandbox'), '1');
  assert.equal(returned.searchParams.get('payment'), 'returned');
  assert.equal(new URL(params.cancel_url).searchParams.get('stripe-sandbox'), '1');
  const token = new URLSearchParams(returned.hash.slice(1)).get('checkout');
  assert.deepEqual((await request(handle, 'checkout-status', { token })).contents, { payment: 'paid', sharing: 'private' });
});

test('sandbox setup distinguishes Stripe connection, key and link failures without exposing raw details', async () => {
  const stripe = fakeStripe();
  const handle = await createStripeSandbox({ stripe, readKey: () => '' });
  const cases = [
    [{ type: 'StripeConnectionError' }, /secure connection to Stripe/],
    [{ statusCode: 401 }, /rejected this test key/],
    [{ statusCode: 403 }, /key to read the sandbox Payment Link/],
    [{ statusCode: 404, code: 'resource_missing' }, /acct_1UXQtn3AH36bMHbI/],
  ];
  for (const [properties, expected] of cases) {
    stripe.paymentLinks.retrieve = async () => { throw Object.assign(new Error('private Stripe error containing sk_test_fixture'), properties); };
    const response = await request(handle, 'setup', { key: 'sk_test_fixture' });
    assert.equal(response.status, 400);
    assert.match(response.contents.error, expected);
    assert.doesNotMatch(response.contents.error, /private Stripe error|sk_test_fixture/);
  }
});
