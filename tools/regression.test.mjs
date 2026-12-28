import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const calc = createRequire(import.meta.url)('../calc.js');
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('local day after the review deadline displays a non-blocking reminder', () => {
  const { LAW_META, needsLawReview } = calc;
  const end = Date.parse(LAW_META.reviewDue + 'T23:59:59.999+07:00');
  assert.equal(needsLawReview(new Date(end)), false);
  assert.equal(needsLawReview(new Date(end + 1)), true);
  assert.equal(LAW_META.region, 'TH');
  assert.match(page, /id="lawWarning" role="status" hidden/);
  assert.match(page, /<dialog[^>]*>[\s\S]*id="language"/);
});

test('net mode chooses the nearest attainable net and reports any residual', () => {
  for (const cents of [7,8,9,1000000,...Array.from({length: 300}, (_,i) => i)]) {
    const r = calc.calculateInvoice({inputMode: 'net', amount: cents/100});
    const base = Math.round(r.base * 100);
    for (let x = Math.max(0,base-3); x <= base+3; x++) {
      assert.ok(Math.abs(Math.round(r.difference * 100)) <= Math.abs(x+Math.round(x*7/100)-Math.round(x*3/100)-cents));
    }
  }
});
