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

const FORM_FIELDS: Array<{
  key: keyof Omit<TailorRecord, "id" | "updatedAt" | "khataHistory">;
  label: string;
  hint: string;
}> = [
  { key: "bookingNo", label: "بکنگ نمبر", hint: "مثلاً 14056" },
  { key: "date", label: "آرڈر ریسیو ڈیٹ", hint: "مثلاً 16-12-2026" },
  { key: "name", label: "نام", hint: "کسٹمر کا نام" },
  { key: "phone", label: "موبائل نمبر", hint: "0300..." },
  { key: "customerReceiveDate", label: "ڈیلیوری ڈیٹ", hint: "مثلاً 23-12-2026" },
  { key: "gaj", label: "سوٹ", hint: "مثلاً 1 سوٹ / 2 سوٹ" },
  { key: "qameezLength", label: "لمبائی قمیض", hint: "انچ" },
  { key: "sleeve", label: "بازو", hint: "انچ" },
  { key: "shoulder", label: "تیرہ", hint: "انچ" },
  { key: "collarOrNeck", label: "گلا", hint: "بین یا کالر" },
  { key: "chest", label: "چھاتی", hint: "انچ" },
  { key: "waist", label: "کمر", hint: "انچ" },
  { key: "damans", label: "گھیرا", hint: "انچ" },
  { key: "ban", label: "بین", hint: "بین کی تفصیل یا سائز" },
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
  { key: "totalAmount", label: "ٹوٹل بل اماؤنٹ", hint: "مثلاً 10000" },
  { key: "receivedMoney", label: "ایڈوانس / ریسیو رقم", hint: "مثلاً 6000" },
  { key: "balanceAmount", label: "بقایا بیلنس", hint: "آٹو حساب یا رقم لکھیں" },
];

const MEASUREMENT_STEPS: Array<{
  key: keyof Omit<TailorRecord, "id" | "updatedAt" | "khataHistory">;
  label: string;
}> = [
  { key: "qameezLength", label: "لمبائی قمیض" },
  { key: "sleeve", label: "بازو" },
  { key: "shoulder", label: "تیرہ" },
  { key: "collarOrNeck", label: "گلا" },
  { key: "chest", label: "چھاتی" },
  { key: "waist", label: "کمر" },
  { key: "damans", label: "گھیرا" },
  { key: "ban", label: "بین" },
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
