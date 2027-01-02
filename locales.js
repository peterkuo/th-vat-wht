'use strict';

// (A)-class Thailand-specific app: UI supports Thai (th) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "TH VAT 7% & WHT",
    "regionBadge": "TH Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "heroLabel": "Net payable (bank transfer)",
    "invoiceTotalLabel": "Invoice total (Base + VAT)",
    "heroBaseLabel": "Base",
    "heroVatLabel": "+ VAT",
    "heroWhtLabel": "− WHT",
    "statusBadgeVatWht": "{vat}% VAT · {wht}% WHT",
    "statusBadgeNoVat": "Non-VAT · {wht}% WHT",
    "inputModeLabel": "Calculation mode",
    "modeExcl": "Excl. VAT",
    "modeExclSub": "From pre-VAT fee",
    "modeIncl": "Incl. VAT",
    "modeInclSub": "From total invoice",
    "modeNet": "Target Net",
    "modeNetSub": "Desired bank cash",
    "amountLabelExcl": "Service fee excl. VAT (THB)",
    "amountLabelIncl": "Invoice total incl. VAT (THB)",
    "amountLabelNet": "Target net cash received (THB)",
    "vatStatusLabel": "VAT registration",
    "vatYes": "VAT 7% Registered",
    "vatNo": "Non-VAT (0%)",
    "whtLabel": "Withholding Tax (WHT) category",
    "whtServices": "Services",
    "whtServicesSub": "Freelance / Consulting",
    "whtRent": "Rent",
    "whtRentSub": "Property / Equipment",
    "whtAds": "Advertising",
    "whtAdsSub": "Media / PR",
    "whtTransport": "Transport",
    "whtTransportSub": "Freight / Delivery",
    "whtNone": "No WHT",
    "whtNoneSub": "Goods / <฿1,000",
    "flowTitle": "Invoice breakdown (WHT applies to Base only)",
    "legendNet": "Net excl. VAT",
    "legendWht": "WHT (50 Tawi)",
    "legendVat": "VAT (RD)",
    "bdBase": "Service base (excl. VAT)",
    "bdVat": "VAT ({rate}%)",
    "bdInvoice": "Invoice total (incl. VAT)",
    "bdWht": "WHT deducted ({rate}%)",
    "copySummary": "Copy invoice breakdown",
    "reset": "Reset",
    "copied": "Invoice breakdown copied.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Thailand 2026–2027 Revenue Dept. rates: 7% VAT under Royal Decree No. 807, WHT on pre-VAT base). Not official tax, legal, or financial advice.",
    "roundingHeading": "Decimal Rounding",
    "roundingSatang": "2 decimals (Satang 0.01)",
    "roundingInt": "Nearest Baht (Whole ฿1)",
    "roundingNote": "Standard Thai e-Tax invoices use 2 decimals (satang). Choose whole Baht if your client rounds payment transfers.",
    "thRulesHeading": "Thailand VAT & WHT Rules (2026–2027)",
    "thRulesBody": "Under the Thai Revenue Code, Withholding Tax (1% transport, 2% advertising, 3% services, 5% rent) is always computed on the pre-VAT service base—never on the VAT-inclusive total. VAT remains 7% (6.3% + 0.7% local tax) through 30 September 2027; registration is mandatory above ฿1.8M/year. Juristic payers generally withhold WHT on payments ≥ ฿1,000 and issue a 50 Tawi certificate (P.N.D.3 / P.N.D.53).",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Built strictly for Thailand (TH) invoicing and tax estimation. Calculations run 100% locally in your browser with zero uploads and serve as estimation reference only — verify official filings and 50 Tawi amounts with your accountant or the Thai Revenue Department.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "TH Invoice Summary ({vatLabel} · WHT {whtRate}% {whtCat})\nService base (excl. VAT): ฿{base}\n+ VAT ({vatRate}%): ฿{vat}\nInvoice total: ฿{invoice}\n− WHT ({whtRate}% of base): ฿{wht}\nNet payable (bank transfer): ฿{net}"
  },
  "th": {
    "name": "ไทย",
    "appTitle": "คำนวณ VAT 7% และหัก ณ ที่จ่าย",
    "regionBadge": "เฉพาะไทย",
    "language": "ภาษา",
    "auto": "อัตโนมัติ",
    "help": "วิธีใช้และข้อกำหนด",
    "close": "ปิด",
    "share": "แชร์",
    "shareCopied": "คัดลอกลิงก์แล้ว",
    "shareFailed": "ไม่สามารถแชร์หรือคัดลอกลิงก์ได้",
    "heroLabel": "ยอดจ่ายสุทธิ (โอนเข้าบัญชี)",
    "invoiceTotalLabel": "ยอดรวมใบแจ้งหนี้ (รวม VAT)",
    "heroBaseLabel": "ก่อน VAT",
    "heroVatLabel": "+ VAT",
    "heroWhtLabel": "− หัก ณ ที่จ่าย",
    "statusBadgeVatWht": "VAT {vat}% · หัก {wht}%",
    "statusBadgeNoVat": "ไม่จด VAT · หัก {wht}%",
    "inputModeLabel": "โหมดการคำนวณ",
    "modeExcl": "ก่อน VAT",
    "modeExclSub": "กรอกราคาก่อน VAT",
    "modeIncl": "รวม VAT",
    "modeInclSub": "ถอดจากยอดรวมบิล",
    "modeNet": "รับสุทธิ",
    "modeNetSub": "ตั้งเป้ายอดเงินเข้าบัญชี",
    "amountLabelExcl": "มูลค่าบริการก่อน VAT (บาท)",
    "amountLabelIncl": "ยอดรวมใบแจ้งหนี้รวม VAT (บาท)",
    "amountLabelNet": "ยอดเงินสุทธิที่ต้องการรับ (บาท)",
    "vatStatusLabel": "สถานะภาษีมูลค่าเพิ่ม (VAT)",
    "vatYes": "จด VAT 7%",
    "vatNo": "ไม่จด VAT (0%)",
    "whtLabel": "ประเภทหัก ณ ที่จ่าย (ภ.ง.ด.3 / 53)",
    "whtServices": "ค่าบริการ",
    "whtServicesSub": "ฟรีแลนซ์ / จ้างทำของ",
    "whtRent": "ค่าเช่า",
    "whtRentSub": "อสังหาฯ / อุปกรณ์",
    "whtAds": "ค่าโฆษณา",
    "whtAdsSub": "สื่อ / ประชาสัมพันธ์",
    "whtTransport": "ค่าขนส่ง",
    "whtTransportSub": "ขนส่งสินค้า / โลจิสติกส์",
    "whtNone": "ไม่หัก",
    "whtNoneSub": "ซื้อสินค้า / ต่ำกว่า ฿1,000",
    "flowTitle": "สัดส่วนยอดเงิน (หัก ณ ที่จ่ายคิดจากฐานก่อน VAT เท่านั้น)",
    "legendNet": "สุทธิไม่รวม VAT",
    "legendWht": "หัก ณ ที่จ่าย (50 ทวิ)",
    "legendVat": "VAT (นำส่ง)",
    "bdBase": "มูลค่าก่อน VAT",
    "bdVat": "VAT ({rate}%)",
    "bdInvoice": "รวมใบแจ้งหนี้ (รวม VAT)",
    "bdWht": "หัก ณ ที่จ่าย ({rate}%)",
    "copySummary": "คัดลอกรายละเอียดบิล",
    "reset": "รีเซ็ต",
    "copied": "คัดลอกรายละเอียดใบแจ้งหนี้แล้ว",
    "copyFallback": "คัดลอกไม่สำเร็จ กรุณาเลือกข้อความบนหน้าจอเพื่อคัดลอก",
    "resetDone": "รีเซ็ตค่าเริ่มต้นแล้ว",
    "undo": "เลิกทำ",
    "disclaimerShort": "ใช้คำนวณประมาณการบนเครื่องเท่านั้น (อ้างอิงอัตราสรรพากรไทยปี 2569–2570: VAT 7% ตาม พ.ร.ฎ. ฉบับที่ 807, หัก ณ ที่จ่ายจากฐานก่อน VAT) ไม่ใช่คำปรึกษาทางภาษีหรือกฎหมายอย่างเป็นทางการ",
    "roundingHeading": "การปัดเศษทศนิยม",
    "roundingSatang": "ทศนิยม 2 ตำแหน่ง (สตางค์)",
    "roundingInt": "ปัดเป็นจำนวนเต็มบาท",
    "roundingNote": "ใบกำกับภาษี e-Tax มาตรฐานใช้ทศนิยม 2 ตำแหน่ง (สตางค์) เลือกจำนวนเต็มบาทหากคู่ค้าต้องการยอดโอนถ้วน",
    "thRulesHeading": "หลักเกณฑ์ VAT และหัก ณ ที่จ่ายของไทย (2569–2570)",
    "thRulesBody": "ตามประมวลรัษฎากร ภาษีหัก ณ ที่จ่าย (ค่าขนส่ง 1%, ค่าโฆษณา 2%, ค่าบริการ/จ้างทำของ 3%, ค่าเช่า 5%) คำนวณจากมูลค่าก่อน VAT เสมอ ไม่ใช่ยอดรวม VAT ส่วน VAT คงอัตรา 7% (6.3% + ภาษีท้องถิ่น 0.7%) ต่อเนื่องถึงวันที่ 30 กันยายน 2570 และต้องจดทะเบียนเมื่อรายได้เกิน 1.8 ล้านบาท/ปี นิติบุคคลผู้จ่ายเงินมักหัก ณ ที่จ่ายเมื่อยอดตั้งแต่ ฿1,000 ขึ้นไป และออกหนังสือรับรอง 50 ทวิ (ภ.ง.ด.3 / ภ.ง.ด.53)",
    "regionHeading": "พื้นที่ใช้งานและข้อจำกัดความรับผิดชอบ",
    "regionNotice": "ออกแบบมาสำหรับใบแจ้งหนี้และภาษีของประเทศไทย (TH) เท่านั้น การคำนวณทั้งหมดทำในเบราว์เซอร์บนเครื่องของคุณโดยไม่มีการส่งข้อมูลออกนอกเครื่อง ใช้เพื่อการประมาณการเบื้องต้นเท่านั้น โปรดตรวจสอบกับนักบัญชีหรือกรมสรรพากรก่อนยื่นแบบจริง",
    "pastTitle": "ประวัติเวอร์ชัน",
    "pastCurrent": "เวอร์ชันปัจจุบัน",
    "pastHint": "เปิดเวอร์ชันเก่าที่ไม่อัปเดตอัตโนมัติในแท็บใหม่โดยแยกการตั้งค่า หรือดาวน์โหลดไฟล์ HTML เวอร์ชันปัจจุบันจะไม่เปลี่ยนแปลง",
    "openPast": "เปิด",
    "savePast": "ดาวน์โหลด",
    "pastAll": "แสดงทุกเวอร์ชัน",
    "pastLoading": "กำลังโหลด…",
    "pastEmpty": "ไม่มีเวอร์ชันเก่าให้ใช้",
    "pastUnavailable": "ตรวจสอบการเชื่อมต่อแล้วเปิดประวัติเวอร์ชันอีกครั้ง",
    "installApple": "ใน Safari แตะแชร์ → เพิ่มไปยังหน้าจอโฮม → เพิ่ม",
    "installAndroid": "ใน Chrome ให้เปิดเมนู ⋮ เลือกติดตั้งหรือเพิ่มลงในหน้าจอหลัก แล้วทำตามคำแนะนำ",
    "download": "ดาวน์โหลด HTML สำหรับใช้ออฟไลน์",
    "browserUpdates": "เบราว์เซอร์จะตรวจสอบการอัปเดตทุกครั้งที่เปิด",
    "updates": "หากต้องการอัปเดตแอปที่ติดตั้ง ให้เลือก “ตรวจสอบและติดตั้งการอัปเดต” เวอร์ชันใหม่จะมีผลเมื่อเปิดครั้งถัดไป",
    "downloadHelp": "บันทึกเวอร์ชันปัจจุบันเป็นไฟล์ HTML สำหรับใช้ออฟไลน์ การดาวน์โหลดจะไม่อัปเดตแอปที่ติดตั้งไว้ โปรดดาวน์โหลดใหม่อีกครั้งหลังอัปเดต",
    "fixedVersion": "ไฟล์ HTML จะไม่อัปเดตอัตโนมัติแม้เชื่อมต่ออินเทอร์เน็ต หากต้องการเวอร์ชันใหม่โปรดดาวน์โหลดอีกครั้ง",
    "author": "TaiOne ออกเสียงคล้ายคำว่า Taiwan หากเครื่องมือเล็กๆ เหล่านี้ช่วยให้คุณสะดวกขึ้น หวังว่าจะทำให้คุณหลงรักไต้หวันเพิ่มขึ้นอีกนิด",
    "moreApps": "แอปอื่น ๆ ของ TaiOne ↗",
    "moreAppsAria": "แอปอื่น ๆ ของ TaiOne (เปิดในแท็บใหม่)",
    "feedback": "แจ้งปัญหา / เสนอแนะ / ขอแอปใหม่",
    "checkUpdate": "ตรวจสอบและติดตั้งการอัปเดต",
    "checking": "กำลังตรวจสอบ…",
    "latest": "เป็นเวอร์ชันล่าสุดแล้ว",
    "updated": "เวอร์ชันใหม่จะถูกใช้งานในครั้งถัดไปที่คุณเปิดแอป",
    "updateFailed": "อัปเดตไม่สำเร็จ โปรดตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง",
    "summaryTemplate": "สรุปใบแจ้งหนี้ ({vatLabel} · หัก ณ ที่จ่าย {whtRate}% {whtCat})\nมูลค่าก่อน VAT: ฿{base}\n+ VAT ({vatRate}%): ฿{vat}\nรวมใบแจ้งหนี้: ฿{invoice}\n− หัก ณ ที่จ่าย ({whtRate}% ของฐาน): ฿{wht}\nยอดโอนสุทธิ: ฿{net}"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
