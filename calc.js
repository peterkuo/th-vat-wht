'use strict';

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

  let base = 0;
  let vat = 0;
  let invoiceTotal = 0;

  if (cfg.inputMode === 'excl') {
    base = roundAmount(cfg.amount, cfg.rounding);
    vat = roundAmount(base * vatRate, cfg.rounding);
    invoiceTotal = roundAmount(base + vat, cfg.rounding);
  } else if (cfg.inputMode === 'incl') {
    invoiceTotal = roundAmount(cfg.amount, cfg.rounding);
    base = vatRate > 0 ? roundAmount(invoiceTotal / (1 + vatRate), cfg.rounding) : invoiceTotal;
    vat = vatRate > 0 ? roundAmount(invoiceTotal - base, cfg.rounding) : 0;
  } else {
    // Target net received in bank: Net = Base * (1 + vatRate - whtRate)
    const denom = 1 + vatRate - whtRate;
    base = roundAmount(cfg.amount / denom, cfg.rounding);
    vat = roundAmount(base * vatRate, cfg.rounding);
    invoiceTotal = roundAmount(base + vat, cfg.rounding);
  }

  const wht = roundAmount(base * whtRate, cfg.rounding);
  const netPayable = roundAmount(invoiceTotal - wht, cfg.rounding);
  const netOfBase = Math.max(0, roundAmount(base - wht, cfg.rounding));

  return {
    config: cfg,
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
