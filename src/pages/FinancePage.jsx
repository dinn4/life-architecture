import React, { useState } from "react";
import { Plus, Trash2, Wallet, Briefcase, CalendarCheck } from "lucide-react";
import { formatCurrency, calculateWealthSummary } from "../utils/currency";
import { getTodayISO } from "../utils/dateHelpers";
import BusinessPlanDetails from "./finance/BusinessPlanDetails";
import DailyBusinessLogs from "./finance/DailyBusinessLogs";
import MiceTab from "./finance/MiceTab";

export default function FinancePage({ data, profile, actorKey, persistData, notify, cardClasses }) {
  const fin = profile.finance || {
    currency: "IDR",
    usdRate: 16000,
    includeBusinessProfitInWealth: true,
    targetWealth: 0,
    incomes: [],
    expenses: [],
    businessPlans: [],
    dailyBusinessLogs: [],
    miceEvents: [],
  };

  const [subTab, setSubTab] = useState("overview");
  const [cashForm, setCashForm] = useState({ type: "income", label: "", amount: "", date: getTodayISO() });

  const summary = calculateWealthSummary(fin);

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

  const handleAddCashflow = (e) => {
    e.preventDefault();
    if (!cashForm.label.trim() || !cashForm.amount) return;
    const entry = {
      id: "cf_" + Date.now(),
      label: cashForm.label.trim(),
      amount: Number(cashForm.amount) || 0,
      date: cashForm.date,
    };
    if (cashForm.type === "income") {
      updateFinance({ incomes: [entry, ...(fin.incomes || [])] });
      notify("Pemasukan ditambahkan!");
    } else {
      updateFinance({ expenses: [entry, ...(fin.expenses || [])] });
      notify("Pengeluaran ditambahkan!");
    }
    setCashForm({ ...cashForm, label: "", amount: "" });
  };

  return (
    <div className="space-y-6">
      {/* Header & Switcher */}
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Arsitektur Keuangan</h1>
            <p className="text-xs text-slate-500 mt-1">
              Pantau kekayaan bersih, arus kas, catatan laba/rugi bisnis harian, dan RAB proyek M.I.C.E.
            </p>
          </div>
          <select
            value={fin.currency || "IDR"}
            onChange={(e) => updateFinance({ currency: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold"
          >
            <option value="IDR" className="text-slate-900">IDR (Rp)</option>
            <option value="USD" className="text-slate-900">USD ($)</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Wealth & Cashflow", icon: <Wallet className="w-3.5 h-3.5" /> },
            { id: "business", label: "Bisnis Harian", icon: <Briefcase className="w-3.5 h-3.5" /> },
            { id: "mice", label: "M.I.C.E & RAB", icon: <CalendarCheck className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                subTab === tab.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Ringkasan Wealth */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-5 rounded-2xl border ${cardClasses}`}>
          <div className="text-xs text-slate-500 font-semibold">Net Wealth Saat Ini</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {formatCurrency(summary.currentWealth, fin.currency, fin.usdRate)}
          </div>
        </div>
        <div className={`p-5 rounded-2xl border ${cardClasses}`}>
          <div className="text-xs text-slate-500 font-semibold">Total Pemasukan</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {formatCurrency(summary.totalIncome, fin.currency, fin.usdRate)}
          </div>
        </div>
        <div className={`p-5 rounded-2xl border ${cardClasses}`}>
          <div className="text-xs text-slate-500 font-semibold">Total Pengeluaran</div>
          <div className="text-2xl font-black text-rose-600 mt-1">
            {formatCurrency(summary.totalExpense, fin.currency, fin.usdRate)}
          </div>
        </div>
      </div>

      {/* SUB TAB 1: OVERVIEW */}
      {subTab === "overview" && (
        <div className="space-y-4">
          <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Target Kekayaan & Arus Kas</h2>
              <input
                type="number"
                placeholder="Target Wealth (IDR)..."
                value={fin.targetWealth || ""}
                onChange={(e) => updateFinance({ targetWealth: Number(e.target.value) || 0 })}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
              />
            </div>

            <form onSubmit={handleAddCashflow} className="grid grid-cols-1 md:grid-cols-5 gap-2">
              <select
                value={cashForm.type}
                onChange={(e) => setCashForm({ ...cashForm, type: e.target.value })}
                className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
              >
                <option value="income" className="text-slate-900">Pemasukan (+)</option>
                <option value="expense" className="text-slate-900">Pengeluaran (-)</option>
              </select>
              <input
                type="date"
                value={cashForm.date}
                onChange={(e) => setCashForm({ ...cashForm, date: e.target.value })}
                className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="text"
                placeholder="Keterangan..."
                value={cashForm.label}
                onChange={(e) => setCashForm({ ...cashForm, label: e.target.value })}
                className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                type="number"
                placeholder="Nominal (IDR)"
                value={cashForm.amount}
                onChange={(e) => setCashForm({ ...cashForm, amount: e.target.value })}
                className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Simpan
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-5 rounded-2xl border space-y-2 ${cardClasses}`}>
              <h3 className="text-sm font-bold text-emerald-600">Daftar Pemasukan</h3>
              {(fin.incomes || []).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs"
                >
                  <span>
                    <strong>{item.date}</strong> — {item.label || item.description}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-emerald-600">
                      + {formatCurrency(item.amount, fin.currency, fin.usdRate)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateFinance({ incomes: fin.incomes.filter((i) => i.id !== item.id) })}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className={`p-5 rounded-2xl border space-y-2 ${cardClasses}`}>
              <h3 className="text-sm font-bold text-rose-600">Daftar Pengeluaran</h3>
              {(fin.expenses || []).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs"
                >
                  <span>
                    <strong>{item.date}</strong> — {item.label || item.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-600">
                      - {formatCurrency(item.amount, fin.currency, fin.usdRate)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateFinance({ expenses: fin.expenses.filter((i) => i.id !== item.id) })}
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
      )}

      {/* SUB TAB 2: BISNIS HARIAN & RENCANA BISNIS */}
      {subTab === "business" && (
        <div className={`p-6 rounded-2xl border space-y-6 ${cardClasses}`}>
          {(fin.businessPlans || []).map((plan) => (
            <div key={plan.id} className="space-y-3">
              <h2 className="text-base font-bold">{plan.name}</h2>
              <BusinessPlanDetails plan={plan} />
            </div>
          ))}

          <DailyBusinessLogs
            finance={fin}
            onUpdateFinance={updateFinance}
            formatCurrency={formatCurrency}
            notify={notify}
          />
        </div>
      )}

      {/* SUB TAB 3: M.I.C.E & RAB */}
      {subTab === "mice" && (
        <MiceEventsTab
          finance={fin}
          onUpdateFinance={updateFinance}
          formatCurrency={formatCurrency}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}

      {/* SUB TAB 3: M.I.C.E & RAB */}
      {subTab === "mice" && (
        <MiceTab
          finance={fin}
          updateFinance={updateFinance}
          formatMoney={(val) => formatCurrency(val, fin.currency, fin.usdRate)}
          notify={notify}
          cardClasses={cardClasses}
        />
      )}
    </div>
  );
}