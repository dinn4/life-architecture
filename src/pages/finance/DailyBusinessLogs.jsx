import React, { useState } from "react";
import { Trash2 } from "lucide-react";

export default function DailyBusinessLogs({
  finance,
  onUpdateFinance,
  formatCurrency,
  notify,
}) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    note: "",
    type: "Profit",
    amount: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.note.trim() || !form.amount) return;

    const newLog = {
      id: "dbl_" + Date.now(),
      date: form.date,
      note: form.note.trim(),
      type: form.type,
      amount: Number(form.amount),
    };

    onUpdateFinance({
      ...finance,
      dailyBusinessLogs: [newLog, ...(finance.dailyBusinessLogs || [])],
    });
    setForm({ ...form, note: "", amount: "" });
    notify("Catatan keuntungan/kerugian harian disimpan!");
  };

  const handleDelete = (id) => {
    onUpdateFinance({
      ...finance,
      dailyBusinessLogs: (finance.dailyBusinessLogs || []).filter((item) => item.id !== id),
    });
  };

  return (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
      <h3 className="text-base font-bold">
        Catatan Bisnis Keuntungan / Kerugian Harian (+ Add & Simpan)
      </h3>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <input
          type="text"
          placeholder="Keterangan transaksi..."
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
        >
          <option value="Profit" className="text-slate-900">Untung (Profit)</option>
          <option value="Loss" className="text-slate-900">Rugi (Loss)</option>
        </select>
        <div className="flex gap-1.5">
          <input
            type="number"
            placeholder="Nominal (IDR)"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            +
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {(finance.dailyBusinessLogs || []).map((log) => (
          <div
            key={log.id}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs"
          >
            <span>
              <strong>{log.date}</strong> — {log.note}
            </span>
            <div className="flex items-center gap-2">
              <span
                className={
                  log.type === "Profit"
                    ? "text-emerald-600 font-bold"
                    : "text-rose-600 font-bold"
                }
              >
                {log.type === "Profit" ? "+" : "-"}{" "}
                {formatCurrency(log.amount, finance.currency, finance.usdRate)}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(log.id)}
                className="text-rose-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}