/*!
 * UNICODE LICENSE V3
 *
 * COPYRIGHT AND PERMISSION NOTICE
 *
 * Copyright © 2015-2024 Unicode, Inc.
 *
 * NOTICE TO USER: Carefully read the following legal agreement. BY
 * DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
 * SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
 * TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
 * DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a
 * copy of data files and any associated documentation (the "Data Files") or
 * software and any associated documentation (the "Software") to deal in the
 * Data Files or Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute, and/or sell
 * copies of the Data Files or Software, and to permit persons to whom the
 * Data Files or Software are furnished to do so, provided that either (a)
 * this copyright and permission notice appear with all copies of the Data
 * Files or Software, or (b) this copyright and permission notice appear in
 * associated Documentation.
 *
 * THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
 * KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
 * THIRD PARTY RIGHTS.
 *
 * IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
 * BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
 * OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
 * WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
 * ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
 * FILES OR SOFTWARE.
 *
 * Except as contained in this notice, the name of a copyright holder shall
 * not be used in advertising or otherwise to promote the sale, use or other
 * dealings in these Data Files or Software without prior written
 * authorization of the copyright holder.
 *
 * SPDX-License-Identifier: Unicode-3.0
 */

// Region defaults use Unicode CLDR 49 legal tender data. Currencies and minor
// units follow Stripe card presentment documentation (https://docs.stripe.com/currencies).
// Round presets are fixed suggestions, with some based on Frankfurter reference
// rates from 3–4 December 2026 (https://frankfurter.dev/). Keep them fixed between catalog updates.
export const oneTimeCurrencies = {
  AED: { regions: 'AE', presets: [25, 60, 125, 250, 600], minimum: 13, maximum: 24000, decimals: 2 },
  AFN: { regions: 'AF', presets: [400, 1000, 2000, 4000, 10000], minimum: 200, maximum: 440000, decimals: 2 },
  ALL: { regions: 'AL', presets: [500, 1250, 2500, 5000, 12500], minimum: 250, maximum: 540000, decimals: 2 },
  AMD: { regions: 'AM', presets: [2500, 6000, 12500, 25000, 60000], minimum: 1250, maximum: 990000, decimals: 2 },
  AOA: { regions: 'AO', presets: [6000, 15000, 30000, 60000, 150000], minimum: 3000, maximum: 990000, decimals: 2 },
  ARS: { regions: 'AR', presets: [10000, 25000, 50000, 100000, 250000], minimum: 5000, maximum: 990000, decimals: 2 },
  AUD: { regions: 'AU CC CX HM KI NF NR TV', presets: [10, 25, 50, 100, 250], minimum: 5, maximum: 10000, decimals: 2 },
  AWG: { regions: 'AW', presets: [13, 30, 60, 125, 300], minimum: 6, maximum: 11000, decimals: 2 },
  AZN: { regions: 'AZ', presets: [10, 30, 60, 125, 300], minimum: 6, maximum: 11000, decimals: 2 },
  BAM: { regions: 'BA', presets: [13, 30, 60, 125, 300], minimum: 6, maximum: 11000, decimals: 2 },
  BBD: { regions: 'BB', presets: [13, 30, 60, 125, 300], minimum: 6, maximum: 13000, decimals: 2 },
  BDT: { regions: 'BD', presets: [800, 2000, 4000, 8000, 20000], minimum: 400, maximum: 820000, decimals: 2 },
  BIF: { regions: 'BI', presets: [20000, 50000, 100000, 200000, 500000], minimum: 10000, maximum: 19000000, decimals: 0 },
  BMD: { regions: 'BM', presets: [6, 15, 30, 60, 150], minimum: 3, maximum: 6600, decimals: 2 },
  BND: { regions: 'BN', presets: [8, 20, 40, 80, 200], minimum: 4, maximum: 8500, decimals: 2 },
  BOB: { regions: 'BO', presets: [80, 200, 400, 800, 2000], minimum: 40, maximum: 79000, decimals: 2 },
  BRL: { regions: 'BR', presets: [15, 40, 80, 200, 400], minimum: 10, maximum: 37000, decimals: 2 },
  BSD: { regions: 'BS', presets: [6, 15, 30, 60, 150], minimum: 3, maximum: 6600, decimals: 2 },
  BWP: { regions: 'BW', presets: [100, 250, 500, 1000, 2500], minimum: 50, maximum: 92000, decimals: 2 },
  BYN: { regions: 'BY', presets: [20, 50, 100, 200, 500], minimum: 10, maximum: 20000, decimals: 2 },
  BZD: { regions: 'BZ', presets: [13, 30, 60, 125, 300], minimum: 6, maximum: 13000, decimals: 2 },
  CAD: { regions: 'CA', presets: [10, 25, 50, 100, 250], minimum: 5, maximum: 10000, decimals: 2 },
  CDF: { regions: 'CD', presets: [15000, 40000, 75000, 150000, 400000], minimum: 7500, maximum: 990000, decimals: 2 },
  CHF: { regions: 'CH LI', presets: [6, 15, 30, 60, 150], minimum: 3, maximum: 5600, decimals: 2 },
  CLP: { regions: 'CL', presets: [7500, 15000, 30000, 75000, 150000], minimum: 3000, maximum: 6700000, decimals: 0 },
  CNY: { regions: 'CN', presets: [25, 50, 100, 250, 500], minimum: 15, maximum: 44000, decimals: 2 },
  COP: { regions: 'CO', presets: [25000, 60000, 125000, 250000, 600000], minimum: 12500, maximum: 23000000, decimals: 2 },
  CRC: { regions: 'CR', presets: [3000, 7500, 15000, 30000, 75000], minimum: 1500, maximum: 990000, decimals: 2 },
  CVE: { regions: 'CV', presets: [600, 1500, 3000, 6000, 15000], minimum: 300, maximum: 670000, decimals: 2 },
  CZK: { regions: 'CZ', presets: [150, 400, 750, 1500, 4000], minimum: 75, maximum: 140000, decimals: 2 },
  DJF: { regions: 'DJ', presets: [1250, 3000, 6000, 12500, 30000], minimum: 600, maximum: 1100000, decimals: 0 },
  DKK: { regions: 'DK FO GL', presets: [50, 125, 250, 500, 1250], minimum: 25, maximum: 45000, decimals: 2 },
  DOP: { regions: 'DO', presets: [400, 1000, 2000, 4000, 10000], minimum: 200, maximum: 410000, decimals: 2 },
  DZD: { regions: 'DZ', presets: [1000, 2500, 5000, 10000, 25000], minimum: 500, maximum: 910000, decimals: 2 },
  EGP: { regions: 'EG', presets: [400, 800, 2000, 4000, 8000], minimum: 200, maximum: 350000, decimals: 2 },
  ETB: { regions: 'ET', presets: [1000, 2500, 5000, 10000, 25000], minimum: 500, maximum: 990000, decimals: 2 },
  EUR: { regions: 'AD AT AX BE BG BL CY DE EA EE ES EU FI FR GF GP GR HR IC IE IT LT LU LV MC ME MF MQ MT NL PM PT RE SI SK SM TF VA XK YT', presets: [5, 15, 30, 60, 150], minimum: 3, maximum: 6000, decimals: 2 },
  FJD: { regions: 'FJ', presets: [15, 40, 75, 150, 400], minimum: 8, maximum: 15000, decimals: 2 },
  FKP: { regions: 'FK', presets: [5, 13, 25, 50, 125], minimum: 3, maximum: 5000, decimals: 2 },
  GBP: { regions: 'GB GG GS IM JE TA', presets: [5, 15, 30, 60, 125], minimum: 3, maximum: 5000, decimals: 2 },
  GEL: { regions: 'GE', presets: [15, 40, 80, 150, 400], minimum: 8, maximum: 17000, decimals: 2 },
  GIP: { regions: 'GI', presets: [5, 13, 25, 50, 125], minimum: 3, maximum: 5100, decimals: 2 },
  GMD: { regions: 'GM', presets: [500, 1250, 2500, 5000, 12500], minimum: 250, maximum: 490000, decimals: 2 },
  GNF: { regions: 'GN', presets: [60000, 150000, 300000, 600000, 1500000], minimum: 30000, maximum: 58000000, decimals: 0 },
  GTQ: { regions: 'GT', presets: [50, 125, 250, 500, 1250], minimum: 25, maximum: 50000, decimals: 2 },
  GYD: { regions: 'GY', presets: [1500, 4000, 7500, 15000, 40000], minimum: 750, maximum: 990000, decimals: 2 },
  HKD: { regions: 'HK', presets: [40, 100, 200, 400, 1000], minimum: 25, maximum: 51000, decimals: 2 },
  HNL: { regions: 'HN', presets: [200, 400, 800, 2000, 4000], minimum: 80, maximum: 170000, decimals: 2 },
  HTG: { regions: 'HT', presets: [800, 2000, 4000, 8000, 20000], minimum: 400, maximum: 860000, decimals: 2 },
  HUF: { regions: 'HU', presets: [2500, 6000, 12500, 25000, 60000], minimum: 1250, maximum: 2200000, decimals: 2 },
  IDR: { regions: 'ID', presets: [50000, 125000, 250000, 500000, 1250000], minimum: 35000, maximum: 9900000, decimals: 2 },
  ILS: { regions: 'IL PS', presets: [20, 50, 100, 200, 500], minimum: 10, maximum: 21000, decimals: 2 },
  INR: { regions: 'BT IN', presets: [250, 500, 1000, 2500, 5000], minimum: 150, maximum: 610000, decimals: 2 },
  ISK: { regions: 'IS', presets: [800, 2000, 4000, 8000, 20000], minimum: 400, maximum: 830000, decimals: 0, minorDigits: 2 },
  JMD: { regions: 'JM', presets: [1000, 2500, 5000, 10000, 25000], minimum: 500, maximum: 990000, decimals: 2 },
  JPY: { regions: 'JP', presets: [500, 1500, 3000, 7000, 15000], minimum: 300, maximum: 1000000, decimals: 0 },
  KES: { regions: 'KE', presets: [800, 2000, 4000, 8000, 20000], minimum: 400, maximum: 860000, decimals: 2 },
  KGS: { regions: 'KG', presets: [600, 1500, 3000, 6000, 15000], minimum: 300, maximum: 580000, decimals: 2 },
  KHR: { regions: 'KH', presets: [25000, 75000, 125000, 250000, 750000], minimum: 12500, maximum: 990000, decimals: 2 },
  KMF: { regions: 'KM', presets: [3000, 7500, 15000, 30000, 75000], minimum: 1500, maximum: 3000000, decimals: 0 },
  KRW: { regions: 'KR', presets: [5000, 15000, 30000, 75000, 150000], minimum: 3000, maximum: 8700000, decimals: 0 },
  KYD: { regions: 'KY', presets: [6, 13, 30, 60, 150], minimum: 3, maximum: 5500, decimals: 2 },
  KZT: { regions: 'KZ', presets: [3000, 7500, 15000, 30000, 75000], minimum: 1500, maximum: 990000, decimals: 2 },
  LAK: { regions: 'LA', presets: [30000, 80000, 150000, 300000, 800000], minimum: 30000, maximum: 990000, decimals: 2 },
  LBP: { regions: 'LB', presets: [600000, 1500000, 3000000, 6000000, 15000000], minimum: 300000, maximum: 590000000, decimals: 2 },
  LKR: { regions: 'LK', presets: [2000, 6000, 10000, 20000, 60000], minimum: 1000, maximum: 990000, decimals: 2 },
  LRD: { regions: 'LR', presets: [1000, 2500, 5000, 10000, 25000], minimum: 500, maximum: 990000, decimals: 2 },
  LSL: { regions: 'LS', presets: [125, 300, 600, 1250, 3000], minimum: 60, maximum: 110000, decimals: 2 },
  MAD: { regions: 'EH MA', presets: [60, 150, 300, 600, 1500], minimum: 30, maximum: 67000, decimals: 2 },
  MDL: { regions: 'MD', presets: [125, 300, 600, 1250, 3000], minimum: 60, maximum: 120000, decimals: 2 },
  MGA: { regions: 'MG', presets: [30000, 75000, 150000, 300000, 750000], minimum: 15000, maximum: 30000000, decimals: 0 },
  MKD: { regions: 'MK', presets: [400, 1000, 2000, 4000, 10000], minimum: 200, maximum: 370000, decimals: 2 },
  MMK: { regions: 'MM', presets: [15000, 30000, 75000, 150000, 300000], minimum: 7500, maximum: 990000, decimals: 2 },
  MNT: { regions: 'MN', presets: [25000, 60000, 125000, 250000, 600000], minimum: 12500, maximum: 990000, decimals: 2 },
  MOP: { regions: 'MO', presets: [50, 125, 250, 500, 1250], minimum: 25, maximum: 53000, decimals: 2 },
  MUR: { regions: 'MU', presets: [300, 800, 1500, 3000, 8000], minimum: 150, maximum: 310000, decimals: 2 },
  MVR: { regions: 'MV', presets: [100, 250, 500, 1000, 2500], minimum: 50, maximum: 100000, decimals: 2 },
  MWK: { regions: 'MW', presets: [12500, 30000, 60000, 125000, 300000], minimum: 6000, maximum: 990000, decimals: 2 },
  MXN: { regions: 'MX', presets: [75, 150, 300, 750, 1500], minimum: 40, maximum: 130000, decimals: 2 },
  MYR: { regions: 'MY', presets: [15, 35, 75, 150, 350], minimum: 10, maximum: 27000, decimals: 2 },
  MZN: { regions: 'MZ', presets: [400, 1000, 2000, 4000, 10000], minimum: 200, maximum: 420000, decimals: 2 },
  NAD: { regions: 'NA', presets: [125, 300, 600, 1250, 3000], minimum: 60, maximum: 110000, decimals: 2 },
  NGN: { regions: 'NG', presets: [10000, 25000, 50000, 100000, 250000], minimum: 5000, maximum: 990000, decimals: 2 },
  NIO: { regions: 'NI', presets: [250, 600, 1250, 2500, 6000], minimum: 125, maximum: 240000, decimals: 2 },
  NOK: { regions: 'BV NO SJ', presets: [60, 150, 300, 600, 1500], minimum: 30, maximum: 65000, decimals: 2 },
  NPR: { regions: 'NP', presets: [1000, 2500, 5000, 10000, 25000], minimum: 500, maximum: 980000, decimals: 2 },
  NZD: { regions: 'CK NU NZ PN TK', presets: [10, 25, 50, 100, 250], minimum: 5, maximum: 10000, decimals: 2 },
  PAB: { regions: 'PA', presets: [6, 15, 30, 60, 150], minimum: 3, maximum: 6600, decimals: 2 },
  PEN: { regions: 'PE', presets: [25, 60, 125, 250, 600], minimum: 13, maximum: 23000, decimals: 2 },
  PGK: { regions: 'PG', presets: [30, 75, 150, 300, 750], minimum: 15, maximum: 29000, decimals: 2 },
  PHP: { regions: 'PH', presets: [150, 350, 750, 1500, 3500], minimum: 100, maximum: 420000, decimals: 2 },
  PKR: { regions: 'PK', presets: [2000, 5000, 10000, 20000, 50000], minimum: 1000, maximum: 990000, decimals: 2 },
  PLN: { regions: 'PL', presets: [25, 75, 125, 250, 750], minimum: 13, maximum: 27000, decimals: 2 },
  PYG: { regions: 'PY', presets: [40000, 100000, 200000, 400000, 1000000], minimum: 20000, maximum: 41000000, decimals: 0 },
  QAR: { regions: 'QA', presets: [25, 60, 125, 250, 600], minimum: 13, maximum: 24000, decimals: 2 },
  RON: { regions: 'RO', presets: [30, 80, 150, 300, 800], minimum: 15, maximum: 32000, decimals: 2 },
  RSD: { regions: 'RS', presets: [750, 2000, 4000, 7500, 20000], minimum: 400, maximum: 710000, decimals: 2 },
  RUB: { regions: 'RU', presets: [500, 1250, 2500, 5000, 12500], minimum: 250, maximum: 540000, decimals: 2 },
  RWF: { regions: 'RW', presets: [10000, 25000, 50000, 100000, 250000], minimum: 5000, maximum: 9700000, decimals: 0 },
  SAR: { regions: 'SA', presets: [25, 60, 125, 250, 600], minimum: 13, maximum: 24000, decimals: 2 },
  SBD: { regions: 'SB', presets: [50, 125, 250, 500, 1250], minimum: 25, maximum: 53000, decimals: 2 },
  SCR: { regions: 'SC', presets: [100, 250, 500, 1000, 2500], minimum: 50, maximum: 95000, decimals: 2 },
  SEK: { regions: 'SE', presets: [75, 150, 300, 750, 1500], minimum: 30, maximum: 68000, decimals: 2 },
  SGD: { regions: 'SG', presets: [5, 15, 30, 60, 150], minimum: 5, maximum: 9000, decimals: 2 },
  SHP: { regions: 'AC SH', presets: [5, 13, 25, 50, 125], minimum: 3, maximum: 5000, decimals: 2 },
  SLE: { regions: 'SL', presets: [150, 400, 750, 1500, 4000], minimum: 75, maximum: 150000, decimals: 2 },
  SOS: { regions: 'SO', presets: [4000, 10000, 20000, 40000, 100000], minimum: 2000, maximum: 990000, decimals: 2 },
  SRD: { regions: 'SR', presets: [250, 600, 1250, 2500, 6000], minimum: 125, maximum: 240000, decimals: 2 },
  SZL: { regions: 'SZ', presets: [125, 300, 600, 1250, 3000], minimum: 60, maximum: 110000, decimals: 2 },
  THB: { regions: 'TH', presets: [100, 250, 500, 1000, 2500], minimum: 70, maximum: 220000, decimals: 2 },
  TJS: { regions: 'TJ', presets: [60, 150, 300, 600, 1500], minimum: 30, maximum: 61000, decimals: 2 },
  TOP: { regions: 'TO', presets: [15, 40, 80, 150, 400], minimum: 8, maximum: 16000, decimals: 2 },
  TRY: { regions: 'TR', presets: [300, 800, 1500, 3000, 8000], minimum: 150, maximum: 330000, decimals: 2 },
  TTD: { regions: 'TT', presets: [40, 100, 200, 400, 1000], minimum: 20, maximum: 44000, decimals: 2 },
  TWD: { regions: 'TW', presets: [200, 500, 1000, 2000, 5000], minimum: 100, maximum: 210000, decimals: 2 },
  TZS: { regions: 'TZ', presets: [20000, 40000, 80000, 200000, 400000], minimum: 8000, maximum: 990000, decimals: 2 },
  UAH: { regions: 'UA', presets: [300, 750, 1500, 3000, 7500], minimum: 150, maximum: 290000, decimals: 2 },
  UGX: { regions: 'UG', presets: [30000, 75000, 150000, 300000, 750000], minimum: 15000, maximum: 990000, decimals: 0, minorDigits: 2 },
  USD: { regions: 'AS BQ DG EC FM GU IO MH MP PR PW SV TC TL UM US VG VI ZW', presets: [10, 25, 50, 100, 200], minimum: 3, maximum: 7000, decimals: 2 },
  UYU: { regions: 'UY', presets: [250, 750, 1250, 2500, 7500], minimum: 125, maximum: 270000, decimals: 2 },
  UZS: { regions: 'UZ', presets: [30000, 80000, 150000, 300000, 800000], minimum: 30000, maximum: 990000, decimals: 2 },
  VND: { regions: 'VN', presets: [75000, 150000, 350000, 750000, 1500000], minimum: 50000, maximum: 99000000, decimals: 0 },
  VUV: { regions: 'VU', presets: [800, 2000, 4000, 8000, 20000], minimum: 400, maximum: 800000, decimals: 0 },
  WST: { regions: 'WS', presets: [20, 50, 100, 200, 500], minimum: 10, maximum: 18000, decimals: 2 },
  XAF: { regions: 'CF CG CM GA GQ TD', presets: [4000, 10000, 20000, 40000, 100000], minimum: 2000, maximum: 4000000, decimals: 0 },
  XCD: { regions: 'AG AI DM GD KN LC MS VC', presets: [20, 50, 100, 200, 500], minimum: 10, maximum: 18000, decimals: 2 },
  XCG: { regions: 'CW SX', presets: [13, 30, 60, 125, 300], minimum: 6, maximum: 11000, decimals: 2 },
  XOF: { regions: 'BF BJ CI GW ML NE SN TG', presets: [4000, 10000, 20000, 40000, 100000], minimum: 2000, maximum: 4000000, decimals: 0 },
  XPF: { regions: 'NC PF WF', presets: [750, 2000, 4000, 7500, 20000], minimum: 400, maximum: 730000, decimals: 0 },
  YER: { regions: 'YE', presets: [1500, 4000, 8000, 15000, 40000], minimum: 800, maximum: 990000, decimals: 2 },
  ZAR: { regions: 'ZA', presets: [50, 125, 250, 500, 1250], minimum: 35, maximum: 110000, decimals: 2 },
  ZMW: { regions: 'ZM', presets: [150, 300, 750, 1500, 3000], minimum: 75, maximum: 130000, decimals: 2 },
};

