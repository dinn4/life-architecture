import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getTodayISO } from "../../utils/dateHelpers";

const ENTITY_TYPES = [
  "Institusi",
  "Organisasi",
  "Perkumpulan",
  "Grup",
  "Komunitas",
  "Individu",
];

const ROLE_OPTIONS = [
  "Ketua",
  "President",
  "Penasehat",
  "Pengurus",
  "Anggota",
  "Mentor",
];

const CAUSE_OPTIONS = [
  "Event",
  "Kerjasama",
  "Karyawan",
  "Ex-karyawan",
  "Contributor",
  "Anggota",
  "Teman dekat",
  "Pemberi dampak",
  "Diandalkan",
  "Pengurus",
];

const STATUS_OPTIONS = [
  "Sangat Baik / Perlu dipelihara",
  "Baik / Perlu dimonitor",
  "Cukup / Tingkatkan perlahan",
  "Buruk / Perbaiki",
];

const INITIAL_FORM = {
  date: getTodayISO(),
  entityType: "Institusi",
  entityName: "",
  roleAs: "Ketua",
  status: "Sangat Baik / Perlu dipelihara",
  cause: "Kerjasama",
  actionNote: "",
};

export default function ReputationTab({ profile, updateProfile, notify, cardClasses }) {
  const logs = profile.reputationLogs || [];
  const [form, setForm] = useState(INITIAL_FORM);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.entityName.trim()) return;

    updateProfile({
      reputationLogs: [{ id: "rep_" + Date.now(), ...form }, ...logs],
    });
    setForm({ ...form, entityName: "", actionNote: "" });
    notify("Catatan Pengaruh & Reputasi berhasil ditambahkan!");
  };

  const handleDelete = (id) => {
    updateProfile({
      reputationLogs: logs.filter((item) => item.id !== id),
    });
    notify("Catatan reputasi dihapus.");
  };

  return (
    <div className={`p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div>
        <h2 className="text-lg font-bold">
          H. Pengaruh & Reputasi (Monitor Image Baik & Image Buruk)
        </h2>
        <p className="text-xs text-slate-500">
          Pantau persepsi, peran, status reputasi, dan penyebab dampak di
          berbagai institusi maupun komunitas untuk perbaikan berkelanjutan.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
      >
        <div>
          <label className="block text-xs font-semibold mb-1">
            Kategori Pengaruh Hari Ini
          </label>
          <input
            list="entityTypesList"
            value={form.entityType}
            onChange={(e) => setForm({ ...form, entityType: e.target.value })}
            placeholder="Institusi / Organisasi / Komunitas..."
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <datalist id="entityTypesList">
            {ENTITY_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Nama Instansi / Individu / Komunitas
          </label>
          <input
            type="text"
            value={form.entityName}
            onChange={(e) => setForm({ ...form, entityName: e.target.value })}
            placeholder="Tuliskan nama pihak terkait..."
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Sebagai (Pilih atau Input Sendiri)
          </label>
          <input
            list="roleAsList"
            value={form.roleAs}
            onChange={(e) => setForm({ ...form, roleAs: e.target.value })}
            placeholder="Ketua / President / Penasehat..."
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <datalist id="roleAsList">
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Status Reputasi
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s} className="text-slate-900">
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Sebab / Konteks Keterlibatan
          </label>
          <input
            list="causeList"
            value={form.cause}
            onChange={(e) => setForm({ ...form, cause: e.target.value })}
            placeholder="Event / Kerjasama / Karyawan..."
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <datalist id="causeList">
            {CAUSE_OPTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Langkah Perbaikan / Pemeliharaan
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.actionNote}
              onChange={(e) => setForm({ ...form, actionNote: e.target.value })}
              placeholder="Tindakan konkret..."
              className="flex-1 p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {logs.map((item) => {
          const isBad = (item.status || "").includes("Buruk");
          const isGreat = (item.status || "").includes("Sangat Baik");
          return (
            <div
              key={item.id}
              className="p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {item.entityType}
                  </span>
                  <h3 className="font-bold text-sm">{item.entityName}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                      isBad
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                        : isGreat
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                    }`}
                  >
                    {item.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-rose-500"
                    title="Hapus"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-xs">
                <strong>Sebagai:</strong> {item.roleAs} •{" "}
                <strong>Sebab:</strong> {item.cause}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {item.actionNote}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}