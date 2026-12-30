import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

const EMPTY_FORM = {
  skillSetType: "",
  softSkillNeeded: "",
  currentSkill: "",
  developmentPotential: "",
  impactIfAchieved: "",
};

export default function TargetSkillTab({ profile, updateProfile, notify, cardClasses }) {
  const skills = profile.targetSkills || [];
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.skillSetType.trim()) return;

    const payload = {
      skillSetType: form.skillSetType.trim(),
      softSkillNeeded: form.softSkillNeeded.trim(),
      currentSkill: form.currentSkill.trim(),
      developmentPotential: form.developmentPotential.trim(),
      impactIfAchieved: form.impactIfAchieved.trim(),
    };

    const nextSkills = editingId
      ? skills.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
      : [{ id: "ts_" + Date.now(), ...payload }, ...skills];

    updateProfile({ targetSkills: nextSkills });
    notify(
      editingId
        ? "Target Skill diperbarui!"
        : "Target Skill baru berhasil ditambahkan!"
    );
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      skillSetType: item.skillSetType || "",
      softSkillNeeded: item.softSkillNeeded || "",
      currentSkill: item.currentSkill || "",
      developmentPotential: item.developmentPotential || "",
      impactIfAchieved: item.impactIfAchieved || "",
    });
  };

  const handleDelete = (id) => {
    updateProfile({ targetSkills: skills.filter((item) => item.id !== id) });
    notify("Target Skill dihapus.");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div>
        <h2 className="text-base sm:text-lg font-bold">
          {editingId
            ? "Edit Target Skill & Pengembangan"
            : "G. Target Skill & Pengembangan"}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pemetaan jenis skill set, kebutuhan soft-skill pendukung, kapasitas
          skill saat ini, potensi pengembangan, serta dampak strategis apabila
          berhasil dimiliki.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
      >
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">
            Jenis Skill Set
          </label>
          <input
            type="text"
            placeholder="Contoh: Arsitektur Cloud, Negosiasi B2B, Financial Modeling..."
            value={form.skillSetType}
            onChange={(e) => setForm({ ...form, skillSetType: e.target.value })}
            className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">
            Kebutuhan Soft-Skill
          </label>
          <input
            type="text"
            placeholder="Contoh: Komunikasi persuasif, ketelitian, kepemimpinan..."
            value={form.softSkillNeeded}
            onChange={(e) =>
              setForm({ ...form, softSkillNeeded: e.target.value })
            }
            className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">
            Skill Saat Ini
          </label>
          <input
            type="text"
            placeholder="Level atau kemampuan yang sudah dikuasai saat ini..."
            value={form.currentSkill}
            onChange={(e) => setForm({ ...form, currentSkill: e.target.value })}
            className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold mb-1">
            Potensi Pengembangan
          </label>
          <input
            type="text"
            placeholder="Arah peningkatan & spesialisasi keahlian..."
            value={form.developmentPotential}
            onChange={(e) =>
              setForm({ ...form, developmentPotential: e.target.value })
            }
            className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="md:col-span-2 min-w-0">
          <label className="block text-xs font-semibold mb-1">
            Dampak Apabila Berhasil Dikembangkan / Dimiliki
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
            <input
              type="text"
              placeholder="Hasil nyata bagi karier, bisnis, pendapatan, atau tim..."
              value={form.impactIfAchieved}
              onChange={(e) =>
                setForm({ ...form, impactIfAchieved: e.target.value })
              }
              className="w-full flex-1 min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />{" "}
              {editingId ? "Simpan" : "Add Target Skill"}
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {skills.map((item) => (
          <div
            key={item.id}
            className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold text-sm text-indigo-600 dark:text-indigo-400 min-w-0 break-words">
                {item.skillSetType}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="text-indigo-600 p-0.5"
                  title="Edit Skill"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-rose-500 p-0.5"
                  title="Hapus Skill"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="break-words">
              <strong>Kebutuhan Soft-Skill:</strong>{" "}
              {item.softSkillNeeded || "-"}
            </div>
            <div className="break-words">
              <strong>Skill Saat Ini:</strong> {item.currentSkill || "-"}
            </div>
            <div className="break-words">
              <strong>Potensi Pengembangan:</strong>{" "}
              {item.developmentPotential || "-"}
            </div>
            <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 break-words">
              <strong className="text-emerald-700 dark:text-emerald-300">
                Dampak Jika Berhasil Dimiliki:
              </strong>{" "}
              <span>{item.impactIfAchieved || "-"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}