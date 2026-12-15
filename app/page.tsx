"use client";

import React, { useEffect, useMemo, useState } from "react";

const APP_PASSCODE = "1234"; // یہاں اپنا مطلوبہ پاسورڈ لکھیں
const AUTH_STORAGE_KEY = "zafar_tailor_unlocked_ur_v1";
const RECORDS_STORAGE_KEY = "zafar_tailor_records_ur_v1";

type TailorRecord = {
  id: string;
  bookingNo: string;
  date: string;
  name: string;
  phone: string;
  gaj: string;
  qameezLength: string;
  sleeve: string;
  shoulder: string;
  collarOrNeck: string;
  chest: string;
  waist: string;
  kandha: string;
  damans: string;
  shalwarLength: string;
  shalwarDamans: string;
  pancha: string;
  cuffWidth: string;
  pattiWidth: string;
  frontPocket: string;
  sidePocket: string;
  shalwarPocket: string;
  notes: string;
  updatedAt: string;
};

type ShopTheme = {
  id: string;
  label: string;
  shopName: string;
  subtitle: string;
  address: string;
  primaryColor: string;
  softBg: string;
  ownerImage: string;
};

const SHOP_INFO = {
  shopName: "ظفر ٹیلر ایکسکلوسیو فیبرکس",
  subtitle: "پروپرائٹر: سلیم اختر • فون: 0300-5324484",
  address: "بمقام وقار النساء کالج، ٹیپو روڈ، راولپنڈی",
  ownerImage: "/images/tailor-friend.jpg",
};

const SHOP_THEMES: ShopTheme[] = [
  {
    id: "emerald-green",
    label: "سبز تھیم",
    shopName: SHOP_INFO.shopName,
    subtitle: SHOP_INFO.subtitle,
    address: SHOP_INFO.address,
    primaryColor: "#047857",
    softBg: "#ecfdf5",
    ownerImage: SHOP_INFO.ownerImage,
  },
  {
    id: "royal-blue",
    label: "نیلا تھیم",
    shopName: SHOP_INFO.shopName,
    subtitle: SHOP_INFO.subtitle,
    address: SHOP_INFO.address,
    primaryColor: "#1d4ed8",
    softBg: "#eff6ff",
    ownerImage: SHOP_INFO.ownerImage,
  },
  {
    id: "maroon-classic",
    label: "میرون تھیم",
    shopName: SHOP_INFO.shopName,
    subtitle: SHOP_INFO.subtitle,
    address: SHOP_INFO.address,
    primaryColor: "#991b1b",
    softBg: "#fef2f2",
    ownerImage: SHOP_INFO.ownerImage,
  },
  {
    id: "amber-gold",
    label: "سنہری بھورا تھیم",
    shopName: SHOP_INFO.shopName,
    subtitle: SHOP_INFO.subtitle,
    address: SHOP_INFO.address,
    primaryColor: "#b45309",
    softBg: "#fffbeb",
    ownerImage: SHOP_INFO.ownerImage,
  },
];

const INITIAL_RECORDS: TailorRecord[] = [
  {
    id: "14056",
    bookingNo: "14056",
    date: "15-12-2026",
    name: "نمونہ کسٹمر",
    phone: "0300-5324484",
    gaj: "4 گز",
    qameezLength: "39",
    sleeve: "24",
    shoulder: "18",
    collarOrNeck: "بین 15",
    chest: "22",
    waist: "21",
    kandha: "9.5",
    damans: "23",
    shalwarLength: "38",
    shalwarDamans: "14",
    pancha: "8",
    cuffWidth: "3",
    pattiWidth: "1.2",
    frontPocket: "1",
    sidePocket: "2",
    shalwarPocket: "1",
    notes: "پرانے رجسٹر کے مطابق نمونہ ریکارڈ",
    updatedAt: "آج",
  },
];

const emptyForm: Omit<TailorRecord, "id" | "updatedAt"> = {
  bookingNo: "",
  date: "",
  name: "",
  phone: "",
  gaj: "",
  qameezLength: "",
  sleeve: "",
  shoulder: "",
  collarOrNeck: "",
  chest: "",
  waist: "",
  kandha: "",
  damans: "",
  shalwarLength: "",
  shalwarDamans: "",
  pancha: "",
  cuffWidth: "",
  pattiWidth: "",
  frontPocket: "",
  sidePocket: "",
  shalwarPocket: "",
  notes: "",
};

const FORM_FIELDS: Array<{
  key: keyof Omit<TailorRecord, "id" | "updatedAt">;
  label: string;
  hint: string;
}> = [
  { key: "bookingNo", label: "بکنگ نمبر", hint: "مثلاً 14056" },
  { key: "date", label: "تاریخ", hint: "مثلاً 15-12-2026" },
  { key: "name", label: "نام", hint: "کسٹمر کا نام" },
  { key: "phone", label: "موبائل نمبر", hint: "0300..." },
  { key: "gaj", label: "گز / کپڑا", hint: "مثلاً 4 گز" },
  { key: "qameezLength", label: "لمبائی قمیض", hint: "انچ" },
  { key: "sleeve", label: "بازو", hint: "انچ" },
  { key: "shoulder", label: "تیرہ", hint: "انچ" },
  { key: "collarOrNeck", label: "گلا", hint: "بین یا کالر" },
  { key: "chest", label: "چھاتی", hint: "انچ" },
  { key: "waist", label: "کمر", hint: "انچ" },
  { key: "kandha", label: "کندھا", hint: "انچ" },
  { key: "damans", label: "گھیرا", hint: "انچ" },
  { key: "shalwarLength", label: "شلوار لمبائی", hint: "انچ" },
  { key: "shalwarDamans", label: "شلوار گھیرا", hint: "انچ" },
  { key: "pancha", label: "پائنچہ", hint: "انچ" },
  { key: "cuffWidth", label: "کف چوڑائی", hint: "انچ" },
  { key: "pattiWidth", label: "پٹی چوڑائی", hint: "انچ" },
  { key: "frontPocket", label: "سامنے پاکٹ", hint: "تعداد یا تفصیل" },
  { key: "sidePocket", label: "سائیڈ پاکٹ", hint: "تعداد یا تفصیل" },
  { key: "shalwarPocket", label: "شلوار پاکٹ", hint: "تعداد یا تفصیل" },
  { key: "notes", label: "اضافی نوٹ", hint: "ڈیزائن یا خاص ہدایت" },
];

export default function TailorAppPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState("");

  const [selectedTheme, setSelectedTheme] = useState<ShopTheme>(SHOP_THEMES[0]);
  const [records, setRecords] = useState<TailorRecord[]>(INITIAL_RECORDS);
  const [recordsLoaded, setRecordsLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [billPreviewUrl, setBillPreviewUrl] = useState<string>("");
  const [rawExtractedText, setRawExtractedText] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>("");

  useEffect(() => {
    try {
      if (window.localStorage.getItem(AUTH_STORAGE_KEY) === "1") {
        setIsUnlocked(true);
      }
      const savedRaw = window.localStorage.getItem(RECORDS_STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecords(parsed);
        }
      }
    } catch {
      // اسٹوریج دستیاب نہ ہو تو ڈیفالٹ ڈیٹا رہے گا
    } finally {
      setRecordsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!recordsLoaded) return;
    try {
      window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // اسٹوریج بھر جانے یا بند ہونے کی صورت میں نظر انداز کریں
    }
  }, [records, recordsLoaded]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === APP_PASSCODE) {
      setIsUnlocked(true);
      setPasscodeError("");
      setPasscodeInput("");
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, "1");
      } catch {
        // نظر انداز کریں
      }
    } else {
      setPasscodeError("غلط پاسورڈ۔ براہِ کرم درست پاسورڈ لکھیں۔");
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPasscodeInput("");
    setPasscodeError("");
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // نظر انداز کریں
    }
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.bookingNo.toLowerCase().includes(q)
    );
  }, [records, search]);

  const handleFieldChange = (field: keyof typeof emptyForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBillImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setBillPreviewUrl(url);

    setRawExtractedText(
      `منتخب تصویر: ${file.name} — تصویر دیکھ کر بکنگ نمبر، نام، موبائل نمبر، گز اور ناپ کے خانے درست کریں اور محفوظ کریں۔`
    );
    setStatusMessage(
      "پرچی یا رجسٹر کی تصویر لوڈ ہو گئی ہے۔ نیچے ہر نام کے ساتھ والے خانے میں تفصیل چیک یا ایڈٹ کر کے محفوظ کریں۔"
    );
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() && !form.phone.trim() && !form.bookingNo.trim()) {
      setStatusMessage("براہِ کرم کم از کم کسٹمر کا نام، موبائل نمبر یا بکنگ نمبر لکھیں۔");
      return;
    }

    if (editingId) {
      setRecords((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...form, id: editingId, updatedAt: "ابھی اپڈیٹ ہوا" }
            : item
        )
      );
      setEditingId(null);
      setStatusMessage("کسٹمر کا ناپ اور ریکارڈ اپڈیٹ ہو کر محفوظ ہو گیا ہے۔");
    } else {
      const newRecord: TailorRecord = {
        ...form,
        id: String(Date.now()),
        updatedAt: "ابھی محفوظ ہوا",
      };
      setRecords((prev) => [newRecord, ...prev]);
      setStatusMessage("نیا کسٹمر ریکارڈ محفوظ ہو گیا ہے۔ پیج ریفریش کرنے پر بھی باقی رہے گا۔");
    }

    setForm(emptyForm);
    setRawExtractedText("");
  };

  const handleEditRecord = (rec: TailorRecord) => {
    setEditingId(rec.id);
    setForm({
      bookingNo: rec.bookingNo,
      date: rec.date,
      name: rec.name,
      phone: rec.phone,
      gaj: rec.gaj,
      qameezLength: rec.qameezLength,
      sleeve: rec.sleeve,
      shoulder: rec.shoulder,
      collarOrNeck: rec.collarOrNeck,
      chest: rec.chest,
      waist: rec.waist,
      kandha: rec.kandha,
      damans: rec.damans,
      shalwarLength: rec.shalwarLength,
      shalwarDamans: rec.shalwarDamans,
      pancha: rec.pancha,
      cuffWidth: rec.cuffWidth,
      pattiWidth: rec.pattiWidth,
      frontPocket: rec.frontPocket,
      sidePocket: rec.sidePocket,
      shalwarPocket: rec.shalwarPocket,
      notes: rec.notes,
    });
    setStatusMessage(`${rec.name || rec.bookingNo || rec.phone} کا ریکارڈ ایڈٹ کے لیے کھل گیا ہے۔`);
  };

  const shareOnWhatsApp = (rec: TailorRecord) => {
    const cleanPhone = rec.phone.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0")
      ? `92${cleanPhone.slice(1)}`
      : cleanPhone;

    const text = [
      `*${selectedTheme.shopName}*`,
      `${selectedTheme.subtitle}`,
      `${selectedTheme.address}`,
      rec.bookingNo ? `بکنگ نمبر: ${rec.bookingNo}` : "",
      rec.date ? `تاریخ: ${rec.date}` : "",
      `نام: ${rec.name || "-"} | موبائل: ${rec.phone || "-"}`,
      `گز: ${rec.gaj || "-"}`,
      `لمبائی قمیض: ${rec.qameezLength || "-"} | بازو: ${rec.sleeve || "-"} | تیرہ: ${rec.shoulder || "-"} | گلا: ${rec.collarOrNeck || "-"}`,
      `چھاتی: ${rec.chest || "-"} | کمر: ${rec.waist || "-"} | کندھا: ${rec.kandha || "-"} | گھیرا: ${rec.damans || "-"}`,
      `شلوار لمبائی: ${rec.shalwarLength || "-"} | شلوار گھیرا: ${rec.shalwarDamans || "-"} | پائنچہ: ${rec.pancha || "-"}`,
      `کف چوڑائی: ${rec.cuffWidth || "-"} | پٹی چوڑائی: ${rec.pattiWidth || "-"}`,
      `سامنے پاکٹ: ${rec.frontPocket || "-"} | سائیڈ پاکٹ: ${rec.sidePocket || "-"} | شلوار پاکٹ: ${rec.shalwarPocket || "-"}`,
      rec.notes ? `نوٹ: ${rec.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  if (!isUnlocked) {
    return (
      <div
        dir="rtl"
        style={{
          minHeight: "100vh",
          backgroundColor: "#ecfdf5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          fontFamily: "sans-serif",
        }}
      >
        <form
          onSubmit={handleUnlock}
          style={{
            width: "100%",
            maxWidth: "380px",
            backgroundColor: "#ffffff",
            borderRadius: "14px",
            padding: "24px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            borderTop: "5px solid #047857",
          }}
        >
          <h1 style={{ margin: "0 0 6px", fontSize: "20px", color: "#064e3b" }}>
            {SHOP_INFO.shopName}
          </h1>
          <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#475569" }}>
            ریکارڈ کھولنے کے لیے پاسورڈ درج کریں
          </p>

          <label
            htmlFor="app-passcode"
            style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "6px" }}
          >
            پاسورڈ
          </label>
          <input
            id="app-passcode"
            name="appPasscode"
            type="password"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            placeholder="پاسورڈ لکھیں"
            autoFocus
            style={{
              width: "100%",
              padding: "11px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "15px",
              boxSizing: "border-box",
              marginBottom: "10px",
            }}
          />

          {passcodeError && (
            <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#dc2626" }}>
              {passcodeError}
            </p>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "11px 16px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#047857",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ان لاک کریں
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        backgroundColor: selectedTheme.softBg,
        padding: "16px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ maxWidth: "980px", margin: "0 auto" }}>
        <div
          style={{
            backgroundColor: selectedTheme.primaryColor,
            color: "#ffffff",
            borderRadius: "14px",
            padding: "16px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <img
              src={selectedTheme.ownerImage}
              alt={selectedTheme.shopName}
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #ffffff",
                backgroundColor: "#ffffff",
              }}
            />
            <div>
              <h1 style={{ margin: 0, fontSize: "20px" }}>{selectedTheme.shopName}</h1>
              <p style={{ margin: "4px 0 0", fontSize: "13px", opacity: 0.95 }}>
                {selectedTheme.subtitle}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: "12px", opacity: 0.9 }}>
                {selectedTheme.address}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            {SHOP_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border:
                    selectedTheme.id === theme.id
                      ? "2px solid #ffffff"
                      : "1px solid rgba(255,255,255,0.5)",
                  backgroundColor: theme.primaryColor,
                  color: "#ffffff",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: selectedTheme.id === theme.id ? "bold" : "normal",
                }}
              >
                {theme.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleLock}
              style={{
                padding: "6px 12px",
                borderRadius: "999px",
                border: "1px solid #ffffff",
                backgroundColor: "rgba(0,0,0,0.22)",
                color: "#ffffff",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "bold",
              }}
            >
              لاک کریں
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRight: `4px solid ${selectedTheme.primaryColor}`,
              padding: "10px 14px",
              borderRadius: "8px",
              marginBottom: "14px",
              fontSize: "14px",
            }}
          >
            {statusMessage}
          </div>
        )}

        <div
          style={{
            backgroundColor: "#ffffff",
            padding: "14px",
            borderRadius: "12px",
            marginBottom: "16px",
          }}
        >
          <label
            htmlFor="record-search"
            style={{ display: "block", fontWeight: "bold", marginBottom: "6px" }}
          >
            نام، موبائل نمبر یا بکنگ نمبر سے تلاش کریں
          </label>
          <input
            id="record-search"
            name="recordSearch"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="مثلاً 14056، سلیم یا 03005324484..."
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "15px",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div
          style={{
            backgroundColor: "#ffffff",
            padding: "14px",
            borderRadius: "12px",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "17px" }}>
            پرانے بل یا رجسٹر کی تصویر سے ریکارڈ (چیک یا ایڈٹ کر کے محفوظ کریں)
          </h2>
          <input
            id="bill-image-upload"
            name="billImageUpload"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleBillImageChange}
          />

          {billPreviewUrl && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "12px",
                alignItems: "flex-start",
              }}
            >
              <img
                src={billPreviewUrl}
                alt="پرانا بل یا رجسٹر"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <div style={{ flex: 1, minWidth: "240px" }}>
                <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#334155" }}>
                  {rawExtractedText}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                  تصویر سامنے رکھ کر نیچے ہر نام کے ساتھ والے خانے میں تفصیل درست کریں اور محفوظ کر لیں۔
                </p>
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSaveRecord}
          style={{
            backgroundColor: "#ffffff",
            padding: "16px",
            borderRadius: "12px",
            marginBottom: "18px",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "17px", marginBottom: "12px" }}>
            {editingId ? "کسٹمر ریکارڈ ایڈٹ کریں" : "نیا کسٹمر اور ناپ محفوظ کریں"}
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: "12px",
            }}
          >
            {FORM_FIELDS.map((field) => (
              <div
                key={field.key}
                style={{
                  borderBottom: `2px solid ${selectedTheme.primaryColor}`,
                  paddingBottom: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "5px",
                }}
              >
                <label
                  htmlFor={`field-${field.key}`}
                  style={{
                    fontSize: "13px",
                    fontWeight: "bold",
                    color: "#0f172a",
                  }}
                >
                  {field.label}
                </label>
                <input
                  id={`field-${field.key}`}
                  name={field.key}
                  type="text"
                  value={form[field.key]}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.hint}
                  style={inputStyle}
                />
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
            <button
              type="submit"
              style={{
                backgroundColor: selectedTheme.primaryColor,
                color: "#ffffff",
                border: "none",
                padding: "10px 18px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {editingId ? "تبدیلی محفوظ کریں" : "ریکارڈ محفوظ کریں"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                style={{
                  backgroundColor: "#e2e8f0",
                  color: "#0f172a",
                  border: "none",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                منسوخ کریں
              </button>
            )}
          </div>
        </form>

        <div style={{ display: "grid", gap: "12px" }}>
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "14px",
                borderRight: `4px solid ${selectedTheme.primaryColor}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "16px" }}>{rec.name || "بغیر نام"}</strong>{" "}
                  <span style={{ color: "#475569" }}>({rec.phone || "نمبر موجود نہیں"})</span>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    بکنگ: {rec.bookingNo || "-"} • تاریخ: {rec.date || "-"} • گز: {rec.gaj || "-"} •{" "}
                    {rec.updatedAt}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => handleEditRecord(rec)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#f8fafc",
                      cursor: "pointer",
                    }}
                  >
                    ایڈٹ
                  </button>
                  <button
                    type="button"
                    onClick={() => shareOnWhatsApp(rec)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#16a34a",
                      color: "#ffffff",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    واٹس ایپ
                  </button>
                </div>
              </div>

              <div
                style={{
                  marginTop: "10px",
                  fontSize: "13px",
                  color: "#1e293b",
                  lineHeight: 1.75,
                }}
              >
                لمبائی قمیض: <b>{rec.qameezLength || "-"}</b> | بازو: <b>{rec.sleeve || "-"}</b> |
                تیرہ: <b>{rec.shoulder || "-"}</b> | گلا: <b>{rec.collarOrNeck || "-"}</b> |
                چھاتی: <b>{rec.chest || "-"}</b> | کمر: <b>{rec.waist || "-"}</b> | کندھا:{" "}
                <b>{rec.kandha || "-"}</b> | گھیرا: <b>{rec.damans || "-"}</b> | شلوار لمبائی:{" "}
                <b>{rec.shalwarLength || "-"}</b> | شلوار گھیرا: <b>{rec.shalwarDamans || "-"}</b> |
                پائنچہ: <b>{rec.pancha || "-"}</b> | کف چوڑائی: <b>{rec.cuffWidth || "-"}</b> |
                پٹی چوڑائی: <b>{rec.pattiWidth || "-"}</b> | سامنے پاکٹ:{" "}
                <b>{rec.frontPocket || "-"}</b> | سائیڈ پاکٹ: <b>{rec.sidePocket || "-"}</b> |
                شلوار پاکٹ: <b>{rec.shalwarPocket || "-"}</b>
                {rec.notes ? ` | نوٹ: ${rec.notes}` : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  width: "100%",
  boxSizing: "border-box",
};
