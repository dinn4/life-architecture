import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { MONTHS_ID, getDaysInMonth } from "../../utils/dateHelpers";

export default function QualitiesTab({
  profile,
  activeMonthObj,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  updateProfile,
  persistData,
  notify,
  cardClasses,
}) {
  const qualities = profile.qualities || [];
  const days = Array.from({ length: activeMonthObj.days }, (_, i) => i + 1);
  const [newQuality, setNewQuality] = useState("");

  const handleAddQuality = (e) => {
    e.preventDefault();
    if (!newQuality.trim()) return;
    updateProfile({
      qualities: [
        ...qualities,
        { id: "qual_" + Date.now(), name: newQuality.trim(), monthlyLogs: {} },
      ],
    });
    setNewQuality("");
    notify("Kualitas karakter baru ditambahkan!");
  };

  const handleDeleteQuality = (id) => {
    updateProfile({
      qualities: qualities.filter((q) => q.id !== id),
    });
    notify("Item kualitas dihapus.");
  };

  const handleToggleDay = (qualityId, day) => {
    updateProfile({
      qualities: qualities.map((q) => {
        if (q.id !== qualityId) return q;
        const currentLogs = q.monthlyLogs?.[selectedMonth] || [];
        const nextLogs = currentLogs.includes(day)
          ? currentLogs.filter((d) => d !== day)
          : [...currentLogs, day];
        return {
          ...q,
          monthlyLogs: { ...(q.monthlyLogs || {}), [selectedMonth]: nextLogs },
        };
      }),
    });
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold">
            A. Karakter & 25+ Kualitas ({activeMonthObj.name} {selectedYear})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih bulan (Januari–Desember) dan tandai konsistensi harian Anda.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="w-full sm:w-auto min-w-0 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold"
          >
            {MONTHS_ID.map((m) => (
              <option key={m.index} value={m.index} className="text-slate-900">
                Bulan: {m.name} ({getDaysInMonth(selectedYear, m.index)} Hari)
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              persistData();
              notify(`Progres bulan ${activeMonthObj.name} berhasil disimpan!`);
            }}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-sm whitespace-nowrap shrink-0"
          >
            Simpan Bulan
          </button>
        </div>
      </div>

      <form onSubmit={handleAddQuality} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          placeholder="Tambah kualitas karakter baru..."
          value={newQuality}
          onChange={(e) => setNewQuality(e.target.value)}
          className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <button
          type="submit"
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          + Add Kualitas
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="py-2 pr-3 font-bold min-w-[160px] sm:min-w-[180px]">
                Kualitas / Karakter
              </th>
              {days.map((d) => (
                <th key={d} className="p-1 text-center font-semibold text-slate-400">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {qualities.map((q) => {
              const monthLogs = q.monthlyLogs?.[selectedMonth] || [];
              return (
                <tr
                  key={q.id}
                  className="border-b border-slate-100 dark:border-slate-800/60"
                >
                  <td className="py-2 pr-3 font-medium">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0">{q.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuality(q.id)}
                        className="text-slate-400 hover:text-rose-500 shrink-0"
                        title="Hapus kualitas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  {days.map((d) => {
                    const checked = monthLogs.includes(d);
                    return (
                      <td key={d} className="p-0.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleDay(q.id, d)}
                          className={`w-5 h-5 rounded text-[10px] font-bold transition ${
                            checked
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-transparent hover:border hover:border-indigo-400"
                          }`}
                        >
                          ✓
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}