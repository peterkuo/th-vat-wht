# th-vat-wht 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes th-vat-wht`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區豁免（TH / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`TH`**（Thailand），公開清單 `webApps` 投遞標記為 `data-region="TH"`。
- **介面語系（Beta 期）**：依 `languages.md` 之「(A) 類硬地區限定 App」Beta 期原則，產品內文 UI 提供目標國母語（`th`）與英文（`en`），其餘首選語系自動回退至 `en`；公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用泰國（TH）。待轉正（移除 `Beta`）前再依規範補齊 18 語系 UI 與 5 角色黑盒假人驗貨。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕配置**：作品主頁連結 `#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 且僅置於「？」彈窗底部（`#feedback` 旁）；分享按鈕 `#share` 依 R053 置於「？」說明彈窗頂端，守住主頁極簡。
- **免責底線**：結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 年度官方常數來源（泰國國稅局 กรมสรรพากร 7% VAT 延長措施與 Section 3 Tredecim / ท.ป.4/2528 預扣稅率：運輸 1%、廣告 2%、服務／自由業 3%、租賃 5%，一律以未稅基數計算）。
