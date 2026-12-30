import React, { useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { getTodayISO } from "../utils/dateHelpers";

const MOODS = ["Produktif", "Tenang", "Bersyukur", "Lelah", "Stres", "Reflektif"];

function belongsToActor(entry, actorKey, profileName) {
  if (!entry) return false;
  if (entry.ownerKey) return entry.ownerKey === actorKey;

  const author = String(entry.author || "").toLowerCase();
  const currentName = String(profileName || "").toLowerCase();

  // Cocokkan nama profil saat ini (case-insensitive)
  if (currentName && author && (author.includes(currentName) || currentName.includes(author))) {
    return true;
  }

  // Fallback untuk data lama sebelum ada ownerKey
  if (actorKey === "partnerA" && author.includes("partner a")) return true;
  if (actorKey === "partnerB" && (author.includes("partner b") || author.includes("patra"))) return true;

  return false;
}

export default function JournalPage({
  t,
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
}) {
  const profileJournals = profile?.journals || [];
  const legacyJournals = (data.journals || []).filter((entry) =>
    belongsToActor(entry, actorKey, profile?.name)
  );

  // Gabungkan jurnal profil & jurnal lama milik sendiri (hindari duplikat id)
  const seenIds = new Set();
  const journals = [...profileJournals, ...legacyJournals].filter((entry) => {
    if (!entry?.id || seenIds.has(entry.id)) return false;
    seenIds.add(entry.id);
    return true;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [filterMood, setFilterMood] = useState("Semua");
  const [expandedIds, setExpandedIds] = useState({});
  const [form, setForm] = useState({
    title: "",
    date: getTodayISO(),
    mood: "Produktif",
    content: "",
  });

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddJournal = (e) => {
    e.preventDefault();
    if (!form.content.trim()) return;

    const entry = {
      id: "jr_" + Date.now(),
      title: form.title.trim() || `Catatan ${form.date}`,
      date: form.date || getTodayISO(),
      mood: form.mood,
      ownerKey: actorKey,
      author: profile?.name || "Saya",
      content: form.content.trim(),
    };

    const nextProfileJournals = [entry, ...profileJournals];
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          journals: nextProfileJournals,
        },
      },
    });

    setForm({ title: "", date: getTodayISO(), mood: "Produktif", content: "" });
    notify("Catatan jurnal pribadi berhasil disimpan!");
  };

  const handleDelete = (id) => {
    const inProfile = profileJournals.some((j) => j.id === id);
    const inLegacy = (data.journals || []).some((j) => j.id === id);

    const nextData = { ...data };
    if (inProfile) {
      nextData.profiles = {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          journals: profileJournals.filter((j) => j.id !== id),
        },
      };
    }
    if (inLegacy) {
      nextData.journals = (data.journals || []).filter((j) => j.id !== id);
    }

    persistData(nextData);
    notify("Jurnal dihapus.");
  };

  const filteredJournals = journals
    .filter((entry) => {
      const matchMood = filterMood === "Semua" || entry.mood === filterMood;
      const q = searchQuery.toLowerCase();
      const matchText =
        !q ||
        (entry.title || "").toLowerCase().includes(q) ||
        (entry.content || "").toLowerCase().includes(q);
      return matchMood && matchText;
    })
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Form Tambah Jurnal */}
      <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">
            {t?.journal?.title || "Personal Journal"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Ruang catatan pribadi milik <strong>{profile?.name || "Saya"}</strong> — tidak terlihat oleh partner lain.
          </p>
        </div>

        <form onSubmit={handleAddJournal} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
            <input
              type="text"
              placeholder="Judul catatan..."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs w-full"
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs w-full"
            />
            <select
              value={form.mood}
              onChange={(e) => setForm({ ...form, mood: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold w-full"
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
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Simpan Jurnal
          </button>
        </form>
      </div>

      {/* Filter & Riwayat */}
      <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-base font-bold">
            Riwayat Jurnal ({filteredJournals.length})
          </h2>
          <div className="grid grid-cols-1 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari jurnal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <select
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              className="w-full sm:w-auto p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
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
            <div className="text-xs text-slate-500 py-8 text-center">
              Belum ada catatan jurnal pribadi.
            </div>
          ) : (
            filteredJournals.map((entry) => {
              const isExpanded = !!expandedIds[entry.id];
              const isLong = (entry.content || "").length > 220;

              return (
                <div
                  key={entry.id}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm leading-snug">
                          {entry.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 text-[10px] font-bold shrink-0">
                          {entry.mood}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {entry.date} • {entry.author || "Saya"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      className="text-rose-500 p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p
                    className={`text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line ${
                      !isExpanded && isLong ? "line-clamp-4" : ""
                    }`}
                  >
                    {entry.content}
                  </p>

                  {isLong && (
                    <button
                      type="button"
                      onClick={() => toggleExpand(entry.id)}
                      className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {isExpanded ? "Tutup" : "Baca selengkapnya"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}