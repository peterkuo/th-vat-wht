# LAW-SPEC: Thailand 7% VAT & Withholding Tax (WHT 1%/2%/3%/5%) (`th-vat-wht`)

## 1. Metadata & Effective Window
- **App Slug**: `th-vat-wht`
- **Jurisdiction**: Thailand (TH — The Revenue Department)
- **Statute / Scheme**: Revenue Code & Royal Decree No. 807 (7% VAT Extended through 2027-09-30; THB 1.8M Registration Threshold) & Domestic Withholding Tax (1% Transport / 2% Advertising / 3% Services / 5% Rent on Pre-VAT Base)
- **Active Law Window**: `2026-01-01` to `2027-09-30`
- **Review Due (`reviewDue`)**: `2027-09-01`
- **Currency & Rounding**: THB (฿); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | The Revenue Department of Thailand (RD) | Value Added Tax (VAT — 7% Reduced Rate & THB 1.8M Turnover Threshold) | https://www.rd.go.th/english/6043.html |
| S2 | The Revenue Department of Thailand (RD) | Withholding Tax (PND 3 / PND 53 — 1% Transport, 2% Advertising, 3% Services, 5% Rent on Pre-VAT Base) | https://www.rd.go.th/english/6044.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `amountThb` | number | `>= 0` | `100000` | Invoice amount in THB (either pre-VAT net or VAT-inclusive gross). |
| `isVatInclusive` | boolean | `true` \| `false` | `false` | Whether `amountThb` includes 7% VAT (`net = gross / 1.07`). |
| `whtRatePct` | number | `0` \| `1` \| `2` \| `3` \| `5` | `3` | Statutory WHT rate (`1%` transport, `2%` advertising, `3%` services/prof fees, `5%` rent; applies to single payment `>= THB 1,000`). |

### 3.2 Core Statutory Rules (RD Thailand, S1, S2)
1. **7% VAT**: `vat = round2(net * 0.07)`; `gross = round2(net + vat)`.
2. **WHT Base**: Always calculated on the **pre-VAT net amount** (`wht = round2(net * (whtRatePct / 100))`), NEVER on the VAT-inclusive gross.
3. **Net Cash Payable**: `netCashPayable = round2(gross - wht)`.

### 3.3 Exact Calculation Algorithm
```text
if isVatInclusive:
  net = round2(amountThb / 1.07)
  vat = round2(amountThb - net)
  gross = round2(amountThb)
else:
  net = round2(amountThb)
  vat = round2(net * 0.07)
  gross = round2(net + vat)
wht = round2(net * (whtRatePct / 100))
netCashPayable = round2(gross - wht)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Exclusive Net THB 100,000, 7% VAT, 3% Service WHT -> VAT 7k, Gross 107k, WHT 3k, Net Cash 104k)**: `amountThb=100000, isVatInclusive=false, whtRatePct=3, net=100000, vat=7000, gross=107000, wht=3000, netCashPayable=104000` (S1, S2).
2. **Case 2 (Exclusive Net THB 100,000, 7% VAT, 5% Rent WHT -> VAT 7k, Gross 107k, WHT 5k, Net Cash 102k)**: `amountThb=100000, isVatInclusive=false, whtRatePct=5, net=100000, vat=7000, gross=107000, wht=5000, netCashPayable=102000` (S2).
3. **Case 3 (Exclusive Net THB 100,000, 7% VAT, 1% Transport WHT -> VAT 7k, WHT 1k, Net Cash 106k)**: `amountThb=100000, isVatInclusive=false, whtRatePct=1, net=100000, vat=7000, gross=107000, wht=1000, netCashPayable=106000` (S2).
4. **Case 4 (Exclusive Net THB 100,000, 7% VAT, 2% Advertising WHT -> VAT 7k, WHT 2k, Net Cash 105k)**: `amountThb=100000, isVatInclusive=false, whtRatePct=2, net=100000, vat=7000, gross=107000, wht=2000, netCashPayable=105000` (S2).
5. **Case 5 (Inclusive Gross THB 107,000, 7% VAT, 3% Service WHT -> Net 100k, VAT 7k, WHT 3k, Net Cash 104k)**: `amountThb=107000, isVatInclusive=true, whtRatePct=3, net=100000, vat=7000, gross=107000, wht=3000, netCashPayable=104000` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Thailand 7% VAT (Royal Decree No. 807) and 1%/2%/3%/5% WHT on pre-VAT base across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B13 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched 7% VAT, 1%/2%/3%/5% WHT on pre-VAT base, satang rounding, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
