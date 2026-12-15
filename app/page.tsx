"use client";

import React, { useMemo, useState } from "react";

type TailorRecord = {
  id: string;
  name: string;
  phone: string;
  gaj: string;
  length: string;
  shoulder: string;
  sleeve: string;
  chest: string;
  waist: string;
  damans: string;
  shalwar: string;
  pancha: string;
  collarOrBan: string;
  cuff: string;
  notes: string;
  updatedAt: string;
};

type ShopTheme = {
  id: string;
  label: string;
  shopName: string;
  primaryColor: string;
  softBg: string;
  ownerImage: string;
};

const SHOP_THEMES: ShopTheme[] = [
  {
    id: "royal-blue",
    label: "رائل بلیو",
    shopName: "دوست ٹیلرز اینڈ فیبرکس",
    primaryColor: "#1d4ed8",
    softBg: "#eff6ff",
    ownerImage: "/images/tailor-friend.jpg",
  },
  {
    id: "emerald-green",
    label: "ایمرلڈ گرین",
    shopName: "دوست ٹیلرز اینڈ فیبرکس",
    primaryColor: "#047857",
    softBg: "#ecfdf5",
    ownerImage: "/images/tailor-friend.jpg",
  },
  {
    id: "maroon-classic",
    label: "کلاسک میرون",
    shopName: "دوست ٹیلرز اینڈ فیبرکس",
    primaryColor: "#991b1b",
    softBg: "#fef2f2",
    ownerImage: "/images/tailor-friend.jpg",
  },
  {
    id: "amber-gold",
    label: "گولڈن براؤن",
    shopName: "دوست ٹیلرز اینڈ فیبرکس",
    primaryColor: "#b45309",
    softBg: "#fffbeb",
    ownerImage: "/images/tailor-friend.jpg",
  },
];

const INITIAL_RECORDS: TailorRecord[] = [
  {
    id: "1",
    name: "کامران احمد",
    phone: "03005551234",
    gaj: "4 گز",
    length: "39",
    shoulder: "18",
    sleeve: "24",
    chest: "22",
    waist: "21",
    damans: "23",
    shalwar: "38",
    pancha: "8",
    collarOrBan: "بین 15",
    cuff: "9",
    notes: "فرنٹ پاکٹ، سادہ کف",
    updatedAt: "آج",
  },
];

const emptyForm: Omit<TailorRecord, "id" | "updatedAt"> = {
  name: "",
  phone: "",
  gaj: "",
  length: "",
  shoulder: "",
  sleeve: "",
  chest: "",
  waist: "",
  damans: "",
  shalwar: "",
  pancha: "",
  collarOrBan: "",
  cuff: "",
  notes: "",
};

export default function TailorAppPage() {
  const [selectedTheme, setSelectedTheme] = useState<ShopTheme>(SHOP_THEMES[0]);
  const [records, setRecords] = useState<TailorRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [billPreviewUrl, setBillPreviewUrl] = useState<string>("");
  const [rawExtractedText, setRawExtractedText] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) => r.name.toLowerCase().includes(q) || r.phone.toLowerCase().includes(q)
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
      `تصویر فائل: ${file.name} — براہِ کرم تصویر دیکھ کر نام، فون نمبر، گز اور ناپ کے خانے چیک/درست کر کے سیو کریں۔`
    );
    setStatusMessage(
      "بل کی تصویر لوڈ ہو گئی ہے۔ نیچے فارم میں تفصیل چیک یا ایڈٹ کریں اور پھر Save Record دبائیں۔"
    );
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() && !form.phone.trim()) {
      setStatusMessage("براہِ کرم کم از کم کسٹمر کا نام یا فون نمبر لکھیں۔");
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
      setStatusMessage("کسٹمر کا ناپ اور ریکارڈ اپڈیٹ ہو گیا ہے۔");
    } else {
      const newRecord: TailorRecord = {
        ...form,
        id: String(Date.now()),
        updatedAt: "ابھی محفوظ ہوا",
      };
      setRecords((prev) => [newRecord, ...prev]);
      setStatusMessage("نیا کسٹمر ریکارڈ محفوظ ہو گیا ہے۔");
    }

    setForm(emptyForm);
    setRawExtractedText("");
  };

  const handleEditRecord = (rec: TailorRecord) => {
    setEditingId(rec.id);
    setForm({
      name: rec.name,
      phone: rec.phone,
      gaj: rec.gaj,
      length: rec.length,
      shoulder: rec.shoulder,
      sleeve: rec.sleeve,
      chest: rec.chest,
      waist: rec.waist,
      damans: rec.damans,
      shalwar: rec.shalwar,
      pancha: rec.pancha,
      collarOrBan: rec.collarOrBan,
      cuff: rec.cuff,
      notes: rec.notes,
    });
    setStatusMessage(`${rec.name || rec.phone} کا ریکارڈ ایڈٹ کے لیے کھل گیا ہے۔`);
  };

  const shareOnWhatsApp = (rec: TailorRecord) => {
    const cleanPhone = rec.phone.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0")
      ? `92${cleanPhone.slice(1)}`
      : cleanPhone;

    const text = [
      `*${selectedTheme.shopName}*`,
      `کسٹمر: ${rec.name || "-"}`,
      `فون: ${rec.phone || "-"}`,
      `کپڑا / گز: ${rec.gaj || "-"}`,
      `لمبائی: ${rec.length || "-"} | تیرا: ${rec.shoulder || "-"} | بازو: ${rec.sleeve || "-"}`,
      `چھاتی: ${rec.chest || "-"} | کمر: ${rec.waist || "-"} | گھیرا: ${rec.damans || "-"}`,
      `شلوار: ${rec.shalwar || "-"} | پائنچہ: ${rec.pancha || "-"}`,
      `بین/کالر: ${rec.collarOrBan || "-"} | کف: ${rec.cuff || "-"}`,
      rec.notes ? `نوٹ: ${rec.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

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
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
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
              <p style={{ margin: "4px 0 0", fontSize: "13px", opacity: 0.92 }}>
                کسٹمر ناپ، گز اور آرڈر ریکارڈ سسٹم
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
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
          <label style={{ display: "block", fontWeight: "bold", marginBottom: "6px" }}>
            نام یا فون نمبر سے کسٹمر تلاش کریں
          </label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="مثلاً کامران یا 03005551234..."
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
            پرانے بل / رجسٹر کی تصویر سے ریکارڈ (پہلے چیک/ایڈٹ، پھر سیو)
          </h2>
          <input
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
                  تصویر سامنے رکھ کر نیچے دیے گئے فارم میں نام، نمبر، گز اور ناپ کے خانے درست کریں اور محفوظ کر لیں۔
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
          <h2 style={{ marginTop: 0, fontSize: "17px" }}>
            {editingId ? "کسٹمر ریکارڈ ایڈٹ کریں" : "نیا کسٹمر اور ناپ محفوظ کریں"}
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "10px",
            }}
          >
            <input
              placeholder="کسٹمر کا نام"
              value={form.name}
              onChange={(e) => handleFieldChange("name", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="فون / واٹس ایپ نمبر"
              value={form.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="کپڑا / گز (مثلاً 4 گز)"
              value={form.gaj}
              onChange={(e) => handleFieldChange("gaj", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="لمبائی"
              value={form.length}
              onChange={(e) => handleFieldChange("length", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="تیرا"
              value={form.shoulder}
              onChange={(e) => handleFieldChange("shoulder", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="بازو"
              value={form.sleeve}
              onChange={(e) => handleFieldChange("sleeve", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="چھاتی"
              value={form.chest}
              onChange={(e) => handleFieldChange("chest", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="کمر"
              value={form.waist}
              onChange={(e) => handleFieldChange("waist", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="گھیرا"
              value={form.damans}
              onChange={(e) => handleFieldChange("damans", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="شلوار"
              value={form.shalwar}
              onChange={(e) => handleFieldChange("shalwar", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="پائنچہ"
              value={form.pancha}
              onChange={(e) => handleFieldChange("pancha", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="بین / کالر"
              value={form.collarOrBan}
              onChange={(e) => handleFieldChange("collarOrBan", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="کف"
              value={form.cuff}
              onChange={(e) => handleFieldChange("cuff", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="ڈیزائن / اضافی نوٹ"
              value={form.notes}
              onChange={(e) => handleFieldChange("notes", e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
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
                    گز: {rec.gaj || "-"} • {rec.updatedAt}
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
                  lineHeight: 1.7,
                }}
              >
                لمبائی: <b>{rec.length || "-"}</b> | تیرا: <b>{rec.shoulder || "-"}</b> | بازو:{" "}
                <b>{rec.sleeve || "-"}</b> | چھاتی: <b>{rec.chest || "-"}</b> | کمر:{" "}
                <b>{rec.waist || "-"}</b> | گھیرا: <b>{rec.damans || "-"}</b> | شلوار:{" "}
                <b>{rec.shalwar || "-"}</b> | پائنچہ: <b>{rec.pancha || "-"}</b> | بین/کالر:{" "}
                <b>{rec.collarOrBan || "-"}</b> | کف: <b>{rec.cuff || "-"}</b>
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
  padding: "9px 11px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  width: "100%",
  boxSizing: "border-box",
};
