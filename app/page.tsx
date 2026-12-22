<!DOCTYPE html>
<html lang="ur" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ظفر ٹیلر — پرچی</title>
  <style>
    @page { size: A4; margin: 10mm; }
    * {
      box-sizing: border-box;
      font-family: "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", Arial, sans-serif;
    }
    body {
      margin: 0;
      padding: 12px;
      background: #f1f5f9;
      color: #111;
    }
    /* موبائل اور لیپ ٹاپ دونوں پر پرچی کی اصل شکل برقرار رکھنے کے لیے */
    .slip-scroll {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .slip {
      width: 760px;
      min-width: 760px;
      margin: 0 auto;
      background: #fff;
      border: 2px solid #222;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.08);
    }
    .hdr {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-bottom: 2px solid #222;
    }
    .hdr-col { padding: 8px 12px; }
    .hdr-col:first-child { border-left: 2px solid #222; }
    .line-row {
      display: flex;
      align-items: baseline;
      gap: 8px;
      min-height: 32px;
      font-size: 14px;
    }
    .lbl {
      min-width: 92px;
      font-weight: 700;
      white-space: nowrap;
    }
    .val {
      flex: 1;
      border-bottom: 1.5px solid #222;
      min-height: 22px;
      padding: 0 6px 2px;
      outline: none;
    }
    .body {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      border-bottom: 2px solid #222;
    }
    .left-col {
      border-left: 2px dotted #222;
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .brand-kandha-row {
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .brand-box {
      background: #222;
      color: #fff;
      padding: 3px 14px;
      border-radius: 6px;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.3;
    }
    .note-wrap {
      position: relative;
      border: 1.5px solid #222;
      border-radius: 6px;
      min-height: 132px;
      padding: 8px 8px 36px;
      font-size: 13px;
      margin-bottom: 8px;
    }
    .note-text {
      outline: none;
      min-height: 84px;
    }
    .mic-btn {
      position: absolute;
      left: 8px;
      bottom: 6px;
      border: 1px solid #222;
      background: #f8fafc;
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 12px;
      cursor: pointer;
    }
    .right-col {
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .sep-dotted {
      border-top: 2px dashed #222;
      margin: 6px 0;
    }
    .ftr {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      font-size: 14px;
      font-weight: 700;
    }
    .ftr div {
      padding: 8px 12px;
      border-left: 2px solid #222;
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }
    .ftr div:last-child { border-left: 0; }
    .ftr-val {
      outline: none;
      min-width: 50px;
      text-align: left;
    }

    /* ٹاپ ایکشن بار (صرف اسکرین پر، پرنٹ میں غائب) */
    .actions {
      max-width: 760px;
      margin: 0 auto 10px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .print-btn {
      border: 0;
      background: #0f294a;
      color: #fff;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }

    /* موبائل پر پورے پیج کو اسکرول کرنے کے بجائے ہلکا زوم فٹ */
    @media (max-width: 780px) {
      body { padding: 6px; }
    }

    /* پرنٹ / PDF موڈ */
    @media print {
      body {
        margin: 0;
        padding: 0;
        background: #fff;
      }
      .actions, .mic-btn {
        display: none !important;
      }
      .slip-scroll {
        overflow: visible;
      }
      .slip {
        width: 100%;
        min-width: 0;
        box-shadow: none;
        border-radius: 14px;
      }
      .note-wrap {
        padding-bottom: 8px;
      }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button type="button" class="print-btn" onclick="window.print()">پرنٹ / PDF محفوظ کریں</button>
  </div>

  <div class="slip-scroll">
    <div class="slip">
      <!-- ہیڈر -->
      <div class="hdr">
        <div class="hdr-col">
          <div class="line-row"><span class="lbl">بکنگ نمبر</span><span class="val" contenteditable="true">14027</span></div>
          <div class="line-row"><span class="lbl">نام</span><span class="val" contenteditable="true">گل زیب خان</span></div>
        </div>
        <div class="hdr-col">
          <div class="line-row"><span class="lbl">تاریخ</span><span class="val" contenteditable="true">21/12/26</span></div>
          <div class="line-row"><span class="lbl">موبائل نمبر</span><span class="val" contenteditable="true">03435844168</span></div>
        </div>
      </div>

      <!-- باڈی -->
      <div class="body">
        <!-- بایاں کالم -->
        <div class="left-col">
          <div>
            <div class="brand-kandha-row">
              <div class="brand-box">ظفر ٹیلر</div>
              <div class="line-row"><span class="lbl" style="min-width:58px;">کندھا</span><span class="val" contenteditable="true">12</span></div>
            </div>

            <div class="note-wrap">
              <div id="noteText" class="note-text" contenteditable="true">نوٹ: مجھے یہاں کف والے بٹن چاہئیں</div>
              <button type="button" class="mic-btn" id="micBtn">🎤 مائیک</button>
            </div>
          </div>

          <div>
            <div class="sep-dotted"></div>
            <div class="line-row"><span class="lbl">شلوار گھیرا</span><span class="val" contenteditable="true">18</span></div>
            <div class="line-row"><span class="lbl">کف چوڑائی</span><span class="val" contenteditable="true">17</span></div>
            <div class="line-row"><span class="lbl">پٹی چوڑائی</span><span class="val" contenteditable="true">15</span></div>
            <div class="line-row"><span class="lbl">سامنے پاکٹ</span><span class="val" contenteditable="true">0</span></div>
            <div class="line-row"><span class="lbl">سائیڈ پاکٹ</span><span class="val" contenteditable="true">2</span></div>
          </div>
        </div>

        <!-- دایاں کالم -->
        <div class="right-col">
          <div>
            <div class="line-row"><span class="lbl">سوٹ</span><span class="val" contenteditable="true">1</span></div>
            <div class="line-row"><span class="lbl">ڈیلیوری ڈیٹ</span><span class="val" contenteditable="true">30/12/2026</span></div>
            <div class="line-row"><span class="lbl">لمبائی قمیض</span><span class="val" contenteditable="true">42</span></div>
            <div class="line-row"><span class="lbl">بازو</span><span class="val" contenteditable="true">24.50</span></div>
            <div class="line-row"><span class="lbl">تیرہ</span><span class="val" contenteditable="true">15</span></div>
            <div class="line-row"><span class="lbl">گلا</span><span class="val" contenteditable="true">15</span></div>
            <div class="line-row"><span class="lbl">چھاتی</span><span class="val" contenteditable="true">28</span></div>
            <div class="line-row"><span class="lbl">کمر</span><span class="val" contenteditable="true">35</span></div>
            <div class="line-row"><span class="lbl">گھیرا</span><span class="val" contenteditable="true">17</span></div>
            <div class="line-row"><span class="lbl">بین</span><span class="val" contenteditable="true">15</span></div>
          </div>

          <div>
            <div class="sep-dotted"></div>
            <div class="line-row"><span class="lbl">شلوار لمبائی</span><span class="val" contenteditable="true">39</span></div>
            <div class="line-row"><span class="lbl">پانچہ</span><span class="val" contenteditable="true">12</span></div>
            <div class="line-row"><span class="lbl">شلوار پاکٹ</span><span class="val" contenteditable="true">1</span></div>
          </div>
        </div>
      </div>

      <!-- فوٹر -->
      <div class="ftr">
        <div><span>ٹوٹل بل</span><span class="ftr-val" contenteditable="true">3000</span></div>
        <div><span>ریسیو رقم</span><span class="ftr-val" contenteditable="true">1500</span></div>
        <div><span>بقایا بیلنس</span><span class="ftr-val" contenteditable="true">1500</span></div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      var btn = document.getElementById('micBtn');
      var box = document.getElementById('noteText');
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!btn || !box) return;
      btn.addEventListener('click', function () {
        if (!SR) return;
        var rec = new SR();
        rec.lang = 'ur-PK';
        rec.onresult = function (e) {
          var t = e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
          if (t) box.textContent = 'نوٹ: ' + t;
        };
        rec.start();
      });
    })();
  </script>
</body>
</html>
