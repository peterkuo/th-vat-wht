# TH VAT 7% & WHT Invoice (`th-vat-wht`)

**Live App (planned)**: https://peterkuo.github.io/th-vat-wht/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable invoice calculator for freelancers and businesses in Thailand (`TH` region only). Computes **7% VAT** and **Withholding Tax (WHT / ภาษีหัก ณ ที่จ่าย)** across standard Thai Revenue Department rates (**3% services**, **5% rent**, **2% advertising**, **1% transport**, **0% exempt**) in forward, VAT-inclusive, and target-net gross-up modes.

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Models 2025–2026 Thai Revenue Department rules: 7% VAT (6.3% VAT + 0.7% municipal tax) and WHT computed strictly on the pre-VAT service base (Section 3 Tredecim / ท.ป.4/2528). Confirm official filings and 50 Tawi certificates (P.N.D.3 / P.N.D.53) with your accountant or the Thai Revenue Department.

## Features

- **Three Calculation Modes**:
  - **Excl. VAT**: Start from pre-VAT service fee to calculate +7% VAT, −WHT, invoice total, and net bank transfer.
  - **Incl. VAT**: Extract the pre-VAT base, 7% VAT, WHT (strictly on base), and net payable from a VAT-inclusive invoice total.
  - **Target Net**: Gross-up from your desired net cash received in bank (`Base = TargetNet / (1 + VAT - WHT)`).
- **VAT Registration Toggle**: Switch between **VAT 7% Registered** and **Non-VAT (0%)** (mandatory above ฿1.8M/year revenue).
- **Thai WHT Categories**: One-tap selection for **3% Services**, **5% Rent**, **2% Advertising**, **1% Transport**, and **0% No WHT**.
- **Visual Breakdown & One-Tap Copy**: Inline SVG proportion bar proving WHT applies only to pre-VAT Base, plus one-tap invoice summary copy and optional satang (`0.01`) vs. whole-Baht rounding inside Help (`?`).
- **100% Local & Offline**: All amounts and preferences stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Thai (`th`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`TH`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/th-vat-wht/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
