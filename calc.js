'use strict';

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'TH',
  taxYear: 2026,
  effectiveFrom: '2026-10-01',
  reviewDue: '2026-12-31',
  authority: "Thai Cabinet · VAT 7%",
  officialUrl: 'https://www.thaigov.go.th/th/news/166956'
});

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7, including at the year boundary.
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10) > LAW_META.reviewDue;
}

// Thailand VAT 7% & Withholding Tax (WHT) calculation engine (2025-2026 Revenue Department rules).
// WHT is always calculated on the pre-VAT base amount, never on the VAT-inclusive total.
const VAT_RATE = 0.07;

const WHT_RATES = Object.freeze({
  services: 0.03,
  rent: 0.05,
  ads: 0.02,
  transport: 0.01,
  none: 0
});

const INPUT_MODES = Object.freeze(['excl', 'incl', 'net']);
const ROUNDING_MODES = Object.freeze(['satang', 'int']);
const MAX_AMOUNT = 100000000;

function clampAmount(val, fallback = 10000) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_AMOUNT, Math.max(0, n));
}

function roundAmount(val, rounding = 'satang') {
  if (!Number.isFinite(val)) return 0;
  if (rounding === 'int') return Math.round(val);
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

function normalizeConfig(input = {}) {
  const amount = clampAmount(input.amount, 10000);
  const inputMode = INPUT_MODES.includes(input.inputMode) ? input.inputMode : 'excl';
  const vatEnabled = typeof input.vatEnabled === 'boolean' ? input.vatEnabled : true;
  const whtKey = Object.hasOwn(WHT_RATES, input.whtKey) ? input.whtKey : 'services';
  const rounding = ROUNDING_MODES.includes(input.rounding) ? input.rounding : 'satang';
  return { amount, inputMode, vatEnabled, whtKey, rounding };
}

function calculateInvoice(input = {}) {
  const cfg = normalizeConfig(input);
  const vatRate = cfg.vatEnabled ? VAT_RATE : 0;
  const whtRate = WHT_RATES[cfg.whtKey];

  // Calculate all line items in integer satang (or whole baht).
  const scale = cfg.rounding === 'int' ? 1 : 100;
  const target = Math.round(cfg.amount * scale);
  const v = Math.round(vatRate * 100);
  const w = Math.round(whtRate * 100);
  const tax = (value, rate) => Math.round(value * rate / 100);
  const net = value => value + tax(value, v) - tax(value, w);
  let units = target;
  if (cfg.inputMode === 'incl') units = Math.round(target * 100 / (100 + v));
  if (cfg.inputMode === 'net') {
    // Each rounded tax differs from its exact value by <= half a unit.
    const center = Math.round(target * 100 / (100 + v - w));
    units = center;
    for (let delta = 1; delta <= 2; delta++) {
      for (const candidate of [center - delta, center + delta]) {
        if (candidate >= 0 && Math.abs(net(candidate) - target) < Math.abs(net(units) - target)) units = candidate;
      }
    }
  }
  const vatUnits = cfg.inputMode === 'incl' ? target - units : tax(units, v);
  const withheld = tax(units, w);
  const base = units / scale;
  const vat = vatUnits / scale;
  const invoiceTotal = (units + vatUnits) / scale;
  const wht = withheld / scale;
  const netPayable = (units + vatUnits - withheld) / scale;
  const netOfBase = (units - withheld) / scale;
  return {
    config: cfg,
    difference: roundAmount(netPayable - cfg.amount, 'satang'),
    vatRate,
    whtRate,
    base,
    vat,
    invoiceTotal,
    wht,
    netPayable,
    netOfBase
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META, needsLawReview,
    VAT_RATE,
    WHT_RATES,
    INPUT_MODES,
    ROUNDING_MODES,
    MAX_AMOUNT,
    roundAmount,
    normalizeConfig,
    calculateInvoice
  };
}
