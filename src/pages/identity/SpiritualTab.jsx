import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getTodayISO } from "../../utils/dateHelpers";

const PRAYERS = ["subuh", "dzuhur", "ashar", "maghrib", "isya"];
const PRAYER_STATUS_OPTIONS = [
  "Lebih Awal",
  "Pertengahan Waktu",
  "Akhir Waktu",
  "Terlewat",
];
const FASTING_OPTIONS = [
  "Puasa Ramadhan",
  "Puasa Daud",
  "Puasa Senin - Kamis",
  "Puasa Syawal",
  "Puasa Asyura",
  "Puasa Tasu'a",
];

const createInitialForm = () => ({
  date: getTodayISO(),
  wakeTime: "04:15",
  prayers: {
    subuh: "Lebih Awal",
    dzuhur: "Lebih Awal",
    ashar: "Lebih Awal",
    maghrib: "Lebih Awal",
    isya: "Lebih Awal",
  },
  quran: {
    time: "05:00",
    minutes: 20,
    unit: "Halaman",
    startPage: "1",
    endPage: "5",
  },
  sunnah: [
    { name: "Tahajjud", rakaat: 2 },
    { name: "Dhuha", rakaat: 4 },
    { name: "Qobliah", rakaat: 2 },
    { name: "Ba'diah", rakaat: 2 },
  ],
  fasting: ["Puasa Senin - Kamis"],
});

export default function SpiritualTab({
  profile,
  updateProfile,
  notify,
  cardClasses,
}) {
  const logs = profile.spiritualLogs || [];
  const [form, setForm] = useState(createInitialForm);

  let earlyCount = 0;
  let lateCount = 0;
  logs.forEach((log) => {
    Object.values(log.prayers || {}).forEach((status) => {
      if (status === "Lebih Awal") earlyCount += 1;
      if (status === "Akhir Waktu") lateCount += 1;
    });
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({
      spiritualLogs: [{ id: "sp_" + Date.now(), ...form }, ...logs],
    });
    notify("Catatan Spiritual berhasil ditambahkan!");
  };

  const handleDelete = (id) => {
    updateProfile({
      spiritualLogs: logs.filter((item) => item.id !== id),
    });
  };

  const handleSunnahChange = (idx, rakaat) => {
    const nextSunnah = [...form.sunnah];
    nextSunnah[idx] = { ...nextSunnah[idx], rakaat: Number(rakaat) };
    setForm({ ...form, sunnah: nextSunnah });
  };

  const handleToggleFasting = (label) => {
    const exists = form.fasting.includes(label);
    setForm({
      ...form,
      fasting: exists
        ? form.fasting.filter((x) => x !== label)
        : [...form.fasting, label],
    });
  };

  return (
    <div className={`p-6 rounded-2xl border space-y-6 ${cardClasses}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold">
            J. Spiritual — Ibadah Harian, Al-Qur'an, Sunnah & Puasa
          </h2>
          <p className="text-xs text-slate-500">
            Monitoring kedisiplinan waktu sholat, tilawah Al-Qur'an, sholat
            sunnah, dan puasa.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold">
            Sholat Lebih Awal: {earlyCount}×
          </div>
          <div className="px-3 py-2 rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-xs font-bold">
            Sholat Akhir Waktu: {lateCount}×
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Tanggal</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Jam Bangun Tidur
            </label>
            <input
              type="time"
              value={form.wakeTime}
              onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold mb-2">
            Sholat 5 Waktu (Monitor Ketepatan Waktu)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PRAYERS.map((p) => (
              <div key={p}>
                <label className="block text-[11px] font-semibold uppercase mb-1">
                  {p}
                </label>
                <select
                  value={form.prayers[p]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      prayers: { ...form.prayers, [p]: e.target.value },
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
                >
                  {PRAYER_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="text-slate-900">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold mb-2">
            Tilawah Al-Qur'an (Waktu, Durasi & Halaman)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div>
              <label className="block text-[11px] mb-1">Jam</label>
              <input
                type="time"
                value={form.quran.time}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quran: { ...form.quran, time: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] mb-1">Durasi (Menit)</label>
              <input
                type="number"
                min="0"
                value={form.quran.minutes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quran: { ...form.quran, minutes: Number(e.target.value) },
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] mb-1">Satuan</label>
              <select
                value={form.quran.unit}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quran: { ...form.quran, unit: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
              >
                <option value="Halaman" className="text-slate-900">
                  Halaman
                </option>
                <option value="Ayat" className="text-slate-900">
                  Ayat
                </option>
                <option value="Juz" className="text-slate-900">
                  Juz
                </option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] mb-1">Mulai Halaman</label>
              <input
                type="text"
                value={form.quran.startPage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quran: { ...form.quran, startPage: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] mb-1">Selesai Halaman</label>
              <input
                type="text"
                value={form.quran.endPage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quran: { ...form.quran, endPage: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold mb-2">
            Sholat Sunnah & Jumlah Raka'at
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {form.sunnah.map((item, idx) => (
              <div
                key={item.name}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-semibold">{item.name}</span>
                <input
                  type="number"
                  min="0"
                  value={item.rakaat}
                  onChange={(e) => handleSunnahChange(idx, e.target.value)}
                  className="w-14 p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-center font-semibold"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold mb-2">
            Religion Habit — Puasa
          </div>
          <div className="flex flex-wrap gap-2">
            {FASTING_OPTIONS.map((opt) => {
              const active = form.fasting.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleToggleFasting(opt)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? "bg-emerald-600 text-white border-transparent shadow-sm"
                      : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {active ? "✓ " : "+ "}
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Log Spiritual
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span>
                Tanggal: {log.date} • Bangun Tidur: {log.wakeTime}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-indigo-600 dark:text-indigo-400">
                  Qur'an: {log.quran?.time} ({log.quran?.minutes} mnt, Hal{" "}
                  {log.quran?.startPage}–{log.quran?.endPage} [{log.quran?.unit}
                  ])
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(log.id)}
                  className="text-rose-500"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.entries(log.prayers || {}).map(([name, status]) => (
                <span
                  key={name}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 uppercase"
                >
                  {name}: <strong>{status}</strong>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 text-slate-500">
              <span>
                Sunnah:{" "}
                {(log.sunnah || [])
                  .filter((s) => s.rakaat > 0)
                  .map((s) => `${s.name} (${s.rakaat} rkt)`)
                  .join(", ") || "-"}
              </span>
              <span>
                • Puasa: {(log.fasting || []).join(", ") || "-"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}