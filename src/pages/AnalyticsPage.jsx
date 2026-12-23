import React, { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { getTodayISO } from "../utils/dateHelpers";

export default function AnalyticsPage({
  t,
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
}) {
  const logs = profile.evaluationLogs || [];
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    date: getTodayISO(),
    context: "",
    mainPoints: "",
    improvementAreas: "",
    problemsCaused: "",
  });

  const filteredLogs = logs.filter((entry) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [
      entry.context,
      entry.mainPoints,
      entry.improvementAreas,
      entry.problemsCaused,
      entry.date,
    ]
      .filter(Boolean)
      .some((field) => field.toLowerCase().includes(q));
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.context.trim()) return;

    const nextLogs = editingId
      ? logs.map((item) => (item.id === editingId ? { ...item, ...form } : item))
      : [{ id: "eval_" + Date.now(), ...form }, ...logs];

    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          evaluationLogs: nextLogs,
        },
      },
    });

    const wasEditing = Boolean(editingId);
    setEditingId(null);
    setForm({
      date: "2026-11-28",
      context: "",
      mainPoints: "",
      improvementAreas: "",
      problemsCaused: "",
    });
    notify(
      wasEditing
        ? "Catatan Evaluasi diperbarui!"
        : "Catatan Evaluasi baru berhasil ditambahkan!"
    );
  };

  const handleDelete = (id) => {
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          evaluationLogs: logs.filter((item) => item.id !== id),
        },
      },
    });
    notify("Catatan Evaluasi dihapus.");
  };

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold">{t.extra.analyticsTitle}</h1>
            <p className="text-xs text-slate-500 mt-1">
              {t.extra.analyticsDesc}
            </p>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari catatan evaluasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
        >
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
            <label className="block text-xs font-semibold mb-1">Konteks</label>
            <input
              type="text"
              placeholder="Situasi, proyek, atau keputusan yang dievaluasi..."
              value={form.context}
              onChange={(e) => setForm({ ...form, context: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Poin Utama
            </label>
            <input
              type="text"
              placeholder="Temuan inti atau hasil utama yang terjadi..."
              value={form.mainPoints}
              onChange={(e) => setForm({ ...form, mainPoints: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Area Perbaikan
            </label>
            <input
              type="text"
              placeholder="Langkah koreksi konkret yang harus dilakukan..."
              value={form.improvementAreas}
              onChange={(e) =>
                setForm({ ...form, improvementAreas: e.target.value })
              }
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Masalah yang Disebabkan
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Dampak atau hambatan yang ditimbulkan..."
                value={form.problemsCaused}
                onChange={(e) =>
                  setForm({ ...form, problemsCaused: e.target.value })
                }
                className="flex-1 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />{" "}
                {editingId ? "Simpan" : "Add"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Catatan: bagian isi kartu di bawah header terpotong di screenshot, sehingga struktur kartu dilengkapi agar tombol Edit & Hapus langsung jalan */}
      <div className="space-y-3">
        {filteredLogs.map((entry) => (
          <div
            key={entry.id}
            className={`p-5 rounded-2xl border space-y-2 text-xs ${cardClasses}`}
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-indigo-600 dark:text-indigo-400">
                {entry.date}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(entry.id);
                    setForm({
                      date: entry.date,
                      context: entry.context || "",
                      mainPoints: entry.mainPoints || "",
                      improvementAreas: entry.improvementAreas || "",
                      problemsCaused: entry.problemsCaused || "",
                    });
                  }}
                  className="text-slate-500 hover:text-indigo-600"
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  className="text-rose-500"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div>
              <strong>Konteks:</strong> {entry.context || "-"}
            </div>
            <div>
              <strong>Poin Utama:</strong> {entry.mainPoints || "-"}
            </div>
            <div>
              <strong>Area Perbaikan:</strong> {entry.improvementAreas || "-"}
            </div>
            <div>
              <strong>Masalah yang Disebabkan:</strong>{" "}
              {entry.problemsCaused || "-"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}