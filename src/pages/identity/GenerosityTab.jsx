import React, { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

const EMPTY_FORM = {
  dateMonth: "18 November 2026",
  eventName: "",
  beneficiaries: "",
  contributionType: "Fund",
  contributionAmount: "",
  descriptionNotes: "",
};

export default function GenerosityTab({ profile, updateProfile, notify, cardClasses }) {
  const logs = profile.generosityLogs || [];
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.eventName.trim()) return;

    const payload = {
      ...form,
      beneficiaries: Number(form.beneficiaries) || 0,
    };

    const nextLogs = editingId
      ? logs.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
      : [{ id: "gen_" + Date.now(), ...payload }, ...logs];

    updateProfile({ generosityLogs: nextLogs });
    notify(
      editingId
        ? "Catatan Kedermawanan diperbarui!"
        : "Catatan Kedermawanan & Dampak berhasil ditambahkan!"
    );
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      dateMonth: item.dateMonth || "",
      eventName: item.eventName || "",
      beneficiaries: item.beneficiaries ?? "",
      contributionType: item.contributionType || "Fund",
      contributionAmount: item.contributionAmount || "",
      descriptionNotes: item.descriptionNotes || "",
    });
  };

  const handleDelete = (id) => {
    updateProfile({ generosityLogs: logs.filter((item) => item.id !== id) });
    notify("Catatan kedermawanan dihapus.");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div>
        <h2 className="text-base sm:text-lg font-bold">
          {editingId ? "Edit Catatan Kedermawanan & Dampak" : "F. Kedermawanan & Dampak Sosial"}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Catat kontribusi nyata dalam bentuk dana (Fund) maupun barang/jasa (Inkind) beserta jumlah penerima manfaat.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
      >
        <input
          type="text"
          placeholder="Tanggal & Bulan (misal: 18 November 2026)"
          value={form.dateMonth}
          onChange={(e) => setForm({ ...form, dateMonth: e.target.value })}
          className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <input
          type="text"
          placeholder="Kegiatan / Event yang dijalankan..."
          value={form.eventName}
          onChange={(e) => setForm({ ...form, eventName: e.target.value })}
          className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
        />
        <input
          type="number"
          placeholder="Jumlah penerima manfaat..."
          value={form.beneficiaries}
          onChange={(e) => setForm({ ...form, beneficiaries: e.target.value })}
          className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <select
          value={form.contributionType}
          onChange={(e) => setForm({ ...form, contributionType: e.target.value })}
          className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
        >
          <option value="Fund" className="text-slate-900">Jenis: Fund (Dana)</option>
          <option value="Inkind" className="text-slate-900">Jenis: Inkind (Barang / Jasa / Waktu)</option>
        </select>
        <input
          type="text"
          placeholder="Jumlah / Nilai (misal: Rp 5.000.000 atau 50 Paket)..."
          value={form.contributionAmount}
          onChange={(e) => setForm({ ...form, contributionAmount: e.target.value })}
          className="w-full min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
          <input
            type="text"
            placeholder="Deskripsi & Catatan..."
            value={form.descriptionNotes}
            onChange={(e) => setForm({ ...form, descriptionNotes: e.target.value })}
            className="w-full flex-1 min-w-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {editingId ? "Simpan" : "+ Add"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {logs.map((item) => (
          <div
            key={item.id}
            className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
          >
            <div className="flex flex-wrap justify-between items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400">
              <span>{item.dateMonth}</span>
              <div className="flex items-center gap-2">
                <span>
                  {item.contributionType}: {item.contributionAmount}
                </span>
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="text-indigo-600"
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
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
            <div className="font-bold text-sm">{item.eventName}</div>
            <div>
              <strong>Penerima Manfaat:</strong> {item.beneficiaries} orang/entitas
            </div>
            <p className="text-slate-600 dark:text-slate-400">{item.descriptionNotes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}