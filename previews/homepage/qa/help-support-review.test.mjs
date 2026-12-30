import test from 'node:test';
import assert from 'node:assert/strict';
import { mountSupporterFeed, recentWindow, publicAmountLabel, relativeSupportDate, withPreviewSamples } from '../help-support-feed.js';
import { feedFixture } from './support-feed-fixture.mjs';
import { amountIssue, currencyForLocales, oneTimeCurrencies } from '../help-currency.js';

test('browsing wraps through only the newest 50 messages', () => {
  const records = Array.from({ length: 70 }, (_, index) => index);
  assert.deepEqual(recentWindow(records, 0).records, [0]);
  assert.deepEqual(recentWindow(records, 50).records, [0]);
  assert.deepEqual(recentWindow(records, -1).records, [49]);
  assert.equal(recentWindow(records).total, 50);
  assert.equal(recentWindow([]).pages, 1);
  assert.equal(publicAmountLabel({ kind: 'monthly' }), '');
  assert.equal(publicAmountLabel({ amount: 500, currency: 'aud', kind: 'monthly' }), 'A$5 / month');
  assert.equal(publicAmountLabel({ amount: 1234, currency: 'aud', kind: 'once' }), 'A$12.34');
  assert.match(publicAmountLabel({ amount: 1500, currency: 'jpy', kind: 'once' }), /1,500$/);
  assert.match(publicAmountLabel({ amount: 3500000, currency: 'ugx', kind: 'once' }), /35,000$/);
});

test('relative dates use the supplied day without inventing payment hours', () => {
  const now = Date.UTC(2026, 10, 16, 1);
  for (const [date, label] of [['2026-11-16','Today'],['2026-11-15','1 day ago'],['2026-11-13','3 days ago'],['2026-11-09','1 week ago'],['2026-11-02','2 weeks ago'],['2026-10-16','1 month ago'],['2025-11-16','1 year ago'],['2026-12-01','Today'],['invalid',''],[null,'']]) assert.equal(relativeSupportDate(date, now), label);
});

test('private samples yield to real messages and cannot fill a public feed', () => {
  const samples = ['Alex', 'Sam', 'Taylor', 'Riley', 'Casey', 'Robin'].map(displayName => ({ displayName, message: 'An example.' }));
  const real = ['Steve', 'Jordan', 'Morgan', 'Andy', 'Lee', 'Blair'].map(displayName => ({ displayName, message: 'Genuine note.' }));
  for (let count = 0; count <= 6; count++) {
    const feed = withPreviewSamples(real.slice(0, count), samples, 'http://127.0.0.1:4411');
    assert.equal(feed.length, 6);assert.equal(feed.filter(row => row.previewSample).length, 6 - count);
    assert.deepEqual(feed.slice(0, count), real.slice(0, count));
  }
  for (const origin of ['https://villow.app', 'https://fixtheweb.org', 'https://preview.example', 'http://127.0.0.1:9999', undefined]) {
    assert.deepEqual(withPreviewSamples(real.slice(0, 1), samples, origin), real.slice(0, 1));
  }
  assert.equal(withPreviewSamples([{ displayName: 'Alex' }], samples, 'http://localhost:4411')[1].displayName, 'Sam');
  assert(!samples.some(row => row.previewSample));
});

test('custom amount validity matches server limits without changing entered cents', () => {
  for (const value of ['', '4.99', '0', '-5', '5e2', '5.001', '5.0.0', 'Infinity', '10000.01']) assert(amountIssue(value));
  for (const value of ['5', '12.34', '10000']) assert.equal(amountIssue(value), '');
  assert.equal(amountIssue('3,50', 'USD', oneTimeCurrencies.USD), '');
  assert(amountIssue('299', 'JPY', oneTimeCurrencies.JPY));
  assert(amountIssue('500.01', 'JPY', oneTimeCurrencies.JPY));
  assert.equal(amountIssue('500', 'JPY', oneTimeCurrencies.JPY), '');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['en-US']), 'USD');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['en', 'fr-CA']), 'CAD');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['en-IN']), 'INR');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['es-MX']), 'MXN');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['es-EC']), 'USD');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['fr-SN']), 'XOF');
  assert.equal(currencyForLocales(oneTimeCurrencies, ['en-GH']), 'AUD');
});

test('all card treatments use only the shared AUD amount on each note, including loop copies', async t => {
  const {root, get} = feedFixture(t);
  const cases = [
    [{amount: 2500, currency: 'aud'}, undefined], [{amount: 4999, currency: 'aud'}, undefined],
    [{amount: 5000, currency: 'AUD', kind: 'monthly'}, '50'], [{amount: 9999, currency: 'aud'}, '50'],
    [{amount: 10000, currency: 'aud'}, '100'], [{amount: 24999, currency: 'aud'}, '100'],
    [{amount: 25000, currency: 'aud'}, '250'], [{kind: 'monthly', monthlyStatus: 'active'}, undefined],
    [{amount: 25000, currency: 'usd'}, undefined], [{amount: -5, currency: 'aud'}, undefined],
  ];
  const supporters = cases.map(([details], i) => ({ displayName: String(i), message: 'Hello', ...details }));
  const feed = mountSupporterFeed(root, { request: async () => ({supporters}), examples: () => null });
  await feed.load();
  const cards = [...get('[data-supporters]').children, ...get('[data-supporters-secondary]').children];
  assert(cards.length > cases.length);
  for (const card of cards) {
    const i = Number(card.querySelector('strong').textContent);
    assert.equal(card.dataset.artBand, cases[i][1]);
  }
});
