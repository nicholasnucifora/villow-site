import { oneTimeCurrencies } from './help-currency-catalog.js';

export { oneTimeCurrencies };
export const audContribution = oneTimeCurrencies.AUD;

export function currencyForRegion(currencies, region) {
  return Object.entries(currencies).find(([, details]) => details.regions.split(' ').includes(region))?.[0] ?? null;
}

export function currencyForLocales(currencies, locales) {
  for (const locale of locales) {
    let region;
    try { region = new Intl.Locale(locale).region; } catch { continue; }
    const currency = currencyForRegion(currencies, region);
    if (currency) return currency;
  }
  return 'AUD';
}

export function currencyDigits(currency) {
  return Math.min(2, new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits);
}

export function paymentDigits(currency) {
  const details = oneTimeCurrencies[currency];
  return details?.minorDigits ?? details?.decimals ?? currencyDigits(currency);
}

export function roundedEstimate(aud, rate, currency = 'USD') {
  if (!Number.isFinite(aud) || aud < 0 || !Number.isFinite(rate) || rate <= 0) throw new Error('Invalid estimate');
  const scale = 10 ** currencyDigits(currency);
  const converted = aud * rate * scale;
  return Math.ceil(converted - Number.EPSILON * Math.max(1, converted) * 4) / scale;
}
export function money(amount, currency = 'AUD', currencyDisplay = 'narrowSymbol', digits = currencyDigits(currency)) {
  const value = new Intl.NumberFormat('en-AU', { style: 'currency', currency, currencyDisplay,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : digits, maximumFractionDigits: digits }).format(amount);
  return currency === 'AUD' ? value.replace('$', 'A$') : value;
}

export function amountShape(value, decimals) {
  return typeof value === 'string' && (decimals === 0 ? /^\d+$/ : /^\d+(\.\d{1,2})?$/).test(value);
}

export function amountIssue(value, currency = 'AUD', { minimum, maximum, decimals } = audContribution) {
  const amount = value.trim().replace(',', '.');
  if (!amount) return 'Enter your amount.';
  if (!amountShape(amount, decimals)) return decimals === 0 ? 'Enter a whole amount.' : 'Use an amount with up to two decimal places.';
  if (Number(amount) < minimum) return `${money(minimum, currency, 'symbol')} minimum for one-time support.`;
  if (Number(amount) > maximum) return 'Please choose a smaller amount.';
  return '';
}
