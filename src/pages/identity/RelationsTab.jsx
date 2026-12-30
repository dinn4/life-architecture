import React, { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

const CATEGORIES = [
  "Individu",
  "Instansi",
  "Group",
  "Komunitas",
  "Perserikatan",
  "Forum Diskusi",
  "Rekan Kerja Strategis",
  "Potensial Future",
];

const EMPTY_FORM = {
  category: "Individu",
  name: "",
  noContact: "",
  socialMedia: "",
  birthDate: "",
  religion: "",
  role: "",
  reachScope: "",
  value: "",
  importantNotes: "",
  priority: false,
};

export default function RelationsTab({ profile, updateProfile, notify, cardClasses }) {
  const relations = profile.socialRelations || [];
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filteredRelations = [...relations]
    .filter((item) => {
      const matchCategory =
        categoryFilter === "ALL" || (item.category || "Individu") === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchCategory;
      const matchText = [
        item.name,
        item.role,
        item.value,
        item.reachScope,
        item.importantNotes,
        item.socialMedia,
      ]
        .filter(Boolean)
        .some((f) => f.toLowerCase().includes(q));
      return matchCategory && matchText;
    })
    .sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const nextRelations = editingId
      ? relations.map((r) => (r.id === editingId ? { ...r, ...form } : r))
      : [{ id: "rel_" + Date.now(), ...form }, ...relations];

    updateProfile({ socialRelations: nextRelations });
    notify(
      editingId
        ? "Data Relasi diperbarui!"
        : "Data Relasi & Sosial berhasil ditambahkan!"
    );
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleTogglePriority = (id) => {
    updateProfile({
      socialRelations: relations.map((r) =>
        r.id === id ? { ...r, priority: !r.priority } : r
      ),
    });
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      category: item.category || "Individu",
      name: item.name || "",
      noContact: item.noContact || item.contact || "",
      socialMedia: item.socialMedia || "",
      birthDate: item.birthDate || "",
      religion: item.religion || "",
      role: item.role || "",
      reachScope: item.reachScope || "",
      value: item.value || "",
      importantNotes: item.importantNotes || item.notes || "",
      priority: Boolean(item.priority),
    });
  };

  const handleDelete = (id) => {
    updateProfile({ socialRelations: relations.filter((r) => r.id !== id) });
    notify("Data Relasi dihapus.");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold">
            {editingId ? "Edit Data Relasi & Sosial" : "E. Relasi & Sosial — Peta Jejaring Strategis"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Catat entitas relasi, kontak, media sosial, tanggal lahir, agama, jabatan, lingkup jangkauan, dan value kolaborasi.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-56 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama / value / jabatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full sm:w-auto min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            <option value="ALL" className="text-slate-900">Semua Kategori</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="text-slate-900">{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
      >
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Kategori Entitas</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="text-slate-900">{cat}</option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Nama (Individu / Instansi / Komunitas)</label>
          <input
            type="text"
            placeholder="Nama lengkap atau nama entitas..."
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">No Contact (WA / Telepon)</label>
          <input
            type="text"
            placeholder="Contoh: 0812-xxxx-xxxx"
            value={form.noContact}
            onChange={(e) => setForm({ ...form, noContact: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Media Sosial</label>
          <input
            type="text"
            placeholder="Instagram / LinkedIn / Website"
            value={form.socialMedia}
            onChange={(e) => setForm({ ...form, socialMedia: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Tanggal Lahir</label>
          <input
            type="date"
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Agama</label>
          <input
            type="text"
            placeholder="Contoh: Islam, Kristen, dll."
            value={form.religion}
            onChange={(e) => setForm({ ...form, religion: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Jabatan / Role</label>
          <input
            type="text"
            placeholder="Posisi atau peran..."
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Lingkup Jangkauan</label>
          <input
            type="text"
            placeholder="Contoh: Lokal / Regional / Nasional"
            value={form.reachScope}
            onChange={(e) => setForm({ ...form, reachScope: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">Value Kolaborasi</label>
          <input
            type="text"
            placeholder="Potensi sinergi atau nilai tambah..."
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="md:col-span-2 lg:col-span-3 min-w-0">
          <label className="block text-xs font-semibold mb-1">Hal Penting / Catatan Khusus</label>
          <div className="flex flex-col sm:flex-row gap-2 min-w-0">
            <input
              type="text"
              placeholder="Preferensi komunikasi, momen penting, atau tindak lanjut..."
              value={form.importantNotes}
              onChange={(e) => setForm({ ...form, importantNotes: e.target.value })}
              className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <label className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.checked })}
              />
              Prioritaskan (★)
            </label>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> {editingId ? "Simpan Perubahan" : "Add Relasi"}
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {filteredRelations.map((item) => (
          <div
            key={item.id}
            className={`p-3.5 sm:p-4 rounded-xl border space-y-2 text-xs ${
              item.priority
                ? "border-amber-400/60 bg-amber-50/20 dark:bg-amber-950/10"
                : "border-slate-200 dark:border-slate-800"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-bold uppercase">
                  {item.category || "Individu"}
                </span>
                <h3 className="font-bold text-sm mt-1 break-words">{item.name}</h3>
                <div className="text-slate-500 break-words">{item.role || "-"}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePriority(item.id)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold border ${
                    item.priority
                      ? "bg-amber-500 text-white border-amber-500"
                      : "border-slate-300 dark:border-slate-700 text-slate-400"
                  }`}
                >
                  {item.priority ? "★" : "☆"}
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-indigo-600"
                  title="Edit Relasi"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-500"
                  title="Hapus Relasi"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800 break-words">
              <div><strong>No Contact:</strong> {item.noContact || item.contact || "-"}</div>
              <div><strong>Media Sosial:</strong> {item.socialMedia || "-"}</div>
              <div><strong>Tanggal Lahir:</strong> {item.birthDate || "-"}</div>
              <div><strong>Agama:</strong> {item.religion || "-"}</div>
              <div className="sm:col-span-2"><strong>Lingkup Jangkauan:</strong> {item.reachScope || "-"}</div>
              <div className="sm:col-span-2"><strong>Value:</strong> {item.value || "-"}</div>
            </div>

            {(item.importantNotes || item.notes) && (
              <div className="p-2.5 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 break-words">
                <strong>Hal Penting:</strong> {item.importantNotes || item.notes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}