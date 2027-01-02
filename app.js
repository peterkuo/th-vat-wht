'use strict';

const el = id => document.getElementById(id);
const storageKey = STORAGE_KEYS.lang;
const stateKey = STORAGE_KEYS.stateV1;
const stateV2Key = STORAGE_KEYS.stateV2;
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  amount: 10000,
  inputMode: 'excl',
  vatEnabled: true,
  whtKey: 'services',
  rounding: 'satang'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  return loadStateWithMigration({
    getItem: key => { try { return localStorage.getItem(key); } catch { return null; } },
    setItem: (key, val) => { try { localStorage.setItem(key, val); } catch {} },
    removeItem: key => { try { localStorage.removeItem(key); } catch {} }
  }, DEFAULT_STATE);
}

function saveState() {
  try {
    const v2 = transformV1ToV2(state);
    if (isValidStateV2(v2)) {
      const existingV2Raw = localStorage.getItem(stateV2Key);
      let allowV2Write = true;
      if (existingV2Raw !== null) {
        try {
          const parsed = JSON.parse(existingV2Raw);
          if (parsed && typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > 2) {
            allowV2Write = false;
          }
        } catch {
          allowV2Write = false;
        }
      }
      if (allowV2Write) {
        localStorage.setItem(stateV2Key, JSON.stringify(v2));
      }
      const proj = projectV2ToV1(v2);
      if (proj.lossless) {
        localStorage.setItem(stateKey, JSON.stringify(proj.v1State));
      }
    }
  } catch {
    // Ignore storage quota or private browsing restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatTHB(amount, rounding = state.rounding) {
  const digits = rounding === 'int' ? 0 : 2;
  return '฿' + Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function formatPlain(amount, rounding = state.rounding) {
  const digits = rounding === 'int' ? 0 : 2;
  return Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function updateLawNotice() {
  const banner = el('lawWarning');
  banner.hidden = !needsLawReview();
  banner.textContent = currentLang() === 'en'
    ? 'Review due. Check the latest official guidance before using these estimates.'
    : 'ถึงเวลาทบทวนข้อมูล โปรดตรวจสอบประกาศล่าสุดของทางการก่อนใช้ผลคำนวณ';
  for (const node of document.querySelectorAll('.law-source')) {
    node.textContent = LAW_META.taxYear + ' · ' + LAW_META.authority;
    node.title = LAW_META.officialUrl;
  }
}
document.addEventListener('visibilitychange', updateLawNotice);
window.addEventListener('pageshow', updateLawNotice);

function translate() {
  updateLawNotice();
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'th-vat-wht', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderFlowBar(result) {
  const svg = el('flowSvg');
  if (!svg) return;
  const W = 640;
  const barX = 12;
  const barY = 14;
  const barW = W - 24;
  const barH = 26;
  const nodes = [];

  const total = result.invoiceTotal;
  if (total <= 0) {
    nodes.push(svgEl('rect', {
      x: barX, y: barY, width: barW, height: barH, rx: 6,
      fill: '#e2e0d5'
    }));
    nodes.push(svgEl('text', {
      x: W / 2, y: barY + 46, 'text-anchor': 'middle',
      fill: '#5b665e', 'font-size': 12
    }, '฿0.00'));
    svg.replaceChildren(...nodes);
    return;
  }

  const netPart = result.netOfBase;
  const whtPart = result.wht;
  const vatPart = result.vat;

  const wNet = (netPart / total) * barW;
  const wWht = (whtPart / total) * barW;
  const wVat = Math.max(0, barW - wNet - wWht);

  // Base bracket indicator beneath bar showing WHT is strictly inside pre-VAT Base
  const baseW = wNet + wWht;

  // Clip-like clean segments
  if (wNet > 0.5) {
    nodes.push(svgEl('rect', {
      x: barX, y: barY, width: wNet, height: barH, rx: 4,
      fill: '#2f5746'
    }));
  }
  if (wWht > 0.5) {
    nodes.push(svgEl('rect', {
      x: barX + wNet, y: barY, width: wWht, height: barH,
      fill: '#9a5b13'
    }));
  }
  if (wVat > 0.5) {
    nodes.push(svgEl('rect', {
      x: barX + wNet + wWht, y: barY, width: wVat, height: barH, rx: 4,
      fill: '#355c63'
    }));
  }

  // Bracket under Base (netOfBase + wht)
  if (baseW > 12) {
    const by = barY + barH + 8;
    nodes.push(svgEl('path', {
      d: `M${barX + 1} ${by - 3} V${by} H${(barX + baseW - 1).toFixed(1)} V${by - 3}`,
      fill: 'none', stroke: '#5b665e', 'stroke-width': 1.3
    }));
    const basePct = ((result.base / total) * 100).toFixed(1) + '%';
    nodes.push(svgEl('text', {
      x: barX + baseW / 2, y: by + 16,
      'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11.5, 'font-weight': 600
    }, `Base ${basePct} → ${formatTHB(result.base)}`));
  }

  // VAT percentage callout when VAT is enabled
  if (wVat > 14) {
    const vatPct = ((vatPart / total) * 100).toFixed(1) + '%';
    const vx = Math.min(W - 44, barX + baseW + wVat / 2);
    nodes.push(svgEl('text', {
      x: vx, y: barY + barH + 24,
      'text-anchor': 'middle', fill: '#355c63', 'font-size': 11.5, 'font-weight': 600
    }, `VAT ${vatPct}`));
  }

  svg.replaceChildren(...nodes);
}

function whtCategoryName(key, t) {
  if (key === 'services') return t.whtServices;
  if (key === 'rent') return t.whtRent;
  if (key === 'ads') return t.whtAds;
  if (key === 'transport') return t.whtTransport;
  return t.whtNone;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = calculateInvoice(state);
  state = result.config;

  const vatPct = Math.round(result.vatRate * 100);
  const whtPct = Math.round(result.whtRate * 100);

  // Hero card
  const pill = el('taxStatusPill');
  pill.dataset.vat = state.vatEnabled ? 'on' : 'off';
  pill.textContent = (state.vatEnabled ? t.statusBadgeVatWht : t.statusBadgeNoVat)
    .replace('{vat}', String(vatPct))
    .replace('{wht}', String(whtPct));

  const diff = el('netDifference');
  diff.hidden = state.inputMode !== 'net';
  diff.textContent = (currentLang() === 'th' ? 'เป้าหมาย ' : 'Target ') + formatTHB(state.amount, 'satang') +
    (currentLang() === 'th' ? ' · ผลต่างจากการปัดเศษ ' : ' · Rounding difference ') +
    (result.difference > 0 ? '+' : '') + formatTHB(result.difference, 'satang');
  el('netPayableValue').textContent = formatTHB(result.netPayable);
  el('heroBase').textContent = formatTHB(result.base);
  el('heroVat').textContent = '+' + formatTHB(result.vat);
  el('heroWht').textContent = (result.wht ? '−' : '') + formatTHB(result.wht);
  el('heroInvoiceTotal').textContent = formatTHB(result.invoiceTotal);

  // Input label per mode
  const amountLabelMap = {
    excl: t.amountLabelExcl,
    incl: t.amountLabelIncl,
    net: t.amountLabelNet
  };
  el('amountLabel').textContent = amountLabelMap[state.inputMode];

  // Segmented active states
  for (const btn of document.querySelectorAll('[data-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.inputMode));
  }
  for (const btn of document.querySelectorAll('button[data-vat]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.vat === '1') === state.vatEnabled));
  }
  for (const btn of document.querySelectorAll('[data-wht]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.wht === state.whtKey));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === state.amount));
  }
  for (const btn of document.querySelectorAll('[data-rounding]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.rounding === state.rounding));
  }

  // Sync numeric input without disturbing active typing
  const amtInput = el('amount');
  if (document.activeElement !== amtInput) {
    amtInput.value = String(state.amount);
  }

  // Breakdown grid
  el('bdBase').textContent = formatTHB(result.base);
  el('bdVatLabel').textContent = t.bdVat.replace('{rate}', String(vatPct));
  el('bdVat').textContent = formatTHB(result.vat);
  el('bdInvoice').textContent = formatTHB(result.invoiceTotal);
  el('bdWhtLabel').textContent = t.bdWht.replace('{rate}', String(whtPct));
  el('bdWht').textContent = (result.wht ? '−' : '') + formatTHB(result.wht);

  renderFlowBar(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, inputMode: btn.dataset.mode });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('button[data-vat]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, vatEnabled: btn.dataset.vat === '1' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-wht]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, whtKey: btn.dataset.wht });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, amount: Number(btn.dataset.preset) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-rounding]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, rounding: btn.dataset.rounding });
    saveState();
    render();
  };
}

function updateAmount(next) {
  state = normalizeConfig({ ...state, amount: next });
  saveState();
  render();
}

el('amountDown').onclick = () => updateAmount(Math.max(0, state.amount - 1000));
el('amountUp').onclick = () => updateAmount(state.amount + 1000);
el('amount').oninput = () => {
  const raw = el('amount').value;
  if (raw === '') {
    updateAmount(0);
    return;
  }
  const v = Number(raw);
  if (Number.isFinite(v) && v >= 0) updateAmount(v);
};
el('amount').onblur = () => { el('amount').value = String(state.amount); };

async function copyText(text, successMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? successMsg : failMsg);
    return ok;
  } catch {
    showToast(failMsg);
    return false;
  }
}

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateInvoice(state);
  const vatPct = Math.round(res.vatRate * 100);
  const whtPct = Math.round(res.whtRate * 100);
  const text = t.summaryTemplate
    .replace('{vatLabel}', state.vatEnabled ? t.vatYes : t.vatNo)
    .replaceAll('{whtRate}', String(whtPct))
    .replace('{whtCat}', whtCategoryName(state.whtKey, t))
    .replace('{vatRate}', String(vatPct))
    .replace('{base}', formatPlain(res.base))
    .replace('{vat}', formatPlain(res.vat))
    .replace('{invoice}', formatPlain(res.invoiceTotal))
    .replace('{wht}', formatPlain(res.wht))
    .replace('{net}', formatPlain(res.netPayable));
  await copyText(text + (el('netDifference').hidden ? '' : '\n' + el('netDifference').textContent), t.copied, t.copyFallback);
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyText(summary, t.shareCopied, t.shareFailed);
  };
}

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
