import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { getTodayISO } from "../../utils/dateHelpers";

export default function PhysicalTab({ profile, updateProfile, notify, cardClasses }) {
  const physical = profile.physical || { dailyHabits: [] };
  const [form, setForm] = useState({
    date: getTodayISO(),
    exercisePattern: "Strength Training 45 Menit",
    exerciseAchievement: "Tercapai 100%",
    bedTime: "22:30",
    wakeTime: "04:30",
    roomCondition: "Clean",
    intake: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({
      physical: {
        ...physical,
        dailyHabits: [{ id: "hab_" + Date.now(), ...form }, ...(physical.dailyHabits || [])],
      },
    });
    setForm({ ...form, intake: "" });
    notify("Log kebiasaan fisik & pola olahraga ditambahkan!");
  };

  const handleDelete = (id) => {
    updateProfile({
      physical: {
        ...physical,
        dailyHabits: (physical.dailyHabits || []).filter((h) => h.id !== id),
      },
    });
    notify("Catatan kebiasaan fisik dihapus.");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div>
        <h2 className="text-base sm:text-lg font-bold">
          C. Identitas & Kebiasaan Fisik (Monitor Olahraga & Rutinitas Harian)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pola olahraga terintegrasi langsung dengan monitor tidur, jam bangun,
          kebersihan kamar, dan asupan nutrisi harian.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
      >
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Tanggal</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Pola & Jenis Olahraga</label>
          <input
            type="text"
            placeholder="Contoh: Strength Training / Lari 5K / Renang..."
            value={form.exercisePattern}
            onChange={(e) => setForm({ ...form, exercisePattern: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Realisasi / Capaian Olahraga</label>
          <input
            type="text"
            placeholder="Contoh: 45 Menit / Tercapai 100%"
            value={form.exerciseAchievement}
            onChange={(e) => setForm({ ...form, exerciseAchievement: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Jam Tidur</label>
          <input
            type="time"
            value={form.bedTime}
            onChange={(e) => setForm({ ...form, bedTime: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Jam Bangun</label>
          <input
            type="time"
            value={form.wakeTime}
            onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Kondisi Kamar</label>
          <select
            value={form.roomCondition}
            onChange={(e) => setForm({ ...form, roomCondition: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            <option value="Clean" className="text-slate-900">Clean (Rapi & Bersih)</option>
            <option value="Dirty" className="text-slate-900">Dirty (Perlu Dirapikan)</option>
          </select>
        </div>
        <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
          <input
            type="text"
            placeholder="Catatan asupan nutrisi, air putih & suplemen hari ini..."
            value={form.intake}
            onChange={(e) => setForm({ ...form, intake: e.target.value })}
            className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            + Add Monitor Harian
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(physical.dailyHabits || []).map((hab) => (
          <div
            key={hab.id}
            className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
          >
            <div className="flex flex-wrap justify-between items-center gap-2 font-bold">
              <span>{hab.date}</span>
              <div className="flex items-center gap-2">
                <span className={hab.roomCondition === "Clean" ? "text-emerald-600" : "text-amber-600"}>
                  Kamar: {hab.roomCondition}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(hab.id)}
                  className="text-rose-500 hover:text-rose-600 shrink-0"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="text-indigo-600 dark:text-indigo-400 font-semibold">
              Olahraga: {hab.exercisePattern || physical.exerciseType} (
              {hab.exerciseAchievement || physical.actualMetric})
            </div>
            <div>
              Tidur: {hab.bedTime} • Bangun: {hab.wakeTime}
            </div>
            <div className="text-slate-500">Asupan: {hab.intake || "-"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}