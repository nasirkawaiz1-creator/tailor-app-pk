'use client';

import React, { useRef, useState } from 'react';

interface SpeechEventLike {
  results?: { [index: number]: { [index: number]: { transcript?: string } } };
}

interface SpeechRecognitionLike {
  lang: string;
  onresult: ((e: SpeechEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
}

export default function ZafarTailorSlipPage() {
  const noteRef = useRef<HTMLDivElement | null>(null);
  const [listening, setListening] = useState(false);

  const handleMic = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR || !noteRef.current) return;

    const rec = new SR();
    rec.lang = 'ur-PK';
    setListening(true);
    rec.onresult = (e: SpeechEventLike) => {
      const t = e.results?.[0]?.[0]?.transcript || '';
      if (t && noteRef.current) {
        noteRef.current.textContent = `نوٹ: ${t}`;
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
  };

  return (
    <div dir="rtl" className="slip-page">
      <style>{`
        @page { size: A4; margin: 10mm; }
        .slip-page {
          min-height: 100vh;
          padding: 12px;
          background: #f1f5f9;
          color: #111;
          font-family: "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", Arial, sans-serif;
        }
        .actions {
          max-width: 760px;
          margin: 0 auto 10px;
          display: flex;
          justify-content: flex-end;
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
        .lbl { min-width: 92px; font-weight: 700; white-space: nowrap; }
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
        .note-text { outline: none; min-height: 84px; }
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
        .sep-dotted { border-top: 2px dashed #222; margin: 6px 0; }
        .ftr {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          font-size: 14px;
          font-weight: 700;
        }
        .ftr > div {
          padding: 8px 12px;
          border-left: 2px solid #222;
          display: flex;
          justify-content: space-between;
          gap: 8px;
        }
        .ftr > div:last-child { border-left: 0; }
        .ftr-val { outline: none; min-width: 50px; text-align: left; }
        @media (max-width: 780px) {
          .slip-page { padding: 6px; }
        }
        @media print {
          .slip-page { padding: 0; background: #fff; min-height: auto; }
          .actions, .mic-btn { display: none !important; }
          .slip-scroll { overflow: visible; }
          .slip { width: 100%; min-width: 0; box-shadow: none; border-radius: 14px; }
          .note-wrap { padding-bottom: 8px; }
        }
      `}</style>

      <div className="actions">
        <button type="button" className="print-btn" onClick={() => window.print()}>
          پرنٹ / PDF محفوظ کریں
        </button>
      </div>

      <div className="slip-scroll">
        <div className="slip">
          <div className="hdr">
            <div className="hdr-col">
              <div className="line-row"><span className="lbl">بکنگ نمبر</span><span className="val" contentEditable suppressContentEditableWarning>14027</span></div>
              <div className="line-row"><span className="lbl">نام</span><span className="val" contentEditable suppressContentEditableWarning>گل زیب خان</span></div>
            </div>
            <div className="hdr-col">
              <div className="line-row"><span className="lbl">تاریخ</span><span className="val" contentEditable suppressContentEditableWarning>21/12/26</span></div>
              <div className="line-row"><span className="lbl">موبائل نمبر</span><span className="val" contentEditable suppressContentEditableWarning>03435844168</span></div>
            </div>
          </div>

          <div className="body">
            <div className="left-col">
              <div>
                <div className="brand-kandha-row">
                  <div className="brand-box">ظفر ٹیلر</div>
                  <div className="line-row"><span className="lbl" style={{ minWidth: 58 }}>کندھا</span><span className="val" contentEditable suppressContentEditableWarning>12</span></div>
                </div>
                <div className="note-wrap">
                  <div ref={noteRef} className="note-text" contentEditable suppressContentEditableWarning>
                    نوٹ: مجھے یہاں کف والے بٹن چاہئیں
                  </div>
                  <button type="button" className="mic-btn" onClick={handleMic}>
                    {listening ? '🎙️ سن رہا ہے...' : '🎤 مائیک'}
                  </button>
                </div>
              </div>
              <div>
                <div className="sep-dotted" />
                <div className="line-row"><span className="lbl">شلوار گھیرا</span><span className="val" contentEditable suppressContentEditableWarning>18</span></div>
                <div className="line-row"><span className="lbl">کف چوڑائی</span><span className="val" contentEditable suppressContentEditableWarning>17</span></div>
                <div className="line-row"><span className="lbl">پٹی چوڑائی</span><span className="val" contentEditable suppressContentEditableWarning>15</span></div>
                <div className="line-row"><span className="lbl">سامنے پاکٹ</span><span className="val" contentEditable suppressContentEditableWarning>0</span></div>
                <div className="line-row"><span className="lbl">سائیڈ پاکٹ</span><span className="val" contentEditable suppressContentEditableWarning>2</span></div>
              </div>
            </div>

            <div className="right-col">
              <div>
                <div className="line-row"><span className="lbl">سوٹ</span><span className="val" contentEditable suppressContentEditableWarning>1</span></div>
                <div className="line-row"><span className="lbl">ڈیلیوری ڈیٹ</span><span className="val" contentEditable suppressContentEditableWarning>30/12/2026</span></div>
                <div className="line-row"><span className="lbl">لمبائی قمیض</span><span className="val" contentEditable suppressContentEditableWarning>42</span></div>
                <div className="line-row"><span className="lbl">بازو</span><span className="val" contentEditable suppressContentEditableWarning>24.50</span></div>
                <div className="line-row"><span className="lbl">تیرہ</span><span className="val" contentEditable suppressContentEditableWarning>15</span></div>
                <div className="line-row"><span className="lbl">گلا</span><span className="val" contentEditable suppressContentEditableWarning>15</span></div>
                <div className="line-row"><span className="lbl">چھاتی</span><span className="val" contentEditable suppressContentEditableWarning>28</span></div>
                <div className="line-row"><span className="lbl">کمر</span><span className="val" contentEditable suppressContentEditableWarning>35</span></div>
                <div className="line-row"><span className="lbl">گھیرا</span><span className="val" contentEditable suppressContentEditableWarning>17</span></div>
                <div className="line-row"><span className="lbl">بین</span><span className="val" contentEditable suppressContentEditableWarning>15</span></div>
              </div>
              <div>
                <div className="sep-dotted" />
                <div className="line-row"><span className="lbl">شلوار لمبائی</span><span className="val" contentEditable suppressContentEditableWarning>39</span></div>
                <div className="line-row"><span className="lbl">پانچہ</span><span className="val" contentEditable suppressContentEditableWarning>12</span></div>
                <div className="line-row"><span className="lbl">شلوار پاکٹ</span><span className="val" contentEditable suppressContentEditableWarning>1</span></div>
              </div>
            </div>
          </div>

          <div className="ftr">
            <div><span>ٹوٹل بل</span><span className="ftr-val" contentEditable suppressContentEditableWarning>3000</span></div>
            <div><span>ریسیو رقم</span><span className="ftr-val" contentEditable suppressContentEditableWarning>1500</span></div>
            <div><span>بقایا بیلنس</span><span className="ftr-val" contentEditable suppressContentEditableWarning>1500</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
