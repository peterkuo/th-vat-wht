/* Single-engine calc.js backed by calculator-kit (calc-kit.js + calc-descriptor.js).
 * Source of truth: tools/calculator-kit/descriptor.json.
 * Zero formula duplication; preserves legacy exports and adds non-destructive v1->v2 state migration.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ThVatWhtCalc = api;
  if (typeof module === 'undefined') {
    for (const [key, val] of Object.entries(api)) {
      root[key] = val;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('th-vat-wht: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  // Annual review is a maintenance checkpoint, not a statutory sunset.
  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    timeZone: DESC.LAW_META.timeZone
  });

  const DEFAULT_EVAL_DATE = '2026-10-01';
  const STORAGE_KEYS = Object.freeze({
    lang: 'th-vat-wht.language',
    stateV1: 'th-vat-wht.state.v1',
    stateV2: 'th-vat-wht.state.v2'
  });

  const VAT_RATE = Number(DESC.params.th2026.vatRatePct) / 100;
  const WHT_RATES = Object.freeze(Object.fromEntries(
    Object.entries(DESC.params.th2026.whtRatesPct).map(([k, v]) => [k, Number(v.pct) / 100])
  ));
  const INPUT_MODES = Object.freeze(['excl', 'incl', 'net']);
  const ROUNDING_MODES = Object.freeze(['satang', 'int']);
  const MAX_AMOUNT = Number(DESC.params.th2026.maxAmountMinor) / 100;

  function needsLawReview(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now).due;
  }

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

  function isValidStateV2(candidate) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
    if (candidate.schemaVersion !== 2) return false;
    if (!INPUT_MODES.includes(candidate.inputMode)) return false;
    if (typeof candidate.vatEnabled !== 'boolean') return false;
    if (!Object.hasOwn(WHT_RATES, candidate.whtKey)) return false;
    if (!ROUNDING_MODES.includes(candidate.rounding)) return false;
    if (typeof candidate.amountMinor !== 'string' || !/^\d+$/.test(candidate.amountMinor)) return false;
    const minor = BigInt(candidate.amountMinor);
    return minor >= 0n && minor <= BigInt(DESC.params.th2026.maxAmountMinor);
  }

  function transformV1ToV2(v1) {
    const cfg = normalizeConfig(v1 && typeof v1 === 'object' ? v1 : {});
    const minor = Math.round((cfg.amount + Number.EPSILON) * 100);
    return {
      schemaVersion: 2,
      amountMinor: String(Math.min(10000000000, Math.max(0, minor))),
      amount: cfg.amount,
      inputMode: cfg.inputMode,
      vatEnabled: cfg.vatEnabled,
      whtKey: cfg.whtKey,
      rounding: cfg.rounding
    };
  }

  function projectV2ToV1(v2) {
    if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
    const amt = typeof v2.amount === 'number' && Number.isFinite(v2.amount)
      ? clampAmount(v2.amount, Number(v2.amountMinor) / 100)
      : Number(v2.amountMinor) / 100;
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        amount: amt,
        inputMode: v2.inputMode,
        vatEnabled: v2.vatEnabled,
        whtKey: v2.whtKey,
        rounding: v2.rounding
      }
    };
  }

  function stateV2ToConfig(v2) {
    const proj = projectV2ToV1(v2);
    return proj.lossless ? normalizeConfig(proj.v1State) : normalizeConfig();
  }

  // Non-destructive state.v1 -> state.v2 reader/migrator (storage adapter injected by caller).
  function loadStateWithMigration(storage, fallbackConfig) {
    const fallback = normalizeConfig(fallbackConfig);
    if (!storage || typeof storage.getItem !== 'function') return fallback;

    let rawV2 = null;
    try { rawV2 = storage.getItem(STORAGE_KEYS.stateV2); } catch { return fallback; }
    if (rawV2 !== null) {
      try {
        const parsedV2 = JSON.parse(rawV2);
        if (parsedV2 && typeof parsedV2.schemaVersion === 'number' && parsedV2.schemaVersion > 2) {
          // Preserve unknown future schema untouched.
          return fallback;
        }
        if (isValidStateV2(parsedV2)) {
          return stateV2ToConfig(parsedV2);
        }
      } catch {
        // Corrupt v2 left untouched; fall back safely without overwriting.
      }
      return fallback;
    }

    let rawV1 = null;
    try { rawV1 = storage.getItem(STORAGE_KEYS.stateV1); } catch { return fallback; }
    if (rawV1 === null) return fallback;

    let parsedV1;
    try {
      parsedV1 = JSON.parse(rawV1);
      if (!parsedV1 || typeof parsedV1 !== 'object' || Array.isArray(parsedV1)) return fallback;
    } catch {
      return fallback;
    }

    const candidateV2 = transformV1ToV2(parsedV1);
    if (!isValidStateV2(candidateV2)) return fallback;
    try {
      if (storage.getItem(STORAGE_KEYS.stateV2) === null) {
        const serialized = JSON.stringify(candidateV2);
        storage.setItem(STORAGE_KEYS.stateV2, serialized);
        if (storage.getItem(STORAGE_KEYS.stateV2) === serialized) {
          return stateV2ToConfig(candidateV2);
        }
      }
    } catch {
      // Storage write failed; still return in-memory migrated state.
    }
    return stateV2ToConfig(candidateV2);
  }

  function evaluateExact(rawInput = {}, options = {}) {
    if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { actionsAllowed: false, errorField: 'amount', reason: 'invalid-input', snapshot: null };
    }
    const evalDate = options.evaluationDate !== undefined ? options.evaluationDate : DEFAULT_EVAL_DATE;
    return engine.evaluate(rawInput, { evaluationDate: evalDate, now: options.now });
  }

  function calculateInvoice(input = {}, options = {}) {
    const cfg = normalizeConfig(input);
    const amountStr = Math.min(MAX_AMOUNT, roundAmount(cfg.amount, 'satang')).toFixed(2);
    const res = evaluateExact({
      amount: amountStr,
      inputMode: cfg.inputMode,
      vatEnabled: cfg.vatEnabled,
      whtKey: cfg.whtKey,
      rounding: cfg.rounding
    }, options);
    if (!res.actionsAllowed || !res.snapshot) {
      throw new Error('th-vat-wht calculation failed: ' + (res.reason || 'invalid-calculation'));
    }
    const out = res.snapshot.outputs;
    return {
      config: cfg,
      difference: Number(out.differenceMinor) / 100,
      vatRate: Number(out.vatPct) / 100,
      whtRate: Number(out.whtPct) / 100,
      base: Number(out.baseMinor) / 100,
      vat: Number(out.vatMinor) / 100,
      invoiceTotal: Number(out.invoiceTotalMinor) / 100,
      wht: Number(out.whtMinor) / 100,
      netPayable: Number(out.netPayableMinor) / 100,
      netOfBase: Number(out.netOfBaseMinor) / 100,
      ruleSetId: res.snapshot.ruleSetId,
      engineVersion: res.snapshot.engineVersion
    };
  }

  return Object.freeze({
    LAW_META,
    DEFAULT_EVAL_DATE,
    STORAGE_KEYS,
    needsLawReview,
    VAT_RATE,
    WHT_RATES,
    INPUT_MODES,
    ROUNDING_MODES,
    MAX_AMOUNT,
    roundAmount,
    normalizeConfig,
    isValidStateV2,
    transformV1ToV2,
    projectV2ToV1,
    loadStateWithMigration,
    evaluateExact,
    calculateInvoice
  });
});
