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
  { key: "gaj", label: "سوٹ" },
  { key: "customerReceiveDate", label: "ڈیلیوری ڈیٹ" },
  { key: "qameezLength", label: "لمبائی قمیض" },
  { key: "sleeve", label: "بازو" },
  { key: "kandha", label: "کندھا" },
  { key: "shoulder", label: "تیرہ" },
  { key: "collarOrNeck", label: "گلا" },
  { key: "chest", label: "چھاتی" },
  { key: "waist", label: "کمر" },
  { key: "damans", label: "گھیرا" },
  { key: "shalwarDamans", label: "شلوار گھیرا" },
  { key: "ban", label: "بین" },
  { key: "shalwarLength", label: "شلوار لمبائی" },
  { key: "pancha", label: "پائنچہ" },
  { key: "shalwarPocket", label: "شلوار پاکٹ" },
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

  // پرنٹ رسید — مین پیج کے بالکل عین مطابق سی ایس ایس اور لے آؤٹ (کندھا بازو کے عین سامنے)
  const printReceipt = (rec: TailorRecord) => {
    const safe = (v?: string) =>
      String(v || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const receiptHtml = `
      <!DOCTYPE html>
      <html lang="ur" dir="rtl">
      <head>
        <meta charset="UTF-8" />
        <title>Receipt - ${safe(rec.bookingNo || rec.name || "Zafar Tailor")}</title>
        <style>
          @page { size: A4; margin: 10mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 12px;
            background: #ffffff;
            color: #0f172a;
            font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', Tahoma, sans-serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .slip {
            width: 100%;
            max-width: 960px;
            margin: 0 auto;
            background: #ffffff;
            border: 2px solid #222222;
            border-radius: 16px;
            overflow: hidden;
          }
          .hdr {
            display: grid;
            grid-template-columns: 1fr 1fr;
            border-bottom: 2px solid #222222;
          }
          .hdr-col-r {
            padding: 10px 14px;
            border-left: 2px solid #222222;
          }
          .hdr-col-l {
            padding: 10px 14px;
          }
          .row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 7px;
            min-height: 33px;
            font-size: 14px;
          }
          .row:last-child { margin-bottom: 0; }
          .lbl {
            min-width: 96px;
            font-weight: 900;
            white-space: nowrap;
            color: #0f172a;
          }
          .val {
            flex: 1;
            min-width: 70px;
            padding: 4px 6px;
            border-bottom: 1.5px solid #222222;
            font-size: 15px;
            font-weight: 700;
            min-height: 24px;
          }
          .body {
            display: grid;
            grid-template-columns: 1fr 1fr;
            border-bottom: 2px solid #222222;
          }
          .col-r {
            padding: 12px 14px;
            border-left: 2px dotted #222222;
          }
          .col-l {
            padding: 12px 14px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .brand {
            display: inline-block;
            background: #111111;
            color: #ffffff;
            padding: 4px 14px;
            border-radius: 6px;
            font-size: 19px;
            font-weight: 900;
            margin-bottom: 8px;
          }
          .kandha-spacer {
            height: 80px;
          }
          .note-box {
            border: 1.5px solid #222222;
            border-radius: 8px;
            padding: 8px 10px;
            min-height: 128px;
            margin-bottom: 12px;
            font-size: 14px;
            font-weight: 700;
            white-space: pre-wrap;
          }
          .note-title {
            font-size: 14px;
            font-weight: 900;
            margin-bottom: 6px;
            border-bottom: 1px dashed #cbd5e1;
            padding-bottom: 4px;
          }
          .sep {
            border-top: 2px dashed #222222;
            margin: 8px 0;
          }
          .ftr {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            padding: 10px 14px;
            gap: 12px;
            background: #f8fafc;
          }
          .ftr .row { margin-bottom: 0; }
        </style>
      </head>
      <body>
        <div class="slip">
          <div class="hdr">
            <div class="hdr-col-r">
              <div class="row"><span class="lbl">بکنگ نمبر</span><span class="val">${safe(rec.bookingNo)}</span></div>
              <div class="row"><span class="lbl">نام</span><span class="val">${safe(rec.name)}</span></div>
            </div>
            <div class="hdr-col-l">
              <div class="row"><span class="lbl">آرڈر ریسیو ڈیٹ</span><span class="val">${safe(rec.date)}</span></div>
              <div class="row"><span class="lbl">موبائل نمبر</span><span class="val">${safe(rec.phone)}</span></div>
            </div>
          </div>

          <div class="body">
            <div class="col-r">
              <div class="row"><span class="lbl">سوٹ</span><span class="val">${safe(rec.gaj)}</span></div>
              <div class="row"><span class="lbl">ڈیلیوری ڈیٹ</span><span class="val">${safe(rec.customerReceiveDate)}</span></div>
              <div class="row"><span class="lbl">لمبائی قمیض</span><span class="val">${safe(rec.qameezLength)}</span></div>
              <div class="row"><span class="lbl">بازو</span><span class="val">${safe(rec.sleeve)}</span></div>
              <div class="row"><span class="lbl">تیرہ</span><span class="val">${safe(rec.shoulder)}</span></div>
              <div class="row"><span class="lbl">گلا</span><span class="val">${safe(rec.collarOrNeck)}</span></div>
              <div class="row"><span class="lbl">چھاتی</span><span class="val">${safe(rec.chest)}</span></div>
              <div class="row"><span class="lbl">کمر</span><span class="val">${safe(rec.waist)}</span></div>
              <div class="row"><span class="lbl">گھیرا</span><span class="val">${safe(rec.damans)}</span></div>
              <div class="row"><span class="lbl">بین</span><span class="val">${safe(rec.ban)}</span></div>
              <div class="sep"></div>
              <div class="row"><span class="lbl">شلوار لمبائی</span><span class="val">${safe(rec.shalwarLength)}</span></div>
              <div class="row"><span class="lbl">پائنچہ</span><span class="val">${safe(rec.pancha)}</span></div>
              <div class="row"><span class="lbl">شلوار پاکٹ</span><span class="val">${safe(rec.shalwarPocket)}</span></div>
            </div>

            <div class="col-l">
              <div>
                <div class="brand">ظفر ٹیلر</div>
                <div class="kandha-spacer"></div>
                <div class="row" style="margin-bottom:10px;">
                  <span class="lbl">کندھا</span>
                  <span class="val">${safe(rec.kandha)}</span>
                </div>
                <div class="note-box">
                  <div class="note-title">نوٹ</div>
                  <div>${safe(rec.notes)}</div>
                </div>
              </div>
              <div>
                <div class="sep"></div>
                <div class="row"><span class="lbl">شلوار گھیرا</span><span class="val">${safe(rec.shalwarDamans)}</span></div>
                <div class="row"><span class="lbl">کف چوڑائی</span><span class="val">${safe(rec.cuffWidth)}</span></div>
                <div class="row"><span class="lbl">پٹی چوڑائی</span><span class="val">${safe(rec.pattiWidth)}</span></div>
                <div class="row"><span class="lbl">سامنے پاکٹ</span><span class="val">${safe(rec.frontPocket)}</span></div>
                <div class="row"><span class="lbl">سائیڈ پاکٹ</span><span class="val">${safe(rec.sidePocket)}</span></div>
              </div>
            </div>
          </div>

          <div class="ftr">
            <div class="row"><span class="lbl">ٹوٹل بل اماؤنٹ</span><span class="val">${safe(rec.totalAmount || "-")}</span></div>
            <div class="row"><span class="lbl">ایڈوانس / ریسیو رقم</span><span class="val">${safe(rec.receivedMoney || "0")}</span></div>
            <div class="row"><span class="lbl">بقایا بیلنس</span><span class="val">${safe(rec.balanceAmount || "0")}</span></div>
          </div>
        </div>
        <script>
          window.onload = function () {
            setTimeout(function () { window.print(); }, 150);
          };
        </script>
      </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=980,height=880");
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
      <div style={{ maxWidth: "1020px", margin: "0 auto" }}>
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
                  gridTemplateColumns: "1fr 1fr",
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
                            <span style={pillStyle("#eff6ff", "#1d4ed8")}>
                              ٹوٹل بل: {rec.totalAmount || "-"}
                            </span>
                            <span style={pillStyle("#f0fdf4", "#15803d")}>
                              ایڈوانس / ریسیو: {rec.receivedMoney || "0"}
                            </span>
                            <span style={pillStyle("#fef2f2", "#dc2626")}>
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
                            style={smallInputStyle(155)}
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
                            style={smallInputStyle(175)}
                          />
                          <button
                            type="button"
                            onClick={() => handleAddKhataInstallment(rec)}
                            style={actionBtnStyle("#15803d", "#14532d")}
                          >
                            پیمنٹ جمع کریں
                          </button>
                          <button
                            type="button"
                            onClick={() => openWhatsApp(rec.phone, buildCustomerBookingReceipt(rec))}
                            style={actionBtnStyle("#2563eb", "#1e3a8a")}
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
                  border: "2px solid #222",
                  borderRadius: "16px",
                  overflow: "hidden",
                  marginBottom: "18px",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    borderBottom: "2px solid #222",
                  }}
                >
                  <div style={{ padding: "10px 14px", borderLeft: "2px solid #222" }}>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>بکنگ نمبر</span>
                      <input
                        type="text"
                        value={form.bookingNo}
                        onChange={(e) => handleFieldChange("bookingNo", e.target.value)}
                        placeholder="مثلاً 14056"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>نام</span>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => handleFieldChange("name", e.target.value)}
                        placeholder="کسٹمر کا نام"
                        style={slipValStyle}
                      />
                      <button
                        type="button"
                        onClick={() => startVoiceInput("name", "ur-PK")}
                        style={miniMicStyle("#16a34a")}
                      >
                        {listeningField === "name-ur-PK" ? "🎙️" : "🎤 اردو"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startVoiceInput("name", "en-US")}
                        style={miniMicStyle("#2563eb")}
                      >
                        {listeningField === "name-en-US" ? "🎙️" : "🎤 EN"}
                      </button>
                    </div>
                  </div>

                  <div style={{ padding: "10px 14px" }}>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>آرڈر ریسیو ڈیٹ</span>
                      <input
                        type="text"
                        value={form.date}
                        onChange={(e) => handleFieldChange("date", e.target.value)}
                        placeholder="مثلاً 16-12-2026"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>موبائل نمبر</span>
                      <input
                        type="text"
                        value={form.phone}
                        onChange={(e) => handleFieldChange("phone", e.target.value)}
                        placeholder="0300..."
                        style={slipValStyle}
                      />
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    borderBottom: "2px solid #222",
                  }}
                >
                  <div style={{ padding: "12px 14px", borderLeft: "2px dotted #222" }}>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>سوٹ</span>
                      <input
                        type="text"
                        value={form.gaj}
                        onChange={(e) => handleFieldChange("gaj", e.target.value)}
                        placeholder="مثلاً 1 سوٹ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>ڈیلیوری ڈیٹ</span>
                      <input
                        type="text"
                        value={form.customerReceiveDate}
                        onChange={(e) => handleFieldChange("customerReceiveDate", e.target.value)}
                        placeholder="مثلاً 23-12-2026"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>لمبائی قمیض</span>
                      <input
                        type="text"
                        value={form.qameezLength}
                        onChange={(e) => handleFieldChange("qameezLength", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>بازو</span>
                      <input
                        type="text"
                        value={form.sleeve}
                        onChange={(e) => handleFieldChange("sleeve", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>تیرہ</span>
                      <input
                        type="text"
                        value={form.shoulder}
                        onChange={(e) => handleFieldChange("shoulder", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>گلا</span>
                      <input
                        type="text"
                        value={form.collarOrNeck}
                        onChange={(e) => handleFieldChange("collarOrNeck", e.target.value)}
                        placeholder="بین یا کالر"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>چھاتی</span>
                      <input
                        type="text"
                        value={form.chest}
                        onChange={(e) => handleFieldChange("chest", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>کمر</span>
                      <input
                        type="text"
                        value={form.waist}
                        onChange={(e) => handleFieldChange("waist", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>گھیرا</span>
                      <input
                        type="text"
                        value={form.damans}
                        onChange={(e) => handleFieldChange("damans", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>بین</span>
                      <input
                        type="text"
                        value={form.ban || ""}
                        onChange={(e) => handleFieldChange("ban", e.target.value)}
                        placeholder="بین کی تفصیل یا سائز"
                        style={slipValStyle}
                      />
                    </div>

                    <div style={{ borderTop: "2px dashed #222", margin: "8px 0" }} />

                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>شلوار لمبائی</span>
                      <input
                        type="text"
                        value={form.shalwarLength}
                        onChange={(e) => handleFieldChange("shalwarLength", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>پائنچہ</span>
                      <input
                        type="text"
                        value={form.pancha}
                        onChange={(e) => handleFieldChange("pancha", e.target.value)}
                        placeholder="انچ"
                        style={slipValStyle}
                      />
                    </div>
                    <div style={slipRowStyle}>
                      <span style={slipLblStyle}>شلوار پاکٹ</span>
                      <input
                        type="text"
                        value={form.shalwarPocket}
                        onChange={(e) => handleFieldChange("shalwarPocket", e.target.value)}
                        placeholder="تعداد یا تفصیل"
                        style={slipValStyle}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "12px 14px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "inline-block",
                          backgroundColor: "#111",
                          color: "#fff",
                          padding: "4px 14px",
                          borderRadius: "6px",
                          fontSize: "19px",
                          fontWeight: 900,
                          marginBottom: "8px",
                        }}
                      >
                        ظفر ٹیلر
                      </div>

                      <div style={{ height: "78px" }} />

                      <div
                        style={{
                          ...slipRowStyle,
                          minHeight: "36px",
                          marginBottom: "10px",
                        }}
                      >
                        <span style={slipLblStyle}>کندھا</span>
                        <input
                          type="text"
                          value={form.kandha}
                          onChange={(e) => handleFieldChange("kandha", e.target.value)}
                          placeholder="انچ"
                          style={slipValStyle}
                        />
                      </div>

                      <div
                        style={{
                          border: "1.5px solid #222",
                          borderRadius: "8px",
                          padding: "8px",
                          marginBottom: "12px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "6px",
                            gap: "6px",
                          }}
                        >
                          <strong style={{ fontSize: "14px" }}>نوٹ</strong>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              onClick={() => startVoiceInput("notes", "ur-PK")}
                              style={miniMicStyle("#16a34a")}
                            >
                              {listeningField === "notes-ur-PK" ? "سن رہا ہے..." : "🎤 اردو"}
                            </button>
                            <button
                              type="button"
                              onClick={() => startVoiceInput("notes", "en-US")}
                              style={miniMicStyle("#2563eb")}
                            >
                              {listeningField === "notes-en-US" ? "Listening..." : "🎤 EN"}
                            </button>
                          </div>
                        </div>
                        <textarea
                          value={form.notes}
                          onChange={(e) => handleFieldChange("notes", e.target.value)}
                          placeholder="یہاں نوٹ لکھیں یا مائیک سے بولیں..."
                          rows={4}
                          style={{
                            width: "100%",
                            border: "none",
                            outline: "none",
                            resize: "vertical",
                            fontSize: "14px",
                            fontWeight: 700,
                            fontFamily: "inherit",
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div style={{ borderTop: "2px dashed #222", margin: "6px 0 8px" }} />
                      <div style={slipRowStyle}>
                        <span style={slipLblStyle}>شلوار گھیرا</span>
                        <input
                          type="text"
                          value={form.shalwarDamans}
                          onChange={(e) => handleFieldChange("shalwarDamans", e.target.value)}
                          placeholder="انچ"
                          style={slipValStyle}
                        />
                      </div>
                      <div style={slipRowStyle}>
                        <span style={slipLblStyle}>کف چوڑائی</span>
                        <input
                          type="text"
                          value={form.cuffWidth}
                          onChange={(e) => handleFieldChange("cuffWidth", e.target.value)}
                          placeholder="انچ"
                          style={slipValStyle}
                        />
                      </div>
                      <div style={slipRowStyle}>
                        <span style={slipLblStyle}>پٹی چوڑائی</span>
                        <input
                          type="text"
                          value={form.pattiWidth}
                          onChange={(e) => handleFieldChange("pattiWidth", e.target.value)}
                          placeholder="انچ"
                          style={slipValStyle}
                        />
                      </div>
                      <div style={slipRowStyle}>
                        <span style={slipLblStyle}>سامنے پاکٹ</span>
                        <input
                          type="text"
                          value={form.frontPocket}
                          onChange={(e) => handleFieldChange("frontPocket", e.target.value)}
                          placeholder="تعداد یا تفصیل"
                          style={slipValStyle}
                        />
                      </div>
                      <div style={slipRowStyle}>
                        <span style={slipLblStyle}>سائیڈ پاکٹ</span>
                        <input
                          type="text"
                          value={form.sidePocket}
                          onChange={(e) => handleFieldChange("sidePocket", e.target.value)}
                          placeholder="تعداد یا تفصیل"
                          style={slipValStyle}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    padding: "10px 14px",
                    gap: "12px",
                    backgroundColor: "#f8fafc",
                  }}
                >
                  <div style={slipRowStyle}>
                    <span style={slipLblStyle}>ٹوٹل بل اماؤنٹ</span>
                    <input
                      type="text"
                      value={form.totalAmount || ""}
                      onChange={(e) => handleFieldChange("totalAmount", e.target.value)}
                      placeholder="مثلاً 10000"
                      style={slipValStyle}
                    />
                  </div>
                  <div style={slipRowStyle}>
                    <span style={slipLblStyle}>ایڈوانس / ریسیو رقم</span>
                    <input
                      type="text"
                      value={form.receivedMoney || ""}
                      onChange={(e) => handleFieldChange("receivedMoney", e.target.value)}
                      placeholder="مثلاً 6000"
                      style={slipValStyle}
                    />
                  </div>
                  <div style={slipRowStyle}>
                    <span style={slipLblStyle}>بقایا بیلنس</span>
                    <input
                      type="text"
                      value={form.balanceAmount || ""}
                      onChange={(e) => handleFieldChange("balanceAmount", e.target.value)}
                      placeholder="آٹو حساب یا رقم"
                      style={slipValStyle}
                    />
                  </div>
                </div>

                {formAutoCalculation.hasCalculated && (
                  <div
                    style={{
                      padding: "10px 14px",
                      borderTop: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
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

                <div style={{ display: "flex", gap: "10px", padding: "12px 14px", flexWrap: "wrap" }}>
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
                          style={actionBtnStyle("#7e22ce", "#4c1d95")}
                        >
                          ایڈٹ
                        </button>

                        <button
                          type="button"
                          onClick={() => printReceipt(rec)}
                          style={actionBtnStyle("#ea580c", "#9a3412")}
                        >
                          پرنٹ رسید
                        </button>

                        <button
                          type="button"
                          onClick={() => openWhatsApp(rec.phone, buildCustomerBookingReceipt(rec))}
                          style={actionBtnStyle("#16a34a", "#14532d")}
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
                            style={smallInputStyle(165)}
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
                            style={actionBtnStyle("#2563eb", "#1e3a8a")}
                          >
                            اس نمبر پر واٹس ایپ
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec)}
                          style={actionBtnStyle("#dc2626", "#7f1d1d")}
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
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "8px 16px",
                      }}
                    >
                      {MEASUREMENT_STEPS.map((step, idx) => (
                        <div
                          key={step.key}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            borderBottom: "1px dashed #cbd5e1",
                            padding: "4px 2px",
                          }}
                        >
                          <span style={{ fontWeight: 900 }}>
                            {idx + 1}. {step.label}
                          </span>
                          <span style={{ fontWeight: 900 }}>{rec[step.key] || "-"}</span>
                        </div>
                      ))}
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

const slipRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  marginBottom: "6px",
  fontSize: "14px",
};

const slipLblStyle: React.CSSProperties = {
  minWidth: "96px",
  fontWeight: 900,
  whiteSpace: "nowrap",
  color: "#0f172a",
};

const slipValStyle: React.CSSProperties = {
  flex: 1,
  minWidth: "70px",
  padding: "4px 6px",
  border: "none",
  borderBottom: "1.5px solid #222",
  backgroundColor: "transparent",
  fontSize: "15px",
  fontWeight: 700,
  outline: "none",
};

function miniMicStyle(bg: string): React.CSSProperties {
  return {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: bg,
    color: "#fff",
    fontSize: "12px",
    fontWeight: 800,
    cursor: "pointer",
    whiteSpace: "nowrap",
  };
}

function actionBtnStyle(bg: string, border: string): React.CSSProperties {
  return {
    padding: "8px 14px",
    borderRadius: "6px",
    border: `1px solid ${border}`,
    backgroundColor: bg,
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 900,
    boxShadow: `0 2px 0 ${border}`,
  };
}

function smallInputStyle(width: number): React.CSSProperties {
  return {
    padding: "7px 10px",
    borderRadius: "6px",
    border: "1px solid #475569",
    backgroundColor: "#f8fafc",
    fontSize: "14px",
    fontWeight: 700,
    width: `${width}px`,
  };
}

function pillStyle(bg: string, color: string): React.CSSProperties {
  return {
    padding: "6px 12px",
    borderRadius: "6px",
    backgroundColor: bg,
    color,
    fontSize: "14px",
    fontWeight: 900,
  };
}
