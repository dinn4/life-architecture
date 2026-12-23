import React, { useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { getTodayISO } from "../utils/dateHelpers";

const MOODS = ["Produktif", "Tenang", "Bersyukur", "Lelah", "Stres", "Reflektif"];

export default function JournalPage({ t, data, profile, persistData, notify, cardClasses }) {
  const journals = data.journals || [];
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMood, setFilterMood] = useState("Semua");
  const [form, setForm] = useState({
    title: "",
    date: getTodayISO(),
    mood: "Produktif",
    content: "",
  });

  const handleAddJournal = (e) => {
    e.preventDefault();
    if (!form.content.trim()) return;

    const entry = {
      id: "jr_" + Date.now(),
      title: form.title.trim() || `Catatan ${form.date}`,
      date: form.date || getTodayISO(),
      mood: form.mood,
      author: profile?.name || "Saya",
      content: form.content.trim(),
    };

    persistData({ ...data, journals: [entry, ...journals] });
    setForm({ title: "", date: getTodayISO(), mood: "Produktif", content: "" });
    notify("Catatan jurnal berhasil disimpan!");
  };

  const handleDelete = (id) => {
    persistData({ ...data, journals: journals.filter((j) => j.id !== id) });
    notify("Jurnal dihapus.");
  };

  const filteredJournals = journals.filter((entry) => {
    const matchMood = filterMood === "Semua" || entry.mood === filterMood;
    const q = searchQuery.toLowerCase();
    const matchText =
      !q ||
      (entry.title || "").toLowerCase().includes(q) ||
      (entry.content || "").toLowerCase().includes(q);
    return matchMood && matchText;
  });

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h1 className="text-2xl font-bold">{t?.journal?.title || "Personal Journal"}</h1>
          <p className="text-xs text-slate-500 mt-1">Catat refleksi, ide, dan evaluasi harian Anda.</p>
        </div>

        <form onSubmit={handleAddJournal} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <input
              type="text"
              placeholder="Judul catatan..."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="md:col-span-2 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <select
              value={form.mood}
              onChange={(e) => setForm({ ...form, mood: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
            >
              {MOODS.map((m) => (
                <option key={m} value={m} className="text-slate-900">
                  Mood: {m}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={4}
            placeholder="Apa yang terjadi hari ini? Apa pelajaran atau syukur terbesar?"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Simpan Jurnal
          </button>
        </form>
      </div>

      {/* Filter & Riwayat */}
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Riwayat Jurnal ({filteredJournals.length})</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari jurnal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <select
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              className="p-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
            >
              <option value="Semua" className="text-slate-900">Semua Mood</option>
              {MOODS.map((m) => (
                <option key={m} value={m} className="text-slate-900">{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filteredJournals.length === 0 ? (
            <div className="text-xs text-slate-500 py-6 text-center">Belum ada catatan jurnal yang cocok.</div>
          ) : (
            filteredJournals.map((entry) => (
              <div
                key={entry.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">{entry.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 text-[10px] font-bold">
                        {entry.mood}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {entry.date} • {entry.author || "Saya"}
                    </div>
                  </div>
                  <button type="button" onClick={() => handleDelete(entry.id)} className="text-rose-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {entry.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}