"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

const AUTH_STORAGE_KEY = "zafar_tailor_unlocked_v1";
const RECORDS_STORAGE_KEY = "zafar_tailor_records_v1";
const WINDOW_BACKUP_PREFIX = "ZAFAR_TAILOR_RECORDS_BACKUP:";
const SHOP_BG_IMAGE = "/images/shop-bg.jpg"; // دکان کی تصویر یہاں رکھیں

type KhataEntry = {
  date: string;
  received: string;
  pending: string;
  note: string;
};

type TailorRecord = {
  id: string;
  bookingNo: string;
  date: string; // آرڈر ریسیو ڈیٹ
  customerReceiveDate: string; // ڈیلیوری ڈیٹ
  name: string;
  phone: string;
  gaj: string; // سوٹ
  totalAmount?: string; // ٹوٹل بل اماؤنٹ
  receivedMoney?: string; // ایڈوانس / ریسیو رقم
  balanceAmount?: string; // بقایا بیلنس
  khataHistory?: KhataEntry[]; // تاریخ وار کھاتہ تفصیل
  qameezLength: string;
  sleeve: string;
  shoulder: string;
  collarOrNeck: string;
  chest: string;
  waist: string;
  kandha: string;
  damans: string;
  ban?: string; // بین (گھیرا کے نیچے)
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

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult:
    | ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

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

const emptyForm: Omit<TailorRecord, "id" | "updatedAt" | "khataHistory"> = {
  bookingNo: "",
  date: "",
  customerReceiveDate: "",
  name: "",
  phone: "",
  gaj: "",
  totalAmount: "",
  receivedMoney: "",
  balanceAmount: "",
  qameezLength: "",
  sleeve: "",
  shoulder: "",
  collarOrNeck: "",
  chest: "",
  waist: "",
  kandha: "",
  damans: "",
  ban: "",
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

const MEASUREMENT_STEPS: Array<{
  key: keyof Omit<TailorRecord, "id" | "updatedAt" | "khataHistory">;
  label: string;
}> = [
  { key: "qameezLength", label: "لمبائی قمیض" },
  { key: "sleeve", label: "بازو" },
  { key: "kandha", label: "کندھا" },
  { key: "shoulder", label: "تیرہ" },
  { key: "collarOrNeck", label: "گلا" },
  { key: "chest", label: "چھاتی" },
  { key: "waist", label: "کمر" },
  { key: "damans", label: "گھیرا" },
  { key: "ban", label: "بین" },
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

function parseAmountNumber(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d.-]/g, "");
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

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

function formatPkWhatsAppPhone(rawPhone: string): string {
  const clean = rawPhone.replace(/\D/g, "");
  if (!clean) return "";
  if (clean.startsWith("0")) return `92${clean.slice(1)}`;
  if (!clean.startsWith("92") && clean.length === 10) return `92${clean}`;
  return clean;
}

function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function TailorAppPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState("");

  const [selectedTheme, setSelectedTheme] = useState<ShopTheme>(SHOP_THEMES[0]);
  const [activeTab, setActiveTab] = useState<"records" | "khata">("records");
  const [records, setRecords] = useState<TailorRecord[]>([]);
  const [search, setSearch] = useState("");
  const [khataSearch, setKhataSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [customTargetPhones, setCustomTargetPhones] = useState<Record<string, string>>({});
  const [listeningField, setListeningField] = useState<string | null>(null);

  const [khataPaymentInputs, setKhataPaymentInputs] = useState<
    Record<string, { date: string; amount: string }>
  >({});

  const formRef = useRef<HTMLFormElement | null>(null);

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

  const khataRecords = useMemo(() => {
    const q = khataSearch.trim().toLowerCase();
    return records.filter((r) => {
      const hasMoney =
        Boolean((r.totalAmount || "").trim()) ||
        Boolean((r.receivedMoney || "").trim()) ||
        Boolean((r.balanceAmount || "").trim()) ||
        (r.khataHistory && r.khataHistory.length > 0);
      if (!hasMoney) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.bookingNo.toLowerCase().includes(q)
      );
    });
  }, [records, khataSearch]);

  const khataTotals = useMemo(() => {
    let totalReceived = 0;
    let totalPending = 0;
    for (const r of khataRecords) {
      totalReceived += parseAmountNumber(r.receivedMoney);
      totalPending += parseAmountNumber(r.balanceAmount);
    }
    return { totalReceived, totalPending };
  }, [khataRecords]);

  const formAutoCalculation = useMemo(() => {
    const total = parseAmountNumber(form.totalAmount);
    const received = parseAmountNumber(form.receivedMoney);
    const manualBalance = (form.balanceAmount || "").trim();

    if ((form.totalAmount || "").trim() || (form.receivedMoney || "").trim()) {
      return {
        calculatedBalance: total - received,
        hasCalculated: true,
      };
    }

    if (manualBalance) {
      return {
        calculatedBalance: parseAmountNumber(manualBalance),
        hasCalculated: true,
      };
    }

    return {
      calculatedBalance: 0,
      hasCalculated: false,
    };
  }, [form.totalAmount, form.receivedMoney, form.balanceAmount]);

  const handleFieldChange = (field: keyof typeof emptyForm, value: string) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "totalAmount" || field === "receivedMoney") {
        const hasTotal = (updated.totalAmount || "").trim().length > 0;
        const hasReceived = (updated.receivedMoney || "").trim().length > 0;
        if (hasTotal || hasReceived) {
          const tot = parseAmountNumber(updated.totalAmount);
          const rec = parseAmountNumber(updated.receivedMoney);
          updated.balanceAmount = String(tot - rec);
        }
      }
      return updated;
    });
  };

  const startVoiceInput = (field: "name" | "notes", langCode: "ur-PK" | "en-US") => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusMessage(
        "اس براؤزر میں وائس مائیک دستیاب نہیں ہے۔ براہِ کرم Google Chrome استعمال کریں یا ٹائپ کریں۔"
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      const activeKey = `${field}-${langCode}`;
      recognition.lang = langCode;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setListeningField(activeKey);
      setStatusMessage(
        langCode === "ur-PK"
          ? "مائیک آن ہے... اردو میں بولیں۔"
          : "Mic is on... speak in English."
      );

      recognition.onresult = (event) => {
        const spokenText = event.results?.[0]?.[0]?.transcript?.trim() || "";
        if (spokenText) {
          setForm((prev) => {
            const existing = prev[field].trim();
            return {
              ...prev,
              [field]: existing ? `${existing} ${spokenText}` : spokenText,
            };
          });
          setStatusMessage(`آواز ٹیکسٹ میں تبدیل ہو گئی: "${spokenText}"`);
        }
      };

      recognition.onerror = (event) => {
        const err = event?.error || "";
        if (err === "not-allowed" || err === "service-not-allowed") {
          setStatusMessage("مائیک کی اجازت نہیں ملی۔ براؤزر سیٹنگز میں مائیک آن کریں۔");
        } else {
          setStatusMessage("آواز ریکارڈ نہیں ہو سکی۔ دوبارہ مائیک دبا کر بولیں۔");
        }
      };

      recognition.onend = () => {
        setListeningField((prev) => (prev === activeKey ? null : prev));
      };

      recognition.start();
    } catch {
      setListeningField(null);
      setStatusMessage("مائیک شروع کرنے میں مسئلہ آیا۔ دوبارہ کوشش کریں۔");
    }
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() && !form.phone.trim() && !form.bookingNo.trim()) {
      setStatusMessage("براہِ کرم کم از کم کسٹمر کا نام، موبائل نمبر یا بکنگ نمبر لکھیں۔");
      return;
    }

    const finalBalance =
      (form.totalAmount || "").trim() || (form.receivedMoney || "").trim()
        ? String(parseAmountNumber(form.totalAmount) - parseAmountNumber(form.receivedMoney))
        : form.balanceAmount || "0";

    const entryDate = form.date.trim() || getTodayFormatted();
    const hasPaymentInfo =
      Boolean((form.receivedMoney || "").trim()) ||
      Boolean((form.balanceAmount || "").trim()) ||
      Boolean((form.totalAmount || "").trim());

    let nextList: TailorRecord[];
    let saved: TailorRecord;
    if (editingId) {
      const existingRec = records.find((item) => item.id === editingId);
      const prevHistory = existingRec?.khataHistory || [];
      const updatedHistory: KhataEntry[] = hasPaymentInfo
        ? [
            ...prevHistory,
            {
              date: entryDate,
              received: form.receivedMoney || "0",
              pending: finalBalance,
              note: "ریکارڈ اپڈیٹ",
            },
          ]
        : prevHistory;

      saved = {
        ...form,
        balanceAmount: finalBalance,
        id: editingId,
        khataHistory: updatedHistory,
        updatedAt: "ابھی اپڈیٹ ہوا",
      };
      nextList = records.map((item) => (item.id === editingId ? saved : item));
      setEditingId(null);
      setStatusMessage("کسٹمر کا ناپ، کھاتہ اور ریکارڈ محفوظ ہو گیا ہے۔ یہ آپ کے ڈیلیٹ کرنے تک ختم نہیں ہوگا۔");
    } else {
      const initialHistory: KhataEntry[] = hasPaymentInfo
        ? [
            {
              date: entryDate,
              received: form.receivedMoney || "0",
              pending: finalBalance,
              note: "بکنگ پیمنٹ",
            },
          ]
        : [];

      saved = {
        ...form,
        balanceAmount: finalBalance,
        id: String(Date.now()),
        khataHistory: initialHistory,
        updatedAt: "ابھی محفوظ ہوا",
      };
      nextList = [saved, ...records];
      setStatusMessage("نیا کسٹمر ریکارڈ اور کھاتہ محفوظ ہو گیا ہے۔ ریفریش کرنے سے یہ ختم نہیں ہوگا۔");
    }

    setRecords(nextList);
    setForm(emptyForm);
    apiSaveRecord(saved).catch(() => {
      setStatusMessage("ریکارڈ سرور پر محفوظ نہیں ہو سکا۔ انٹرنیٹ چیک کر کے دوبارہ محفوظ کریں۔");
    });
  };

  const handleAddKhataInstallment = (rec: TailorRecord) => {
    const draft = khataPaymentInputs[rec.id] || { date: getTodayFormatted(), amount: "" };
    const addNum = parseAmountNumber(draft.amount);
    if (addNum <= 0) {
      setStatusMessage("براہِ کرم جمع ہونے والی رقم درج کریں۔");
      return;
    }

    const payDate = draft.date.trim() || getTodayFormatted();
    const prevReceived = parseAmountNumber(rec.receivedMoney);
    const prevBalance = parseAmountNumber(rec.balanceAmount);

    const newReceived = prevReceived + addNum;
    const newBalance = prevBalance - addNum;

    const newHistory: KhataEntry[] = [
      ...(rec.khataHistory || []),
      {
        date: payDate,
        received: String(addNum),
        pending: String(newBalance),
        note: "مزید وصولی",
      },
    ];

    const updatedRec: TailorRecord = {
      ...rec,
      receivedMoney: String(newReceived),
      balanceAmount: String(newBalance),
      khataHistory: newHistory,
      updatedAt: `پیمنٹ اپڈیٹ (${payDate})`,
    };

    setRecords((prev) => prev.map((item) => (item.id === rec.id ? updatedRec : item)));
    setKhataPaymentInputs((prev) => ({
      ...prev,
      [rec.id]: { date: getTodayFormatted(), amount: "" },
    }));
    setStatusMessage(
      `${rec.name || rec.bookingNo} کے کھاتے میں ${addNum} روپے جمع ہو گئے۔ بقایا بیلنس: ${newBalance}`
    );

    apiSaveRecord(updatedRec).catch(() => {
      setStatusMessage("کھاتہ سرور پر محفوظ نہیں ہو سکا۔ انٹرنیٹ چیک کریں۔");
    });
  };

  const handleEditRecord = (rec: TailorRecord) => {
    setActiveTab("records");
    setEditingId(rec.id);
    setForm({
      bookingNo: rec.bookingNo,
      date: rec.date,
      customerReceiveDate: rec.customerReceiveDate,
      name: rec.name,
      phone: rec.phone,
      gaj: rec.gaj,
      totalAmount: rec.totalAmount || "",
      receivedMoney: rec.receivedMoney || "",
      balanceAmount: rec.balanceAmount || "",
      qameezLength: rec.qameezLength,
      sleeve: rec.sleeve,
      shoulder: rec.shoulder,
      collarOrNeck: rec.collarOrNeck,
      chest: rec.chest,
      waist: rec.waist,
      kandha: rec.kandha,
      damans: rec.damans,
      ban: rec.ban || "",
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
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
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

  const buildCustomerBookingReceipt = (rec: TailorRecord) => {
    const orderReceivedDate = rec.date || getTodayFormatted();
    const deliveryDate = rec.customerReceiveDate || "-";
    const totalBill = rec.totalAmount || "-";
    const advanceReceived = rec.receivedMoney || "0";
    const pendingBalance = rec.balanceAmount || "0";

    return [
      "*ظفر ٹیلر — آرڈر و پیمنٹ رسید*",
      `*${selectedTheme.shopName}*`,
      `${selectedTheme.subtitle}`,
      `${selectedTheme.address}`,
      `کسٹمر: ${rec.name || "-"}`,
      rec.bookingNo ? `بکنگ / سوٹ نمبر: ${rec.bookingNo}` : "",
      rec.gaj ? `سوٹ: ${rec.gaj}` : "",
      `1. آرڈر ریسیو ڈیٹ: ${orderReceivedDate}`,
      `2. ڈیلیوری ڈیٹ: ${deliveryDate}`,
      `3. ٹوٹل بل اماؤنٹ: ${totalBill}`,
      `4. ایڈوانس / ریسیو رقم: ${advanceReceived}`,
      `5. بقایا بیلنس (پینڈنگ پیمنٹ): ${pendingBalance}`,
      "آپ کا آرڈر بک کر لیا گیا ہے۔ براہِ کرم مقررہ ڈیلیوری ڈیٹ پر تشریف لائیں اور بقایا بیلنس ادا کر کے اپنا سوٹ وصول کریں۔ شکریہ!",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const buildFullMeasurementMessage = (rec: TailorRecord) => {
    return [
      "*ظفر ٹیلر — ناپ و آرڈر تفصیل*",
      `*${selectedTheme.shopName}*`,
      `${selectedTheme.subtitle}`,
      `${selectedTheme.address}`,
      rec.bookingNo ? `بکنگ نمبر ──── ${rec.bookingNo}` : "",
      rec.date ? `آرڈر ریسیو ڈیٹ ──── ${rec.date}` : "",
      rec.customerReceiveDate ? `ڈیلیوری ڈیٹ ──── ${rec.customerReceiveDate}` : "",
      `کسٹمر ──── ${rec.name || "-"} | موبائل ──── ${rec.phone || "-"}`,
      `سوٹ ──── ${rec.gaj || "-"}`,
      ...MEASUREMENT_STEPS.map(
        (step, idx) => `${idx + 1}. ${step.label} ──── ${rec[step.key] || "-"}`
      ),
    ]
      .filter(Boolean)
      .join("\n");
  };

  const openWhatsApp = (phoneRaw: string, message: string) => {
    const formattedPhone = formatPkWhatsAppPhone(phoneRaw);
    const waUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const printReceipt = (rec: TailorRecord) => {
    const receiptHtml = `
      <!DOCTYPE html>
      <html lang="ur" dir="rtl">
      <head>
        <meta charset="UTF-8" />
        <title>Receipt - ${rec.bookingNo || rec.name || "Zafar Tailor"}</title>
        <style>
          @page { size: A4 portrait; margin: 8mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 0;
            background: #fff;
            color: #000;
            font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', Tahoma, Arial, sans-serif;
          }
          .slip {
            width: 190mm;
            margin: 0 auto;
            border: 2px solid #000;
            border-radius: 14px;
            overflow: hidden;
          }
          table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          td { border: 1.5px solid #000; padding: 6px 10px; vertical-align: middle; font-size: 13px; }
          .lbl { font-weight: 700; white-space: nowrap; margin-left: 6px; }
          .line { display: inline-block; width: 92px; border-bottom: 1.5px solid #000; padding: 0 4px; font-weight: 700; text-align: center; }
          .line-sm { display: inline-block; width: 64px; border-bottom: 1.5px solid #000; padding: 0 3px; text-align: center; font-weight: 700; }
          .line-xs { display: inline-block; width: 44px; border-bottom: 1.5px solid #000; padding: 0 2px; text-align: center; font-weight: 700; }
          .left-pane { width: 46%; border-right: 2px dotted #000; vertical-align: top; padding: 10px; }
          .right-pane { width: 54%; vertical-align: top; padding: 10px; }
          .brand-wrap { display: flex; justify-content: space-between; align-items: flex-start; margin: 6px 0 12px; }
          .brand-box { display: inline-block; background: #000; color: #fff; padding: 5px 22px; font-size: 20px; font-weight: 700; border-radius: 4px; }
          .blank-area { min-height: 150px; border: 1px solid #000; border-radius: 6px; padding: 8px; margin-top: 10px; }
          .dot-top { border-top: 2px dotted #000; padding-top: 8px; }
          .row-item { display: flex; justify-content: space-between; align-items: flex-end; margin: 6px 0; gap: 6px; }
          .khata-bar { border-top: 2px solid #000; display: grid; grid-template-columns: repeat(3, 1fr); }
          .khata-bar > div { padding: 7px 10px; border-left: 1.5px solid #000; display: flex; justify-content: space-between; }
          .khata-bar > div:last-child { border-left: none; }
        </style>
      </head>
      <body>
        <div class="slip">
          <table>
            <tr>
              <td><span class="lbl">بکنگ نمبر</span><span class="line">${rec.bookingNo || ""}</span></td>
              <td><span class="lbl">آرڈر ریسیو ڈیٹ</span><span class="line">${rec.date || ""}</span></td>
            </tr>
            <tr>
              <td><span class="lbl">نام</span><span class="line">${rec.name || ""}</span></td>
              <td><span class="lbl">موبائل نمبر</span><span class="line">${rec.phone || ""}</span></td>
            </tr>
          </table>

          <table dir="ltr">
            <tr>
              <td dir="rtl" class="left-pane">
                <div class="brand-wrap">
                  <span><span class="lbl">کندھا</span><span class="line-xs">${rec.kandha || ""}</span></span>
                  <div class="brand-box">ظفر ٹیلر</div>
                </div>
                <div class="blank-area"><span class="lbl">نوٹ:</span> ${rec.notes || ""}</div>
                <div class="dot-top" style="margin-top: 14px;">
                  <div class="row-item"><span class="lbl">شلوار گھیرا</span><span class="line-sm">${rec.shalwarDamans || ""}</span></div>
                  <div class="row-item"><span class="lbl">کف چوڑائی</span><span class="line-sm">${rec.cuffWidth || ""}</span></div>
                  <div class="row-item"><span class="lbl">پٹی چوڑائی</span><span class="line-sm">${rec.pattiWidth || ""}</span></div>
                  <div class="row-item"><span class="lbl">سامنے پاکٹ</span><span class="line-sm">${rec.frontPocket || ""}</span></div>
                  <div class="row-item"><span class="lbl">سائیڈ پاکٹ</span><span class="line-sm">${rec.sidePocket || ""}</span></div>
                </div>
              </td>
              <td dir="rtl" class="right-pane">
                <div class="row-item"><span class="lbl">سوٹ</span><span class="line-sm">${rec.gaj || ""}</span></div>
                <div class="row-item"><span class="lbl">ڈیلیوری ڈیٹ</span><span class="line-sm">${rec.customerReceiveDate || ""}</span></div>
                <div class="row-item"><span class="lbl">لمبائی قمیض</span><span class="line-sm">${rec.qameezLength || ""}</span></div>
                <div class="row-item"><span class="lbl">بازو</span><span class="line-sm">${rec.sleeve || ""}</span></div>
                <div class="row-item"><span class="lbl">تیرہ</span><span class="line-sm">${rec.shoulder || ""}</span></div>
                <div class="row-item"><span class="lbl">گلا</span><span class="line-sm">${rec.collarOrNeck || ""}</span></div>
                <div class="row-item"><span class="lbl">چھاتی</span><span class="line-sm">${rec.chest || ""}</span></div>
                <div class="row-item"><span class="lbl">کمر</span><span class="line-sm">${rec.waist || ""}</span></div>
                <div class="row-item"><span class="lbl">گھیرا</span><span class="line-sm">${rec.damans || ""}</span></div>
                ${rec.ban ? `<div class="row-item"><span class="lbl">بین</span><span class="line-sm">${rec.ban}</span></div>` : ""}
                <div class="dot-top" style="margin-top: 14px;">
                  <div class="row-item"><span class="lbl">شلوار لمبائی</span><span class="line-sm">${rec.shalwarLength || ""}</span></div>
                  <div class="row-item"><span class="lbl">پائنچہ</span><span class="line-sm">${rec.pancha || ""}</span></div>
                  <div class="row-item"><span class="lbl">شلوار پاکٹ</span><span class="line-sm">${rec.shalwarPocket || ""}</span></div>
                </div>
              </td>
            </tr>
          </table>

          <div class="khata-bar">
            <div><span class="lbl">ٹوٹل بل</span><span>${rec.totalAmount || "-"}</span></div>
            <div><span class="lbl">ریسیو رقم</span><span>${rec.receivedMoney || "0"}</span></div>
            <div><span class="lbl">بقایا بیلنس</span><span>${rec.balanceAmount || "0"}</span></div>
          </div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=820,height=960");
    if (win) {
      win.document.open();
      win.document.write(receiptHtml);
      win.document.close();
    }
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
              style={{ display: "block", fontSize: "14px", fontWeight: 900, marginBottom: "6px" }}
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
                fontSize: "16px",
                fontWeight: 700,
                boxSizing: "border-box",
                marginBottom: "10px",
              }}
            />

            {passcodeError && (
              <p style={{ margin: "0 0 10px", fontSize: "14px", fontWeight: 700, color: "#dc2626" }}>
                {passcodeError}
              </p>
            )}

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#047857",
                color: "#ffffff",
                fontSize: "16px",
                fontWeight: 900,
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
        backgroundColor: "#cbd5e1",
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
              <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 900 }}>
                {selectedTheme.shopName}
              </h1>
              <p style={{ margin: "4px 0 0", fontSize: "13px", fontWeight: 700, opacity: 0.95 }}>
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
            <button
              type="button"
              onClick={() => setActiveTab("records")}
              style={{
                padding: "8px 15px",
                borderRadius: "8px",
                border: activeTab === "records" ? "2px solid #ffffff" : "1px solid #065f46",
                backgroundColor: "#059669",
                color: "#ffffff",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: 900,
                boxShadow: "0 2px 0 #064e3b",
              }}
            >
              ناپ و آرڈر رجسٹر
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("khata")}
              style={{
                padding: "8px 15px",
                borderRadius: "8px",
                border: activeTab === "khata" ? "2px solid #ffffff" : "1px solid #92400e",
                backgroundColor: "#d97706",
                color: "#ffffff",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: 900,
                boxShadow: "0 2px 0 #78350f",
              }}
            >
              کھاتہ رجسٹر ({khataRecords.length})
            </button>

            {SHOP_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                style={{
                  padding: "7px 12px",
                  borderRadius: "999px",
                  border:
                    selectedTheme.id === theme.id
                      ? "2px solid #ffffff"
                      : "1px solid rgba(255,255,255,0.6)",
                  backgroundColor: theme.primaryColor,
                  color: "#ffffff",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 900,
                }}
              >
                {theme.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleLock}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid #7f1d1d",
                backgroundColor: "#b91c1c",
                color: "#ffffff",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: 900,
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
                borderRight: `5px solid ${selectedTheme.primaryColor}`,
                padding: "12px 14px",
                borderRadius: "8px",
                marginBottom: "14px",
                fontSize: "15px",
                fontWeight: 900,
                color: "#0f172a",
              }}
            >
              {statusMessage}
            </div>
          )}

          {activeTab === "khata" ? (
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "12px",
                  marginBottom: "16px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    padding: "16px",
                    borderRadius: "12px",
                    borderRight: "5px solid #15803d",
                  }}
                >
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#475569" }}>
                    کل ایڈوانس / ریسیو رقم
                  </div>
                  <div style={{ fontSize: "22px", fontWeight: 900, color: "#15803d" }}>
                    {khataTotals.totalReceived.toLocaleString()} روپے
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#ffffff",
                    padding: "16px",
                    borderRadius: "12px",
                    borderRight: "5px solid #dc2626",
                  }}
                >
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#475569" }}>
                    کل بقایا بیلنس (پینڈنگ)
                  </div>
                  <div style={{ fontSize: "22px", fontWeight: 900, color: "#dc2626" }}>
                    {khataTotals.totalPending.toLocaleString()} روپے
                  </div>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#ffffff",
                  padding: "14px",
                  borderRadius: "12px",
                  marginBottom: "16px",
                }}
              >
                <label
                  htmlFor="khata-search"
                  style={{ display: "block", fontSize: "15px", fontWeight: 900, marginBottom: "6px" }}
                >
                  کھاتہ میں نام، موبائل نمبر یا بکنگ نمبر سے تلاش کریں
                </label>
                <input
                  id="khata-search"
                  type="text"
                  value={khataSearch}
                  onChange={(e) => setKhataSearch(e.target.value)}
                  placeholder="نام، موبائل نمبر یا بکنگ نمبر لکھیں..."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #94a3b8",
                    fontSize: "16px",
                    fontWeight: 700,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {khataRecords.length === 0 ? (
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    padding: "20px",
                    borderRadius: "12px",
                    fontSize: "16px",
                    fontWeight: 900,
                    textAlign: "center",
                  }}
                >
                  ابھی تک کسی کسٹمر کی بل / بیلنس تفصیل درج نہیں ہوئی۔
                </div>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {khataRecords.map((rec) => {
                    const draft = khataPaymentInputs[rec.id] || {
                      date: getTodayFormatted(),
                      amount: "",
                    };
                    return (
                      <div
                        key={rec.id}
                        style={{
                          backgroundColor: "#ffffff",
                          borderRadius: "12px",
                          padding: "16px",
                          borderRight: "5px solid #d97706",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "10px",
                            marginBottom: "10px",
                          }}
                        >
                          <div>
                            <div style={{ fontSize: "18px", fontWeight: 900, color: "#0f172a" }}>
                              {rec.name || "بغیر نام"} ({rec.phone || "نمبر نہیں"})
                            </div>
                            <div style={{ fontSize: "14px", fontWeight: 700, color: "#475569" }}>
                              بکنگ نمبر: {rec.bookingNo || "-"} • آرڈر ریسیو ڈیٹ: {rec.date || "-"} •
                              ڈیلیوری ڈیٹ: {rec.customerReceiveDate || "-"} • سوٹ: {rec.gaj || "-"}
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            <span
                              style={{
                                padding: "6px 12px",
                                borderRadius: "6px",
                                backgroundColor: "#eff6ff",
                                color: "#1d4ed8",
                                fontSize: "14px",
                                fontWeight: 900,
                              }}
                            >
                              ٹوٹل بل: {rec.totalAmount || "-"}
                            </span>
                            <span
                              style={{
                                padding: "6px 12px",
                                borderRadius: "6px",
                                backgroundColor: "#f0fdf4",
                                color: "#15803d",
                                fontSize: "14px",
                                fontWeight: 900,
                              }}
                            >
                              ایڈوانس / ریسیو: {rec.receivedMoney || "0"}
                            </span>
                            <span
                              style={{
                                padding: "6px 12px",
                                borderRadius: "6px",
                                backgroundColor: "#fef2f2",
                                color: "#dc2626",
                                fontSize: "14px",
                                fontWeight: 900,
                              }}
                            >
                              بقایا بیلنس: {rec.balanceAmount || "0"}
                            </span>
                          </div>
                        </div>

                        {rec.khataHistory && rec.khataHistory.length > 0 && (
                          <div
                            style={{
                              backgroundColor: "#f8fafc",
                              borderRadius: "8px",
                              padding: "10px 12px",
                              marginBottom: "10px",
                              border: "1px solid #e2e8f0",
                            }}
                          >
                            <div style={{ fontSize: "14px", fontWeight: 900, marginBottom: "6px" }}>
                              تاریخ وار کھاتہ تفصیل:
                            </div>
                            {rec.khataHistory.map((h, i) => (
                              <div
                                key={`${rec.id}-kh-${i}`}
                                style={{
                                  fontSize: "14px",
                                  fontWeight: 700,
                                  padding: "4px 0",
                                  borderBottom: "1px dashed #cbd5e1",
                                  display: "flex",
                                  justifyContent: "space-between",
                                  flexWrap: "wrap",
                                  gap: "8px",
                                }}
                              >
                                <span>
                                  تاریخ: <strong>{h.date}</strong> ({h.note})
                                </span>
                                <span style={{ color: "#15803d" }}>
                                  ریسیو: <strong>{h.received}</strong>
                                </span>
                                <span style={{ color: "#dc2626" }}>
                                  بقایا بیلنس: <strong>{h.pending}</strong>
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                            alignItems: "center",
                          }}
                        >
                          <input
                            type="text"
                            value={draft.date}
                            onChange={(e) =>
                              setKhataPaymentInputs((prev) => ({
                                ...prev,
                                [rec.id]: { ...draft, date: e.target.value },
                              }))
                            }
                            placeholder="تاریخ (مثلاً 16-12-2026)"
                            style={{
                              padding: "8px 10px",
                              borderRadius: "6px",
                              border: "1px solid #64748b",
                              fontSize: "14px",
                              fontWeight: 700,
                              width: "155px",
                            }}
                          />
                          <input
                            type="text"
                            value={draft.amount}
                            onChange={(e) =>
                              setKhataPaymentInputs((prev) => ({
                                ...prev,
                                [rec.id]: { ...draft, amount: e.target.value },
                              }))
                            }
                            placeholder="مزید ریسیو رقم لکھیں"
                            style={{
                              padding: "8px 10px",
                              borderRadius: "6px",
                              border: "1px solid #64748b",
                              fontSize: "14px",
                              fontWeight: 700,
                              width: "175px",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleAddKhataInstallment(rec)}
                            style={{
                              padding: "8px 14px",
                              borderRadius: "6px",
                              border: "1px solid #14532d",
                              backgroundColor: "#15803d",
                              color: "#ffffff",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: 900,
                              boxShadow: "0 2px 0 #14532d",
                            }}
                          >
                            پیمنٹ جمع کریں
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openWhatsApp(rec.phone, buildCustomerBookingReceipt(rec))
                            }
                            style={{
                              padding: "8px 14px",
                              borderRadius: "6px",
                              border: "1px solid #1e3a8a",
                              backgroundColor: "#2563eb",
                              color: "#ffffff",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: 900,
                              boxShadow: "0 2px 0 #1e3a8a",
                            }}
                          >
                            کسٹمر رسید واٹس ایپ
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <>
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
                  style={{ display: "block", fontSize: "15px", fontWeight: 900, marginBottom: "6px" }}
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
                    border: "1px solid #94a3b8",
                    fontSize: "16px",
                    fontWeight: 700,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <form
                ref={formRef}
                onSubmit={handleSaveRecord}
                style={{
                  backgroundColor: "#ffffff",
                  padding: "16px",
                  borderRadius: "14px",
                  border: "2px solid #0f172a",
                  marginBottom: "18px",
                }}
              >
                <h2 style={{ marginTop: 0, fontSize: "18px", fontWeight: 900, marginBottom: "12px" }}>
                  {editingId ? "کسٹمر ریکارڈ ایڈٹ کریں" : "نیا کسٹمر اور ناپ (پرچی لے آؤٹ)"}
                </h2>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    border: "1.5px solid #0f172a",
                    borderRadius: "10px",
                    overflow: "hidden",
                    marginBottom: "12px",
                  }}
                >
                  <div style={{ padding: "10px", borderLeft: "1.5px solid #0f172a", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <label htmlFor="field-bookingNo" style={{ fontWeight: 900 }}>بکنگ نمبر</label>
                      <input id="field-bookingNo" type="text" value={form.bookingNo} onChange={(e) => handleFieldChange("bookingNo", e.target.value)} placeholder="14056" style={shortBoxInput} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <label htmlFor="field-name" style={{ fontWeight: 900 }}>نام</label>
                      <div style={{ display: "flex", gap: "4px", alignItems: "center", flexWrap: "wrap" }}>
                        <input id="field-name" type="text" value={form.name} onChange={(e) => handleFieldChange("name", e.target.value)} placeholder="کسٹمر کا نام" style={shortBoxInput} />
                        <button type="button" onClick={() => startVoiceInput("name", "ur-PK")} style={micBtn}>🎤 اردو</button>
                        <button type="button" onClick={() => startVoiceInput("name", "en-US")} style={micBtnBlue}>🎤 EN</button>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <label htmlFor="field-date" style={{ fontWeight: 900 }}>آرڈر ریسیو ڈیٹ</label>
                      <input id="field-date" type="text" value={form.date} onChange={(e) => handleFieldChange("date", e.target.value)} placeholder="21-12-2026" style={shortBoxInput} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <label htmlFor="field-phone" style={{ fontWeight: 900 }}>موبائل نمبر</label>
                      <input id="field-phone" type="text" value={form.phone} onChange={(e) => handleFieldChange("phone", e.target.value)} placeholder="0300..." style={shortBoxInput} />
                    </div>
                  </div>
                </div>

                <div
                  dir="ltr"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "46% 54%",
                    border: "2px solid #000",
                    borderRadius: "12px",
                    overflow: "hidden",
                    backgroundColor: "#fff",
                  }}
                >
                  <div
                    dir="rtl"
                    style={{
                      borderRight: "2px dotted #000",
                      padding: "12px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                        {/* کندھا بازو کے بالکل سامنے */}
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "118px" }}>
                          <label htmlFor="field-kandha" style={{ fontWeight: 900, fontSize: "15px" }}>کندھا</label>
                          <input
                            id="field-kandha"
                            type="text"
                            value={form.kandha}
                            onChange={(e) => handleFieldChange("kandha", e.target.value)}
                            style={{ ...shortBoxInput, width: "68px" }}
                          />
                        </div>

                        <div style={{ backgroundColor: "#000", color: "#fff", padding: "5px 18px", borderRadius: "4px", fontWeight: 900, fontSize: "18px" }}>
                          ظفر ٹیلر
                        </div>
                      </div>

                      <div style={{ marginTop: "18px", border: "1.5px solid #334155", borderRadius: "8px", padding: "10px", backgroundColor: "#f8fafc" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", flexWrap: "wrap", marginBottom: "6px" }}>
                          <label htmlFor="field-notes" style={{ fontWeight: 900, fontSize: "15px" }}>نوٹ</label>
                          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              onClick={() => startVoiceInput("notes", "ur-PK")}
                              style={micBtn}
                            >
                              {listeningField === "notes-ur-PK" ? "سن رہا ہے..." : "🎤 اردو"}
                            </button>
                            <button
                              type="button"
                              onClick={() => startVoiceInput("notes", "en-US")}
                              style={micBtnBlue}
                            >
                              {listeningField === "notes-en-US" ? "Listening..." : "🎤 EN"}
                            </button>
                          </div>
                        </div>
                        <textarea
                          id="field-notes"
                          rows={4}
                          value={form.notes}
                          onChange={(e) => handleFieldChange("notes", e.target.value)}
                          placeholder="یہاں نوٹ لکھیں یا مائیک سے بولیں..."
                          style={{
                            width: "100%",
                            padding: "8px",
                            borderRadius: "6px",
                            border: "1px solid #94a3b8",
                            backgroundColor: "#fff",
                            fontSize: "14px",
                            fontWeight: 700,
                            resize: "vertical",
                            boxSizing: "border-box",
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ borderTop: "2px dotted #000", paddingTop: "10px", marginTop: "22px", display: "flex", flexDirection: "column", gap: "8px" }}>
                      {[
                        ["shalwarDamans", "شلوار گھیرا"],
                        ["cuffWidth", "کف چوڑائی"],
                        ["pattiWidth", "پٹی چوڑائی"],
                        ["frontPocket", "سامنے پاکٹ"],
                        ["sidePocket", "سائیڈ پاکٹ"],
                      ].map(([key, label]) => (
                        <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <label htmlFor={`field-${key}`} style={{ fontWeight: 900 }}>{label}</label>
                          <input
                            id={`field-${key}`}
                            type="text"
                            value={form[key as keyof typeof emptyForm] || ""}
                            onChange={(e) => handleFieldChange(key as keyof typeof emptyForm, e.target.value)}
                            style={shortBoxInput}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    dir="rtl"
                    style={{
                      padding: "12px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "9px",
                    }}
                  >
                    {[
                      ["gaj", "سوٹ", "1 سوٹ"],
                      ["customerReceiveDate", "ڈیلیوری ڈیٹ", "28-12-2026"],
                      ["qameezLength", "لمبائی قمیض", "انچ"],
                      ["sleeve", "بازو", "انچ"],
                      ["shoulder", "تیرہ", "انچ"],
                      ["collarOrNeck", "گلا", "بین / کالر"],
                      ["chest", "چھاتی", "انچ"],
                      ["waist", "کمر", "انچ"],
                      ["damans", "گھیرا", "انچ"],
                      ["ban", "بین", "سائز"],
                    ].map(([key, label, hint]) => (
                      <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label htmlFor={`field-${key}`} style={{ fontWeight: 900 }}>{label}</label>
                        <input
                          id={`field-${key}`}
                          type="text"
                          value={form[key as keyof typeof emptyForm] || ""}
                          onChange={(e) => handleFieldChange(key as keyof typeof emptyForm, e.target.value)}
                          placeholder={hint}
                          style={shortBoxInput}
                        />
                      </div>
                    ))}

                    <div style={{ borderTop: "2px dotted #000", paddingTop: "10px", marginTop: "8px", display: "flex", flexDirection: "column", gap: "8px" }}>
                      {[
                        ["shalwarLength", "شلوار لمبائی"],
                        ["pancha", "پائنچہ"],
                        ["shalwarPocket", "شلوار پاکٹ"],
                      ].map(([key, label]) => (
                        <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <label htmlFor={`field-${key}`} style={{ fontWeight: 900 }}>{label}</label>
                          <input
                            id={`field-${key}`}
                            type="text"
                            value={form[key as keyof typeof emptyForm] || ""}
                            onChange={(e) => handleFieldChange(key as keyof typeof emptyForm, e.target.value)}
                            style={shortBoxInput}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginTop: "12px" }}>
                  <input type="text" value={form.totalAmount || ""} onChange={(e) => handleFieldChange("totalAmount", e.target.value)} placeholder="ٹوٹل بل اماؤنٹ (مثلاً 10000)" style={fullBoxInput} />
                  <input type="text" value={form.receivedMoney || ""} onChange={(e) => handleFieldChange("receivedMoney", e.target.value)} placeholder="ایڈوانس / ریسیو رقم (مثلاً 6000)" style={fullBoxInput} />
                  <input type="text" value={form.balanceAmount || ""} onChange={(e) => handleFieldChange("balanceAmount", e.target.value)} placeholder="بقایا بیلنس" style={fullBoxInput} />
                </div>

                {formAutoCalculation.hasCalculated && (
                  <div
                    style={{
                      marginTop: "14px",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      backgroundColor: "#f8fafc",
                      border: "2px solid #334155",
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "12px",
                      fontSize: "15px",
                      fontWeight: 900,
                    }}
                  >
                    <span>ٹوٹل بل: {parseAmountNumber(form.totalAmount).toLocaleString()}</span>
                    <span style={{ color: "#15803d" }}>
                      ریسیو رقم: {parseAmountNumber(form.receivedMoney).toLocaleString()}
                    </span>
                    <span style={{ color: "#dc2626" }}>
                      بقایا بیلنس: {formAutoCalculation.calculatedBalance.toLocaleString()}
                    </span>
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: selectedTheme.primaryColor,
                      color: "#ffffff",
                      border: "none",
                      padding: "11px 20px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "16px",
                      fontWeight: 900,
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
                        backgroundColor: "#475569",
                        color: "#ffffff",
                        border: "none",
                        padding: "11px 18px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "15px",
                        fontWeight: 900,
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
                      borderRight: `5px solid ${selectedTheme.primaryColor}`,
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
                        <strong style={{ fontSize: "18px", fontWeight: 900 }}>
                          {rec.name || "بغیر نام"}
                        </strong>{" "}
                        <span style={{ color: "#334155", fontWeight: 700 }}>
                          ({rec.phone || "نمبر موجود نہیں"})
                        </span>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: "#475569" }}>
                          بکنگ: {rec.bookingNo || "-"} • آرڈر ریسیو ڈیٹ: {rec.date || "-"} •
                          ڈیلیوری ڈیٹ: {rec.customerReceiveDate || "-"} • سوٹ: {rec.gaj || "-"} •
                          ٹوٹل بل: {rec.totalAmount || "-"} • ریسیو: {rec.receivedMoney || "0"} •
                          بقایا بیلنس: {rec.balanceAmount || "0"} • {rec.updatedAt}
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleEditRecord(rec)}
                          style={{
                            padding: "8px 14px",
                            borderRadius: "6px",
                            border: "1px solid #581c87",
                            backgroundColor: "#7e22ce",
                            color: "#ffffff",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: 900,
                            boxShadow: "0 2px 0 #4c1d95",
                          }}
                        >
                          ایڈٹ
                        </button>

                        <button
                          type="button"
                          onClick={() => printReceipt(rec)}
                          style={{
                            padding: "8px 14px",
                            borderRadius: "6px",
                            border: "1px solid #9a3412",
                            backgroundColor: "#ea580c",
                            color: "#ffffff",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: 900,
                            boxShadow: "0 2px 0 #9a3412",
                          }}
                        >
                          پرنٹ رسید
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openWhatsApp(rec.phone, buildCustomerBookingReceipt(rec))
                          }
                          style={{
                            padding: "8px 14px",
                            borderRadius: "6px",
                            border: "1px solid #14532d",
                            backgroundColor: "#16a34a",
                            color: "#ffffff",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: 900,
                            boxShadow: "0 2px 0 #14532d",
                          }}
                        >
                          کسٹمر رسید واٹس ایپ
                        </button>

                        <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                          <input
                            type="tel"
                            value={customTargetPhones[rec.id] || ""}
                            onChange={(e) =>
                              setCustomTargetPhones((prev) => ({
                                ...prev,
                                [rec.id]: e.target.value,
                              }))
                            }
                            placeholder="نمبر لکھیں (0300...)"
                            style={{
                              padding: "7px 10px",
                              borderRadius: "6px",
                              border: "1px solid #475569",
                              backgroundColor: "#f8fafc",
                              fontSize: "14px",
                              fontWeight: 700,
                              width: "165px",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const targetPhone = (customTargetPhones[rec.id] || "").trim();
                              if (!targetPhone) {
                                setStatusMessage("براہِ کرم پہلے وہ نمبر لکھیں جس پر واٹس ایپ بھیجنا ہے۔");
                                return;
                              }
                              openWhatsApp(targetPhone, buildFullMeasurementMessage(rec));
                            }}
                            style={{
                              padding: "8px 14px",
                              borderRadius: "6px",
                              border: "1px solid #1e3a8a",
                              backgroundColor: "#2563eb",
                              color: "#ffffff",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: 900,
                              boxShadow: "0 2px 0 #1e3a8a",
                            }}
                          >
                            اس نمبر پر واٹس ایپ
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec)}
                          style={{
                            padding: "8px 14px",
                            borderRadius: "6px",
                            border: "1px solid #7f1d1d",
                            backgroundColor: "#dc2626",
                            color: "#ffffff",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: 900,
                            boxShadow: "0 2px 0 #7f1d1d",
                          }}
                        >
                          ڈیلیٹ کریں
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: "12px",
                        fontSize: "16px",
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
                          <span style={{ fontWeight: 900, whiteSpace: "nowrap" }}>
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
                          <span style={{ fontWeight: 900, whiteSpace: "nowrap" }}>
                            {rec[step.key] || "-"}
                          </span>
                        </div>
                      ))}

                      <div
                        style={{
                          marginTop: "6px",
                          padding: "8px 10px",
                          borderRadius: "8px",
                          backgroundColor: "#f8fafc",
                          border: "1px solid #cbd5e1",
                          display: "flex",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "10px",
                          fontSize: "15px",
                          fontWeight: 900,
                        }}
                      >
                        <span>ٹوٹل بل: {rec.totalAmount || "-"}</span>
                        <span style={{ color: "#15803d" }}>
                          ریسیو رقم: {rec.receivedMoney || "0"}
                        </span>
                        <span style={{ color: "#dc2626" }}>
                          بقایا بیلنس: {rec.balanceAmount || "0"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const shortBoxInput: React.CSSProperties = {
  width: "120px",
  padding: "4px 6px",
  border: "none",
  borderBottom: "1.5px solid #0f172a",
  backgroundColor: "transparent",
  fontSize: "15px",
  fontWeight: 700,
  textAlign: "center",
  outline: "none",
};

const fullBoxInput: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #64748b",
  fontSize: "15px",
  fontWeight: 700,
};

const micBtn: React.CSSProperties = {
  padding: "6px 10px",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#16a34a",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 900,
  fontSize: "12px",
};

const micBtnBlue: React.CSSProperties = {
  padding: "6px 10px",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#2563eb",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 1200,
  fontSize: "14px",
};
