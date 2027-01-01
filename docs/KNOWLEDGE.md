# th-vat-wht 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `th-vat-wht` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓泰國自由工作者與中小企業開立發票時，在手機上 1 秒算清 7% VAT 與預扣稅 WHT（3% 服務、5% 租賃、2% 廣告、1% 運輸）的實際入帳淨額（Net Payable）與開票總額（Invoice Total），避免把 WHT 誤算到含稅總額上。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`TH`)**：僅針對泰國（Thailand / `TH`）VAT 7% 與預扣稅 WHT 法規設計，公開清單標記 `data-region="TH"`。
- **語系規則（Beta 期）**：產品內文 UI 支援 `th`（泰文）與 `en`（英文），首選語系不支援時自動回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系並註明泰國地區。
- **雙導流按鈕分置**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 且僅放「？」彈窗底部；`#share` 依 R053 放「？」說明彈窗頂端，守住主頁極簡。
- **100% 本機試算＋明確免責**：零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Thailand freelancer/business invoice calculator: 7% VAT plus Withholding Tax (3% services, 5% rent, 2% advertising, 1% transport) net payable」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜WHT 基數鐵律｜依泰國《稅法典》（Revenue Code Section 3 Tredecim / ท.ป.4/2528），預扣稅永遠以**未含 VAT 的服務基數（Pre-VAT Base）**計算，絕不以含 VAT 總額乘以 WHT 稅率。｜即使在「含 VAT 總額反推（Incl. VAT）」模式，程式也先除以 `1.07` 還原 `Base`，再用 `Base × whtRate` 計扣繳額，並以純 SVG 比例條在介面直觀呈現。
- `2026-12-27`｜反推實拿淨額（Target Net）｜自由業常談好「實拿 ฿10,000 進銀行帳戶」，此時需解 `Net = Base × (1 + vatRate - whtRate)`。｜提供 `Target Net` 分頁讓使用者直接輸入目標實拿金額，自動反推應開票之未稅價、7% VAT、WHT 與含稅總額。
- `2026-12-27`｜離線封存與 `localStorage` 相容性｜`tools/history.mjs` 檢查封存單檔只允許 `localStorage.getItem/setItem/removeItem` 且禁用外部資源或未列白名單連結。｜狀態持久化僅用標準 `getItem/setItem` 包 `try/catch`，所有 SVG 與圖示皆零外部依賴。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜將「小數 2 位（士丹 Satang）/ 四捨五入整數泰銖」放進「？」設定區｜泰國 e-Tax 標準發票採 2 位小數，但部分接案客戶轉帳偏好整數；收入「？」保持主頁 80/20 克制。

### 🚫 故意不做／已否決方案
- 不在首版納入複雜多品項發票編輯器或 PDF 產生器（主痛點為 1 秒算清 VAT + WHT 實拿金額與貼上 LINE／Email 對帳，多品項可留待後續視需求評估）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

- 2026-12-28 · 泰國 VAT／WHT 淨額反推改用整數最小貨幣單位並查找鄰近解。7% 與 3% 設定下 0.08 無精確解，顯示實收 0.09 與 +0.01 尾差。另測 10000。 法規複查日依適用地區日曆判定，與法定失效日分開。
- 2027-01-01 · A 軌 `calculator-kit` v1.1.0 同位取代完成（`v002 · Beta`）：核心公式改由 `tools/calculator-kit/descriptor.json` 編譯之 `calc-kit.js`＋`calc-descriptor.js` 驅動。
  - **踩坑／修正**：舊版 `net` 反推以 `Math.round(target * 100 / (100 + v - w))` 作起點，遇到 `±1` 平手時會隨機偏上或偏下（如 `0.08 → 0.09` 偏上，但 `0.22 → 0.21`、`10000 rent → 9999.99` 偏下）；改用 `solve.monotoneLinear`（`nearest-prefer-above`）統一取最小誤差且平手優先 `>= target`（2,512 組三方對拍修正 33 處、0 退步）。
  - **法規複核**：查證 Royal Decree No. 807（2026-08-23 刊登 Royal Gazette）延長 7% VAT 至 `2027-09-30`，對齊 `docs/LAW-SPEC.md` 設 `reviewDue: 2027-09-01` 並同步泰文說明至 `30 กันยายน 2570`。
  - **儲存與封存踩坑**：`tools/history.mjs` 的 `fixedHTML` 嚴格檢查只允許 `localStorage.getItem/setItem/removeItem(` 呼叫，`stability-lint --strict` 又要求每處寫入都在 `try/catch` 內；因此在 `app.js` 傳給 `loadStateWithMigration` 的 adapter 需逐一用 `try/catch` 包住這三個方法且絕不傳入裸 `localStorage`。
