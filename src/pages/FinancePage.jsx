import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  Clock,
  ExternalLink,
} from "lucide-react";
import { formatCurrency, calculateWealthSummary } from "../utils/currency";
import { getTodayISO } from "../utils/dateHelpers";
import BusinessPlanDetails from "./finance/BusinessPlanDetails";
import DailyBusinessLogs from "./finance/DailyBusinessLogs";
import MiceTab from "./finance/MiceTab";

const RICH_SOURCES = ["Job", "Investment", "Business", "Saving"];
const WEALTH_TYPES = ["Tanah", "Kebun", "Properti", "Kendaraan", "Lainnya"];
const INCOME_CATEGORIES = ["Kerja", "Bisnis", "Investasi", "Lainnya"];

const EMPTY_PLAN_FORM = {
  name: "",
  initialCapital: "",
  duration: "",
  tam: "",
  sam: "",
  som: "",
  unitHpp: "",
  unitPrice: "",
  unitRisk: "",
  referenceLink: "",
  bmcImage: "",
  capitalUsagePlan: "",
  continueOrCloseReason: "",
  specialNotes: "",
  status: "TERUS DIJALANKAN",
};

const EMPTY_RICH_FORM = {
  source: "Job",
  name: "",
  amount: "",
  description: "",
};

const EMPTY_ASSET_FORM = {
  description: "",
  type: "Tanah",
  capacity: "",
  accValue: "",
  note: "",
};

export default function FinancePage({
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
}) {
  const fin = profile.finance || {
    currency: "IDR",
    usdRate: 16000,
    includeBusinessProfitInWealth: true,
    targetWealth: 1500000000,
    incomes: [],
    expenses: [],
    richItems: [],
    wealthAssets: [],
    businessPlans: [],
    dailyBusinessLogs: [],
    miceEvents: [],
  };

  const [subTab, setSubTab] = useState("overview");
  const [richFilter, setRichFilter] = useState("Semua");

  const [incomeForm, setIncomeForm] = useState({
    category: "Kerja",
    label: "",
    amount: "",
  });
  const [expenseForm, setExpenseForm] = useState({ label: "", amount: "" });
  const [richForm, setRichForm] = useState(EMPTY_RICH_FORM);
  const [assetForm, setAssetForm] = useState(EMPTY_ASSET_FORM);

  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN_FORM);

  const summary = calculateWealthSummary(fin);

  const richItems = fin.richItems || [];
  const wealthAssets = fin.wealthAssets || [];
  const incomes = fin.incomes || [];
  const expenses = fin.expenses || [];
  const businessPlans = fin.businessPlans || [];

  const totalRich = richItems.reduce((acc, i) => acc + (Number(i.amount) || 0), 0);
  const totalWealthAssets = wealthAssets.reduce(
    (acc, i) => acc + (Number(i.accValue) || 0),
    0
  );
  const combinedWealth = totalRich + totalWealthAssets;
  const targetWealth = Number(fin.targetWealth) || 0;
  const combinedPct =
    targetWealth > 0 ? Math.min(100, Math.round((combinedWealth / targetWealth) * 100)) : 0;

  const dailyBusinessProfit = (fin.dailyBusinessLogs || []).reduce((acc, log) => {
    const val = Number(log.amount) || 0;
    return log.type === "Loss" ? acc - val : acc + val;
  }, 0);

  const miceNetProfit = (fin.miceEvents || []).reduce((acc, ev) => {
    const rev = (Number(ev.ticketRevenue) || 0) + (Number(ev.sponsorRevenue) || 0);
    const budget = (ev.budgetItems || []).reduce(
      (s, x) =>
        s +
        (Number(x.qty) || 0) * (Number(x.freq) || 1) * (Number(x.unitCost) || 0),
      0
    );
    return acc + (rev - budget);
  }, 0);

  const remainingToTarget = Math.max(0, targetWealth - (summary.currentWealth || 0));

  const updateFinance = (patch) => {
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          finance: { ...fin, ...patch },
        },
      },
    });
  };

  // --- Handlers: RICH ---
  const handleAddRich = (e) => {
    e.preventDefault();
    if (!richForm.name.trim() || !richForm.amount) return;
    const item = {
      id: "rich_" + Date.now(),
      source: richForm.source,
      name: richForm.name.trim(),
      amount: Number(richForm.amount) || 0,
      description: richForm.description.trim(),
    };
    updateFinance({ richItems: [item, ...richItems] });
    setRichForm(EMPTY_RICH_FORM);
    notify("Sumber RICH ditambahkan!");
  };

  const handleLoadSampleRich = () => {
    const samples = [
      {
        id: "rich_s1_" + Date.now(),
        source: "Job",
        name: "Gaji & Tunjangan Bulanan",
        amount: 25000000,
        description: "Pendapatan utama bulanan",
      },
      {
        id: "rich_s2_" + Date.now(),
        source: "Investment",
        name: "Reksadana & Saham",
        amount: 50000000,
        description: "Portofolio jangka menengah",
      },
      {
        id: "rich_s3_" + Date.now(),
        source: "Business",
        name: "Kas Operasional Usaha",
        amount: 30000000,
        description: "Modal kerja & laba ditahan",
      },
      {
        id: "rich_s4_" + Date.now(),
        source: "Saving",
        name: "Dana Darurat",
        amount: 45000000,
        description: "Rekening tabungan likuid",
      },
    ];
    updateFinance({ richItems: [...samples, ...richItems] });
    notify("Contoh data RICH dimuat!");
  };

  // --- Handlers: WEALTH ASSETS (WCC) ---
  const handleAddAsset = (e) => {
    e.preventDefault();
    if (!assetForm.description.trim() || !assetForm.accValue) return;
    const item = {
      id: "wcc_" + Date.now(),
      description: assetForm.description.trim(),
      type: assetForm.type,
      capacity: assetForm.capacity.trim() || "-",
      accValue: Number(assetForm.accValue) || 0,
      note: assetForm.note.trim(),
    };
    updateFinance({ wealthAssets: [item, ...wealthAssets] });
    setAssetForm(EMPTY_ASSET_FORM);
    notify("Aset Wealth (WCC) ditambahkan!");
  };

  const handleLoadSampleAssets = () => {
    const samples = [
      {
        id: "wcc_s1_" + Date.now(),
        description: "Kebun Vanili",
        type: "Kebun",
        capacity: "500 bibit produktif",
        accValue: 180000000,
        note: "Potensi panen tahunan",
      },
      {
        id: "wcc_s2_" + Date.now(),
        description: "Tanah Kavling Produktif",
        type: "Tanah",
        capacity: "30 x 25 m (750 m²)",
        accValue: 450000000,
        note: "Akses jalan utama, sertifikat SHM",
      },
    ];
    updateFinance({ wealthAssets: [...samples, ...wealthAssets] });
    notify("Contoh aset Wealth dimuat!");
  };

  // --- Handlers: Income / Expense ---
  const handleAddIncome = (e) => {
    e.preventDefault();
    if (!incomeForm.label.trim() || !incomeForm.amount) return;
    const entry = {
      id: "inc_" + Date.now(),
      category: incomeForm.category,
      label: incomeForm.label.trim(),
      amount: Number(incomeForm.amount) || 0,
      date: getTodayISO(),
    };
    updateFinance({ incomes: [entry, ...incomes] });
    setIncomeForm({ ...incomeForm, label: "", amount: "" });
    notify("Sumber pendapatan ditambahkan!");
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expenseForm.label.trim() || !expenseForm.amount) return;
    const entry = {
      id: "exp_" + Date.now(),
      label: expenseForm.label.trim(),
      amount: Number(expenseForm.amount) || 0,
      date: getTodayISO(),
    };
    updateFinance({ expenses: [entry, ...expenses] });
    setExpenseForm({ label: "", amount: "" });
    notify("Pengeluaran rutin ditambahkan!");
  };

  // --- Handlers: Business Plan ---
  const handleBmcUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPlanForm((prev) => ({ ...prev, bmcImage: reader.result }));
      notify("Gambar BMC berhasil dimuat!");
    };
    reader.readAsDataURL(file);
  };

  const handleSavePlan = (e) => {
    e.preventDefault();
    if (!planForm.name.trim()) return;

    const payload = {
      ...planForm,
      name: planForm.name.trim(),
      initialCapital: Number(planForm.initialCapital) || 0,
      unitHpp: Number(planForm.unitHpp) || 0,
      unitPrice: Number(planForm.unitPrice) || 0,
      unitRisk: Number(planForm.unitRisk) || 0,
    };

    const nextPlans = editingPlanId
      ? businessPlans.map((p) => (p.id === editingPlanId ? { ...p, ...payload } : p))
      : [{ id: "bp_" + Date.now(), ...payload }, ...businessPlans];

    updateFinance({ businessPlans: nextPlans });
    setEditingPlanId(null);
    setPlanForm(EMPTY_PLAN_FORM);
    notify(
      editingPlanId
        ? "Rencana bisnis diperbarui!"
        : "Rencana bisnis berhasil ditambahkan!"
    );
  };

  const handleEditPlan = (plan) => {
    setEditingPlanId(plan.id);
    setPlanForm({
      name: plan.name || "",
      initialCapital: plan.initialCapital ?? "",
      duration: plan.duration || "",
      tam: plan.tam || "",
      sam: plan.sam || "",
      som: plan.som || "",
      unitHpp: plan.unitHpp ?? "",
      unitPrice: plan.unitPrice ?? "",
      unitRisk: plan.unitRisk ?? "",
      referenceLink: plan.referenceLink || "",
      bmcImage: plan.bmcImage || "",
      capitalUsagePlan: plan.capitalUsagePlan || "",
      continueOrCloseReason: plan.continueOrCloseReason || "",
      specialNotes: plan.specialNotes || "",
      status: plan.status || "TERUS DIJALANKAN",
    });
  };

  const handleDeletePlan = (id) => {
    updateFinance({ businessPlans: businessPlans.filter((p) => p.id !== id) });
    notify("Rencana bisnis dihapus.");
  };

  const filteredRich =
    richFilter === "Semua"
      ? richItems
      : richItems.filter((item) => item.source === richFilter);

  const money = (val) => formatCurrency(val, fin.currency, fin.usdRate);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Switcher */}
      <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h1 className="text-lg sm:text-2xl font-bold">
            Arsitektur Keuangan, Rencana Bisnis & M.I.C.E
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Terintegrasi penuh: Arus Bersih Bulanan + Akumulasi Profit Bisnis
            Harian & Event M.I.C.E terhubung ke Target Wealth.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs w-full sm:w-auto">
            <span className="text-slate-500 whitespace-nowrap">Kurs 1 USD:</span>
            <input
              type="number"
              value={fin.usdRate || 16000}
              onChange={(e) =>
                updateFinance({ usdRate: Number(e.target.value) || 16000 })
              }
              className="w-full sm:w-20 bg-transparent font-bold outline-none min-w-0"
            />
          </div>
          <select
            value={fin.currency || "IDR"}
            onChange={(e) => updateFinance({ currency: e.target.value })}
            className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold"
          >
            <option value="IDR" className="text-slate-900">
              Mata Uang: Rp (IDR)
            </option>
            <option value="USD" className="text-slate-900">
              Mata Uang: $ (USD)
            </option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          {[
            { id: "overview", label: "1. Wealth, Pendapatan & Pengeluaran" },
            { id: "business", label: "2. Rencana Bisnis & Unit Ekonomi" },
            { id: "mice", label: "3. M.I.C.E (Event & RAB Sederhana)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                subTab === tab.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {subTab === "overview" && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 min-w-0">
                <div className="text-xs text-slate-500">Total Pendapatan Aktif</div>
                <div className="text-lg font-black text-emerald-500 mt-1 break-words">
                  {money(summary.totalIncome)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 min-w-0">
                <div className="text-xs text-slate-500">Total Pengeluaran Rutin</div>
                <div className="text-lg font-black text-rose-500 mt-1 break-words">
                  {money(summary.totalExpense)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 min-w-0">
                <div className="text-xs text-slate-500">Jumlah Wealth Saat Ini</div>
                <div className="text-lg font-black text-indigo-500 mt-1 break-words">
                  {money(summary.currentWealth)}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 break-words">
                  Profit Bisnis: {money(dailyBusinessProfit)} • MICE:{" "}
                  {money(miceNetProfit)}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 min-w-0">
                <div className="text-xs text-slate-500 mb-1">
                  Target Wealth (Basis IDR)
                </div>
                <input
                  type="number"
                  value={fin.targetWealth || ""}
                  onChange={(e) =>
                    updateFinance({ targetWealth: Number(e.target.value) || 0 })
                  }
                  placeholder="1500000000"
                  className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold"
                />
                <div className="text-[10px] text-amber-500 font-semibold mt-1 break-words">
                  Tersisa: {money(remainingToTarget)}
                </div>
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-500 cursor-pointer">
              <input
                type="checkbox"
                checked={fin.includeBusinessProfitInWealth !== false}
                onChange={(e) =>
                  updateFinance({
                    includeBusinessProfitInWealth: e.target.checked,
                  })
                }
                className="mt-0.5 shrink-0"
              />
              <span>
                Akumulasikan otomatis Net Profit Bisnis Harian & Event M.I.C.E
                ke dalam Total Wealth Saat Ini
              </span>
            </label>
          </div>
        )}
      </div>

      {/* ================= SUB TAB 1: OVERVIEW ================= */}
      {subTab === "overview" && (
        <div className="space-y-4 sm:space-y-6">
          {/* RICH & WEALTH Breakdown Summary */}
          <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                RICH & WEALTH Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                <strong>RICH</strong> = kekayaan berbentuk uang (Job,
                Investment, Business, Saving). <strong>WEALTH</strong> =
                kekayaan berbentuk nilai (tanah, kebun, aset fisik) yang
                dikonversi ke mata uang (ACC).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl border border-indigo-500/30 border-t-2 border-t-indigo-500 bg-slate-50/40 dark:bg-slate-900/40">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Total Rich
                </div>
                <div className="text-xl font-black mt-1 break-words">
                  {money(totalRich)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {richItems.length} sumber
                </div>
              </div>
              <div className="p-4 rounded-xl border border-purple-500/30 border-t-2 border-t-purple-500 bg-slate-50/40 dark:bg-slate-900/40">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Total WCC (Wealth)
                </div>
                <div className="text-xl font-black mt-1 break-words">
                  {money(totalWealthAssets)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {wealthAssets.length} aset
                </div>
              </div>
              <div className="p-4 rounded-xl border border-emerald-500/30 border-t-2 border-t-emerald-500 bg-slate-50/40 dark:bg-slate-900/40">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Kekayaan Gabungan
                </div>
                <div className="text-xl font-black mt-1 break-words">
                  {money(combinedWealth)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {combinedPct}% dari target {money(targetWealth)}
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-2 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${combinedPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 1A. RICH Breakdown */}
          <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold">
                1A. RICH Breakdown — Sumber, Nominal & Deskripsi
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {["Semua", ...RICH_SOURCES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setRichFilter(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                      richFilter === cat
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-300 dark:border-slate-700 text-slate-500"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredRich.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                <div className="font-bold text-sm">Belum ada data RICH</div>
                <p className="text-xs text-slate-500">
                  Tambahkan sumber lewat form di bawah, atau muat contoh (Job,
                  Investment, Business, Saving) untuk melihat tampilannya.
                </p>
                <button
                  type="button"
                  onClick={handleLoadSampleRich}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  Muat Contoh Data RICH
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredRich.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-bold uppercase">
                        {item.source}
                      </span>
                      <div className="font-bold text-sm mt-1 break-words">
                        {item.name}
                      </div>
                      {item.description && (
                        <div className="text-slate-500 break-words">
                          {item.description}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-emerald-500 whitespace-nowrap">
                        {money(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateFinance({
                            richItems: richItems.filter((r) => r.id !== item.id),
                          })
                        }
                        className="text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleAddRich}
              className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="text-xs font-bold">+ Add Sumber RICH</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Sumber
                  </label>
                  <select
                    value={richForm.source}
                    onChange={(e) =>
                      setRichForm({ ...richForm, source: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
                  >
                    {RICH_SOURCES.map((s) => (
                      <option key={s} value={s} className="text-slate-900">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Nama
                  </label>
                  <input
                    type="text"
                    placeholder="mis. Gaji, Reksadana"
                    value={richForm.name}
                    onChange={(e) =>
                      setRichForm({ ...richForm, name: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={richForm.amount}
                    onChange={(e) =>
                      setRichForm({ ...richForm, amount: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Deskripsi
                  </label>
                  <input
                    type="text"
                    placeholder="Catatan singkat..."
                    value={richForm.description}
                    onChange={(e) =>
                      setRichForm({ ...richForm, description: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                + Add
              </button>
            </form>
          </div>

          {/* 1B. WEALTH Breakdown (WCC) */}
          <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
            <h2 className="text-sm sm:text-base font-bold">
              1B. WEALTH Breakdown — Kekayaan Berbentuk Nilai (WCC)
            </h2>

            {wealthAssets.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                <div className="font-bold text-sm">Belum ada aset Wealth</div>
                <p className="text-xs text-slate-500">
                  Catat tanah, kebun, atau aset lain beserta kapasitas dan nilai
                  konversinya (ACC).
                </p>
                <button
                  type="button"
                  onClick={handleLoadSampleAssets}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  Muat Contoh (Kebun Vanili & Tanah)
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {wealthAssets.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 text-[10px] font-bold uppercase">
                        {item.type}
                      </span>
                      <div className="font-bold text-sm mt-1 break-words">
                        {item.description}
                      </div>
                      <div className="text-slate-500">
                        Kapasitas: {item.capacity}
                      </div>
                      {item.note && (
                        <div className="text-slate-400 break-words">
                          {item.note}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-purple-500 whitespace-nowrap">
                        {money(item.accValue)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateFinance({
                            wealthAssets: wealthAssets.filter(
                              (w) => w.id !== item.id
                            ),
                          })
                        }
                        className="text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleAddAsset}
              className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="text-xs font-bold">+ Add Aset Wealth</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Deskripsi
                  </label>
                  <input
                    type="text"
                    placeholder="mis. Kebun Vanili"
                    value={assetForm.description}
                    onChange={(e) =>
                      setAssetForm({ ...assetForm, description: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Jenis
                  </label>
                  <select
                    value={assetForm.type}
                    onChange={(e) =>
                      setAssetForm({ ...assetForm, type: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
                  >
                    {WEALTH_TYPES.map((t) => (
                      <option key={t} value={t} className="text-slate-900">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Capacity
                  </label>
                  <input
                    type="text"
                    placeholder="500 pcs atau 30x25"
                    value={assetForm.capacity}
                    onChange={(e) =>
                      setAssetForm({ ...assetForm, capacity: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    ACC — Nilai Dalam Rp
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={assetForm.accValue}
                    onChange={(e) =>
                      setAssetForm({ ...assetForm, accValue: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4 min-w-0">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Catatan
                  </label>
                  <input
                    type="text"
                    placeholder="Catatan tambahan aset..."
                    value={assetForm.note}
                    onChange={(e) =>
                      setAssetForm({ ...assetForm, note: e.target.value })
                    }
                    className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                + Add
              </button>
            </form>
          </div>

          {/* Sumber Pendapatan Aktif & Pengeluaran Rutin */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${cardClasses}`}>
              <h3 className="text-sm sm:text-base font-bold">
                Sumber Pendapatan Aktif (+ Add)
              </h3>
              <form
                onSubmit={handleAddIncome}
                className="flex flex-col sm:flex-row gap-2"
              >
                <select
                  value={incomeForm.category}
                  onChange={(e) =>
                    setIncomeForm({ ...incomeForm, category: e.target.value })
                  }
                  className="w-full sm:w-28 shrink-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
                >
                  {INCOME_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="text-slate-900">
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Deskripsi sumber..."
                  value={incomeForm.label}
                  onChange={(e) =>
                    setIncomeForm({ ...incomeForm, label: e.target.value })
                  }
                  className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <div className="flex gap-2 min-w-0">
                  <input
                    type="number"
                    placeholder="Nominal"
                    value={incomeForm.amount}
                    onChange={(e) =>
                      setIncomeForm({ ...incomeForm, amount: e.target.value })
                    }
                    className="w-full sm:w-28 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
                  >
                    +
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {incomes.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center gap-2 text-xs"
                  >
                    <span className="min-w-0 break-words">
                      [{item.category || "Kerja"}]{" "}
                      {item.label || item.description}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-emerald-500 whitespace-nowrap">
                        {money(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateFinance({
                            incomes: incomes.filter((i) => i.id !== item.id),
                          })
                        }
                        className="text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${cardClasses}`}>
              <h3 className="text-sm sm:text-base font-bold">
                Pengeluaran Rutin & Keperluan (+ Add)
              </h3>
              <form
                onSubmit={handleAddExpense}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  placeholder="Nama kebutuhan..."
                  value={expenseForm.label}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, label: e.target.value })
                  }
                  className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <div className="flex gap-2 min-w-0">
                  <input
                    type="number"
                    placeholder="Nominal (IDR)"
                    value={expenseForm.amount}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, amount: e.target.value })
                    }
                    className="w-full sm:w-32 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {expenses.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center gap-2 text-xs"
                  >
                    <span className="min-w-0 break-words">
                      {item.label || item.name}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-rose-500 whitespace-nowrap">
                        {money(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateFinance({
                            expenses: expenses.filter((i) => i.id !== item.id),
                          })
                        }
                        className="text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUB TAB 2: RENCANA BISNIS ================= */}
      {subTab === "business" && (
        <div className="space-y-4 sm:space-y-6">
          <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold">
                  {editingPlanId
                    ? "Edit Rencana Bisnis & Simulasi Unit Ekonomi"
                    : "Rencana Bisnis & Simulasi Unit Ekonomi (+ Add Multi-Ide)"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualisasi struktur modal, corong pasar (TAM/SAM/SOM), margin
                  unit ekonomi, serta keputusan keberlanjutan bisnis.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-bold shrink-0">
                {businessPlans.length} Ide Tersimpan
              </span>
            </div>

            <form
              onSubmit={handleSavePlan}
              className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800"
            >
              <input
                type="text"
                placeholder="Nama Ide Rencana Bisnis..."
                value={planForm.name}
                onChange={(e) =>
                  setPlanForm({ ...planForm, name: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
              />
              <input
                type="number"
                placeholder="Modal yang Diperlukan..."
                value={planForm.initialCapital}
                onChange={(e) =>
                  setPlanForm({ ...planForm, initialCapital: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="text"
                placeholder="Jangka Berjalan Berapa Lama..."
                value={planForm.duration}
                onChange={(e) =>
                  setPlanForm({ ...planForm, duration: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />

              <input
                type="text"
                placeholder="TAM (Total Addressable Market)"
                value={planForm.tam}
                onChange={(e) =>
                  setPlanForm({ ...planForm, tam: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="text"
                placeholder="SAM (Serviceable Available Market)"
                value={planForm.sam}
                onChange={(e) =>
                  setPlanForm({ ...planForm, sam: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="text"
                placeholder="SOM (Serviceable Obtainable Market)"
                value={planForm.som}
                onChange={(e) =>
                  setPlanForm({ ...planForm, som: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />

              <input
                type="number"
                placeholder="Simulasi Modal / HPP per Unit"
                value={planForm.unitHpp}
                onChange={(e) =>
                  setPlanForm({ ...planForm, unitHpp: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                placeholder="Simulasi Harga Jual per Unit"
                value={planForm.unitPrice}
                onChange={(e) =>
                  setPlanForm({ ...planForm, unitPrice: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                placeholder="Simulasi Estimasi Loss / Risiko per Unit"
                value={planForm.unitRisk}
                onChange={(e) =>
                  setPlanForm({ ...planForm, unitRisk: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />

              <input
                type="text"
                placeholder="Link Referensi..."
                value={planForm.referenceLink}
                onChange={(e) =>
                  setPlanForm({ ...planForm, referenceLink: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-2 text-xs min-w-0">
                <span className="font-semibold whitespace-nowrap">
                  Upload BMC:
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBmcUpload}
                  className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-slate-700 file:text-xs file:font-semibold w-full min-w-0"
                />
              </div>

              <textarea
                rows="2"
                placeholder="Rencana Penggunaan Modal (tulis sendiri)..."
                value={planForm.capitalUsagePlan}
                onChange={(e) =>
                  setPlanForm({ ...planForm, capitalUsagePlan: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <textarea
                rows="2"
                placeholder="Alasan Tutup / Terus Dijalankan..."
                value={planForm.continueOrCloseReason}
                onChange={(e) =>
                  setPlanForm({
                    ...planForm,
                    continueOrCloseReason: e.target.value,
                  })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <textarea
                rows="2"
                placeholder="Catatan Khusus Bisnis..."
                value={planForm.specialNotes}
                onChange={(e) =>
                  setPlanForm({ ...planForm, specialNotes: e.target.value })
                }
                className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />

              <div className="md:col-span-3 flex flex-col sm:flex-row sm:justify-end gap-2">
                {editingPlanId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlanId(null);
                      setPlanForm(EMPTY_PLAN_FORM);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    Batal Edit
                  </button>
                )}
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold whitespace-nowrap"
                >
                  {editingPlanId
                    ? "Simpan Perubahan Rencana Bisnis"
                    : "+ Add & Simpan Rencana Bisnis"}
                </button>
              </div>
            </form>
          </div>

          {businessPlans.map((plan) => {
            const capital = Number(plan.initialCapital) || 0;
            const hpp = Number(plan.unitHpp) || 0;
            const price = Number(plan.unitPrice) || 0;
            const risk = Number(plan.unitRisk) || 0;
            const netProfitUnit = price - hpp - risk;
            const marginPct =
              price > 0 ? Math.round((netProfitUnit / price) * 100) : 0;
            const hppPct = price > 0 ? Math.round((hpp / price) * 100) : 0;
            const riskPct = price > 0 ? Math.round((risk / price) * 100) : 0;
            const bepUnits =
              netProfitUnit > 0 ? Math.ceil(capital / netProfitUnit) : 0;

            return (
              <div
                key={plan.id}
                className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold break-words">
                        {plan.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold uppercase">
                        STATUS: {plan.status || "TERUS DIJALANKAN"}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                      {plan.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {plan.duration}
                        </span>
                      )}
                      {plan.referenceLink && (
                        <a
                          href={plan.referenceLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-500 hover:underline flex items-center gap-1"
                        >
                          Referensi Riset <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditPlan(plan)}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit Rencana Bisnis
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(plan.id)}
                      className="p-1.5 rounded-xl border border-rose-500/40 text-rose-500"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3.5 rounded-xl border border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20">
                    <div className="text-[11px] text-indigo-600 dark:text-indigo-300 font-semibold">
                      Modal Awal Diperlukan
                    </div>
                    <div className="text-sm sm:text-base font-black mt-1 break-words">
                      {money(capital)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                    <div className="text-[11px] text-slate-500 font-semibold">
                      Harga Jual / Unit
                    </div>
                    <div className="text-sm sm:text-base font-black mt-1 break-words">
                      {money(price)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20">
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-300 font-semibold">
                      Net Profit / Unit ({marginPct}%)
                    </div>
                    <div className="text-sm sm:text-base font-black text-emerald-600 mt-1 break-words">
                      {money(netProfitUnit)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/20">
                    <div className="text-[11px] text-amber-600 dark:text-amber-300 font-semibold">
                      Titik Impas (BEP)
                    </div>
                    <div className="text-sm sm:text-base font-black mt-1 break-words">
                      {bepUnits.toLocaleString("id-ID")} Unit
                    </div>
                  </div>
                </div>

                {/* Bar Unit Ekonomi + TAM Funnel */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex justify-between items-center font-bold">
                      <span>Struktur Unit Ekonomi (per Unit)</span>
                      <span className="text-slate-400 font-normal">
                        100% Harga Jual
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                      <div
                        className="bg-slate-500"
                        style={{ width: `${Math.max(0, hppPct)}%` }}
                      />
                      <div
                        className="bg-amber-500"
                        style={{ width: `${Math.max(0, riskPct)}%` }}
                      />
                      <div
                        className="bg-emerald-500"
                        style={{ width: `${Math.max(0, marginPct)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800/70">
                        <div className="text-[10px] text-slate-500">
                          Modal/HPP ({hppPct}%)
                        </div>
                        <div className="font-bold mt-0.5 break-words">
                          {money(hpp)}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                        <div className="text-[10px] text-amber-600 dark:text-amber-300">
                          Risiko/Loss ({riskPct}%)
                        </div>
                        <div className="font-bold mt-0.5 break-words">
                          {money(risk)}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-300">
                          Profit ({marginPct}%)
                        </div>
                        <div className="font-bold mt-0.5 break-words">
                          {money(netProfitUnit)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="font-bold">
                      Corong Potensi Pasar (TAM → SAM → SOM)
                    </div>
                    <div className="w-full px-3 py-2 rounded-lg bg-indigo-600/15 border border-indigo-500/30 flex justify-between items-center">
                      <span className="font-black text-indigo-700 dark:text-indigo-300">
                        TAM
                      </span>
                      <span className="font-semibold truncate ml-2">
                        {plan.tam || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* SAM, SOM, 3 kolom detail, & BMC */}
                <BusinessPlanDetails plan={plan} />
              </div>
            );
          })}

          <div className={`p-4 sm:p-6 rounded-2xl border ${cardClasses}`}>
            <DailyBusinessLogs
              finance={fin}
              onUpdateFinance={updateFinance}
              formatCurrency={formatCurrency}
              notify={notify}
            />
          </div>
        </div>
      )}

      {/* ================= SUB TAB 3: M.I.C.E ================= */}
      {subTab === "mice" && (
        <MiceTab
          finance={fin}
          updateFinance={updateFinance}
          formatMoney={money}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}
    </div>
  );
}