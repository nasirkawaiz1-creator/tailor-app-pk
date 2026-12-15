"use client";

import React, { useEffect, useMemo, useState } from "react";

const AUTH_STORAGE_KEY = "zafar_tailor_unlocked_v1";
const RECORDS_STORAGE_KEY = "zafar_tailor_records_v1";
const WINDOW_BACKUP_PREFIX = "ZAFAR_TAILOR_RECORDS_BACKUP:";
const SHOP_BG_IMAGE = "/images/shop-bg.jpg"; // دکان کی تصویر یہاں رکھیں

type TailorRecord = {
  id: string;
  bookingNo: string;
  date: string;
  customerReceiveDate: string; // کسٹمر ریسیو ڈیٹ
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
  shopName: "ZAFAR TAILOR EXCLUSIVE FABRICS",
  subtitle: "by Saleem Akhtar • 0300-5324484",
  address: "Near Viqar-Un-Nisa College, Tipu Road, Rawalpindi",
  ownerImage: "/images/zafar-logo.jpg",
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

const emptyForm: Omit<TailorRecord, "id" | "updatedAt"> = {
  bookingNo: "",
  date: "",
  customerReceiveDate: "",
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

// ظفر ٹیلر پرچی کے مطابق ترتیب وار فیلڈز
const FORM_FIELDS: Array<{
  key: keyof Omit<TailorRecord, "id" | "updatedAt">;
  label: string;
  hint: string;
}> = [
  { key: "bookingNo", label: "بکنگ نمبر", hint: "مثلاً 14056" },
  { key: "date", label: "تاریخ", hint: "مثلاً 15-12-2026" },
  { key: "name", label: "نام", hint: "کسٹمر کا نام" },
  { key: "phone", label: "موبائل نمبر", hint: "0300..." },
  { key: "customerReceiveDate", label: "کسٹمر ریسیو ڈیٹ", hint: "مثلاً 22-12-2026" },
  { key: "gaj", label: "گز / کپڑا", hint: "مثلاً 4 گز" },
  { key: "qameezLength", label: "لمبائی قمیض", hint: "انچ" },
  { key: "sleeve", label: "بازو", hint: "انچ" },
  { key: "shoulder", label: "تیرہ", hint: "انچ" },
  { key: "collarOrNeck", label: "گلا", hint: "بین یا کالر" },
  { key: "chest", label: "چھاتی", hint: "انچ" },
  { key: "waist", label: "کمر", hint: "انچ" },
  { key: "damans", label: "گھیرا", hint: "انچ" },
  { key: "kandha", label: "کندھا", hint: "انچ" },
  { key: "shalwarLength", label: "شلوار لمبائی", hint: "انچ" },
  { key: "pancha", label: "پائنچہ", hint: "انچ" },
  { key: "shalwarPocket", label: "شلوار پاکٹ", hint: "تعداد یا تفصیل" },
  { key: "shalwarDamans", label: "شلوار گھیرا", hint: "انچ" },
  { key: "cuffWidth", label: "کف چوڑائی", hint: "انچ" },
  { key: "pattiWidth", label: "پٹی چوڑائی", hint: "انچ" },
  { key: "frontPocket", label: "سامنے پاکٹ", hint: "تعداد یا تفصیل" },
  { key: "sidePocket", label: "سائیڈ پاکٹ", hint: "تعداد یا تفصیل" },
  { key: "notes", label: "اضافی نوٹ", hint: "ڈیزائن یا خاص ہدایت" },
];

// کارڈ میں نیچے سٹیپ بائی سٹیپ (1, 2, 3, 4...) اور پرچی کی ترتیب کے مطابق ناپ کی فہرست
const MEASUREMENT_STEPS: Array<{
  key: keyof Omit<TailorRecord, "id" | "updatedAt">;
  label: string;
}> = [
  { key: "qameezLength", label: "لمبائی قمیض" },
  { key: "sleeve", label: "بازو" },
  { key: "shoulder", label: "تیرہ" },
  { key: "collarOrNeck", label: "گلا" },
  { key: "chest", label: "چھاتی" },
  { key: "waist", label: "کمر" },
  { key: "damans", label: "گھیرا" },
  { key: "kandha", label: "کندھا" },
  { key: "shalwarLength", label: "شلوار لمبائی" },
  { key: "pancha", label: "پائنچہ" },
  { key: "shalwarPocket", label: "شلوار پاکٹ" },
  { key: "shalwarDamans", label: "شلوار گھیرا" },
  { key: "cuffWidth", label: "کف چوڑائی" },
  { key: "pattiWidth", label: "پٹی چوڑائی" },
  { key: "frontPocket", label: "سامنے پاکٹ" },
  { key: "sidePocket", label: "سائیڈ پاکٹ" },
  { key: "notes", label: "نوٹ" },
];

const MIGRATED_KEY = "zafar_tailor_records_migrated_v1";

async function apiLoadRecords(): Promise<TailorRecord[] | null> {
  const res = await fetch("/api/records", { cache: "no-store" });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error("load failed");
  const data = await res.json();
  return Array.isArray(data.records) ? data.records : [];
}

async function apiSaveRecord(rec: TailorRecord) {
  const res = await fetch(`/api/records/${encodeURIComponent(rec.id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ record: rec }),
  });
  if (!res.ok) throw new Error("save failed");
}

async function apiDeleteRecord(id: string) {
  const res = await fetch(`/api/records/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!res.ok) throw new Error("delete failed");
}

function readPersistedRecords(): TailorRecord[] | null {
  try {
    const rawLocal = window.localStorage.getItem(RECORDS_STORAGE_KEY);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // نظر انداز کریں
  }

  try {
    if (typeof window.name === "string" && window.name.startsWith(WINDOW_BACKUP_PREFIX)) {
      const rawName = window.name.slice(WINDOW_BACKUP_PREFIX.length);
      const parsed = JSON.parse(rawName);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // نظر انداز کریں
  }

  return null;
}

export default function TailorAppPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState("");

  const [selectedTheme, setSelectedTheme] = useState<ShopTheme>(SHOP_THEMES[0]);
  const [records, setRecords] = useState<TailorRecord[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const loadFromServer = async () => {
    try {
      let list = await apiLoadRecords();
      if (list === null) {
        setIsUnlocked(false);
        try {
          window.localStorage.removeItem(AUTH_STORAGE_KEY);
        } catch {
          // نظر انداز کریں
        }
        return;
      }
      if (list.length === 0 && window.localStorage.getItem(MIGRATED_KEY) !== "1") {
        const legacy = readPersistedRecords();
        if (legacy && legacy.length > 0) {
          await fetch("/api/records", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ records: legacy }),
          });
          list = (await apiLoadRecords()) ?? [];
        }
      }
      try {
        window.localStorage.setItem(MIGRATED_KEY, "1");
      } catch {
        // نظر انداز کریں
      }
      setRecords(list);
    } catch {
      setStatusMessage("سرور سے ریکارڈ لوڈ نہیں ہو سکے۔ انٹرنیٹ چیک کر کے صفحہ ریفریش کریں۔");
    }
  };

  useEffect(() => {
    try {
      if (window.localStorage.getItem(AUTH_STORAGE_KEY) === "1") {
        setIsUnlocked(true);
        loadFromServer();
      }
    } catch {
      // نظر انداز کریں
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    let ok = false;
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      ok = res.ok;
    } catch {
      setPasscodeError("سرور سے رابطہ نہیں ہو سکا۔ انٹرنیٹ چیک کریں۔");
      return;
    }
    if (ok) {
      setIsUnlocked(true);
      setPasscodeError("");
      setPasscodeInput("");
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, "1");
      } catch {
        // نظر انداز کریں
      }
      loadFromServer();
    } else {
      setPasscodeError("غلط پاسورڈ۔ براہِ کرم درست پاسورڈ لکھیں۔");
    }
  };

  const handleLock = () => {
    fetch("/api/login", { method: "DELETE" }).catch(() => {});
    setRecords([]);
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

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() && !form.phone.trim() && !form.bookingNo.trim()) {
      setStatusMessage("براہِ کرم کم از کم کسٹمر کا نام، موبائل نمبر یا بکنگ نمبر لکھیں۔");
      return;
    }

    let nextList: TailorRecord[];
    let saved: TailorRecord;
    if (editingId) {
      saved = { ...form, id: editingId, updatedAt: "ابھی اپڈیٹ ہوا" };
      nextList = records.map((item) => (item.id === editingId ? saved : item));
      setEditingId(null);
      setStatusMessage("کسٹمر کا ناپ اور ریکارڈ محفوظ ہو گیا ہے۔ یہ آپ کے ڈیلیٹ کرنے تک ختم نہیں ہوگا۔");
    } else {
      saved = {
        ...form,
        id: String(Date.now()),
        updatedAt: "ابھی محفوظ ہوا",
      };
      nextList = [saved, ...records];
      setStatusMessage("نیا کسٹمر ریکارڈ محفوظ ہو گیا ہے۔ ریفریش کرنے سے یہ ختم نہیں ہوگا۔");
    }

    setRecords(nextList);
    setForm(emptyForm);
    apiSaveRecord(saved).catch(() => {
      setStatusMessage("ریکارڈ سرور پر محفوظ نہیں ہو سکا۔ انٹرنیٹ چیک کر کے دوبارہ محفوظ کریں۔");
    });
  };

  const handleEditRecord = (rec: TailorRecord) => {
    setEditingId(rec.id);
    setForm({
      bookingNo: rec.bookingNo,
      date: rec.date,
      customerReceiveDate: rec.customerReceiveDate,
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

  const handleDeleteRecord = (rec: TailorRecord) => {
    const title = rec.name || rec.bookingNo || rec.phone || "یہ ریکارڈ";
    const confirmed = window.confirm(`کیا آپ واقعی "${title}" کا ریکارڈ مستقل ڈیلیٹ کرنا چاہتے ہیں؟`);
    if (!confirmed) return;

    const nextList = records.filter((item) => item.id !== rec.id);
    setRecords(nextList);
    apiDeleteRecord(rec.id).catch(() => {
      setStatusMessage("ریکارڈ سرور سے ڈیلیٹ نہیں ہو سکا۔ صفحہ ریفریش کریں اور دوبارہ کوشش کریں۔");
    });
    if (editingId === rec.id) {
      setEditingId(null);
      setForm(emptyForm);
    }
    setStatusMessage(`"${title}" کا ریکارڈ ڈیلیٹ کر دیا گیا ہے۔`);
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
      rec.bookingNo ? `بکنگ نمبر ──── ${rec.bookingNo}` : "",
      rec.date ? `تاریخ ──── ${rec.date}` : "",
      rec.customerReceiveDate ? `کسٹمر ریسیو ڈیٹ ──── ${rec.customerReceiveDate}` : "",
      `نام ──── ${rec.name || "-"}`,
      `موبائل نمبر ──── ${rec.phone || "-"}`,
      `گز / کپڑا ──── ${rec.gaj || "-"}`,
      ...MEASUREMENT_STEPS.map(
        (step, idx) => `${idx + 1}. ${step.label} ──── ${rec[step.key] || "-"}`
      ),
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
        style={{
          position: "relative",
          minHeight: "100vh",
          backgroundColor: "#064e3b",
          backgroundImage: `url("${SHOP_BG_IMAGE}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', Tahoma, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(6, 78, 59, 0.52)",
          }}
        />

        <form
          onSubmit={handleUnlock}
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: "380px",
            backgroundColor: "rgba(255, 255, 255, 0.96)",
            borderRadius: "14px",
            padding: "24px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
            borderTop: "5px solid #047857",
          }}
        >
          <div dir="ltr" style={{ textAlign: "left", marginBottom: "14px" }}>
            <h1 style={{ margin: "0 0 4px", fontSize: "19px", color: "#064e3b" }}>
              {SHOP_INFO.shopName}
            </h1>
            <p style={{ margin: "0 0 2px", fontSize: "12px", color: "#475569" }}>
              {SHOP_INFO.subtitle}
            </p>
            <p style={{ margin: 0, fontSize: "11px", color: "#64748b" }}>
              {SHOP_INFO.address}
            </p>
          </div>

          <div dir="rtl">
            <label
              htmlFor="app-passcode"
              style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "6px" }}
            >
              پاسورڈ درج کریں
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
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: selectedTheme.softBg,
        padding: "16px",
        fontFamily: "'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', Tahoma, sans-serif",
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
          <div
            dir="ltr"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              textAlign: "left",
            }}
          >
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

          <div
            dir="rtl"
            style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}
          >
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

        <div dir="rtl">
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

          {/* سیو کرنے سے پہلے: نام کے ساتھ آگے لکیر اور سٹیپ بائی سٹیپ فارم */}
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
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {FORM_FIELDS.map((field, idx) => (
                <div
                  key={field.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #e2e8f0",
                    flexWrap: "wrap",
                  }}
                >
                  <label
                    htmlFor={`field-${field.key}`}
                    style={{
                      minWidth: "210px",
                      fontSize: "15px",
                      fontWeight: "bold",
                      color: "#0f172a",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span>
                      {idx + 1}. {field.label}
                    </span>
                    <span
                      style={{
                        display: "inline-block",
                        width: "36px",
                        borderBottom: `2px solid ${selectedTheme.primaryColor}`,
                        transform: "translateY(2px)",
                      }}
                    />
                  </label>

                  <input
                    id={`field-${field.key}`}
                    name={field.key}
                    type="text"
                    value={form[field.key]}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={field.hint}
                    style={linedInputStyle}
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

          {/* سیو ہونے کے بعد: نام کے ساتھ آگے لکیر اور نیچے سٹیپ بائی سٹیپ کارڈ */}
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
                      بکنگ: {rec.bookingNo || "-"} • تاریخ: {rec.date || "-"} • کسٹمر ریسیو ڈیٹ:{" "}
                      {rec.customerReceiveDate || "-"} • گز: {rec.gaj || "-"} • {rec.updatedAt}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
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
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(rec)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "8px",
                        border: "none",
                        backgroundColor: "#dc2626",
                        color: "#ffffff",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      ڈیلیٹ کریں
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "12px",
                    fontSize: "15px",
                    color: "#0f172a",
                    lineHeight: 1.8,
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  {MEASUREMENT_STEPS.map((step, idx) => (
                    <div
                      key={step.key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "4px 6px",
                        borderBottom: "1px dashed #cbd5e1",
                      }}
                    >
                      <span style={{ fontWeight: "bold", whiteSpace: "nowrap" }}>
                        {idx + 1}. {step.label}
                      </span>
                      <span
                        style={{
                          flex: 1,
                          borderBottom: "1.5px solid #334155",
                          minWidth: "28px",
                          transform: "translateY(2px)",
                        }}
                      />
                      <span style={{ fontWeight: "bold", whiteSpace: "nowrap" }}>
                        {rec[step.key] || "-"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const linedInputStyle: React.CSSProperties = {
  flex: 1,
  minWidth: "180px",
  padding: "6px 8px",
  border: "none",
  borderBottom: "2px solid #334155",
  borderRadius: "0",
  backgroundColor: "transparent",
  fontSize: "15px",
  boxSizing: "border-box",
  outline: "none",
};
