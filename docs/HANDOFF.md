# th-vat-wht 接手紀錄

## 專案定位與地區標記
- **產品名稱**：TH VAT 7% & WHT Invoice（中文：泰國 VAT 7% 與預扣稅 WHT；泰文：คำนวณ VAT 7% และหัก ณ ที่จ่าย）
- **Slug / 目標 Repo**：`th-vat-wht` / `peterkuo/th-vat-wht`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`data-region="TH"`**（Thailand）。
- **語系政策**：產品內文 UI 支援 `th` + `en`（首選語系不支援時自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用泰國（TH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，含完整 MIT License；`#share` 依 R053 置於「？」說明彈窗頂端，`#moreApps` 僅置於「？」彈窗底部。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-vat-wht --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-vat-wht
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成 `git init -b main` 與首版乾淨本機提交（`v001 · Beta`），尚未建倉或推送（依 GH 單線發布解耦規範，嚴禁個別開發對話卡冷卻）。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/th-vat-wht`，Public）、推送 `main`、啟用 GitHub Pages（`https://peterkuo.github.io/th-vat-wht/`）並投遞 `directory-queue`（標註 `data-region="TH"` 與 `Beta` 標籤）**。
- **Local 測試清單**：已執行 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add th-vat-wht "TH VAT 7% & WHT Invoice"` 登記至本機清單。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產生 180 / 192 / 512 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 正算／含稅反推／目標實拿反推／Non-VAT／5 種 WHT 稅率與整數進位單元測試、`th`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單與位置、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-vat-wht --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-vat-wht`（於 `concurrency-gate` 槽位保護下執行並立即釋放）：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`）：PASS（全按鈕 ≥ 44×44px、0 水平溢位、0 遮擋；驗證 `th`/`en` 切換、`Excl. VAT`/`Incl. VAT`/`Target Net` 三模式、5 種 WHT 切換、Reset+Undo、「？」彈窗 `#share`/`#moreApps`/`#feedback` 與小數進位切換、`file://offline.html` 運作正常、0 console/page errors）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026 泰國國稅局 กรมสรรพากร）：7% VAT（6.3% 增值稅 + 0.7% 地方稅，年營收逾 180 萬泰銖強制登記）、預扣稅 WHT 依《稅法典》第 3 Tredecim 條 / ท.ป.4/2528（服務／自由業 3%、租賃 5%、廣告 2%、運輸 1%），嚴格以**未含稅基數（Pre-VAT Base）**計算，並開立 50 ทวิ（ภ.ง.ด.3 / ภ.ง.ด.53）扣繳憑單。

## 已知限制與下一步
- 由 GH 發布員統一完成建倉、推送、Pages 啟用與公開清單收錄。
- 日後由 `Beta` 轉正式版前，依規範補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

- 2026-12-27 (v001): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 2026-12-28 · v001 Beta · TH 首發前修繕（待獨立複驗與 GH 發布員）

- 泰國 VAT／WHT 淨額反推改用整數最小貨幣單位並查找鄰近解。7% 與 3% 設定下 0.08 無精確解，顯示實收 0.09 與 +0.01 尾差。另測 10000。
- 語言選單移至說明，修正手機安全區、欄寬與桌機配置。年度資料見 calc.js 的 LAW_META，依 UTC+7 判斷複查日期，到期顯示黃條並保留試算。
- verify 與 regression 共 21 項通過，嚴格 lint 0 錯誤 0 警告，smoke 8/8。Edge 桌機 1280×800、手機 390×844 模擬與操作截圖評審 2.1 得 94/100，零 P0／P1。R203 見下。
- R105、R110、R099、R053、R203 通過。選淨收模式並輸入即算。狀態標籤不再切換稅率。P2 手機免扣繳鈕需下捲。
- 保留原始 docs/REVIEW.md 作為早期設計紀錄。維持雙語 Beta、公開名稱 18 語，僅本機交付，待同一提交獨立通過後由 GH 發布員處理。
