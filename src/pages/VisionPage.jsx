import React, { useState } from "react";
import { Plus, Pencil, Trash2, CheckSquare, Square } from "lucide-react";

const HORIZONS = ["1 Tahun", "3 Tahun", "5 Tahun", "10 Tahun"];

const EMPTY_FORM = {
  horizon: "1 Tahun",
  title: "",
  deadline: "2027-11-17",
  firstStep: "",
};

export default function VisionPage({
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
}) {
  const visions = profile.visions || [];
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newSteps, setNewSteps] = useState({});

  const updateVisions = (nextVisions) => {
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: { ...profile, visions: nextVisions },
      },
    });
  };

  const getProgress = (vision) => {
    const list = vision.checklist || [];
    if (list.length === 0) return 0;
    const doneCount = list.filter((item) => item.done).length;
    return Math.round((doneCount / list.length) * 100);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingId) {
      updateVisions(
        visions.map((v) =>
          v.id === editingId
            ? {
                ...v,
                horizon: form.horizon,
                title: form.title.trim(),
                deadline: form.deadline,
              }
            : v
        )
      );
      notify("Target Visi diperbarui!");
    } else {
      const checklist = form.firstStep.trim()
        ? [{ id: "vc_" + Date.now(), text: form.firstStep.trim(), done: false }]
        : [];
      updateVisions([
        {
          id: "vis_" + Date.now(),
          horizon: form.horizon,
          title: form.title.trim(),
          deadline: form.deadline,
          checklist,
        },
        ...visions,
      ]);
      notify("Target Visi baru berhasil ditambahkan!");
    }

    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleAddStep = (e, visionId) => {
    e.preventDefault();
    const text = (newSteps[visionId] || "").trim();
    if (!text) return;

    updateVisions(
      visions.map((v) =>
        v.id === visionId
          ? {
              ...v,
              checklist: [
                ...(v.checklist || []),
                { id: "vc_" + Date.now(), text, done: false },
              ],
            }
          : v
      )
    );
    setNewSteps((prev) => ({ ...prev, [visionId]: "" }));
  };

  const handleToggleStep = (visionId, stepId) => {
    updateVisions(
      visions.map((v) =>
        v.id === visionId
          ? {
              ...v,
              checklist: (v.checklist || []).map((item) =>
                item.id === stepId ? { ...item, done: !item.done } : item
              ),
            }
          : v
      )
    );
  };

  const handleDeleteStep = (visionId, stepId) => {
    updateVisions(
      visions.map((v) =>
        v.id === visionId
          ? {
              ...v,
              checklist: (v.checklist || []).filter((item) => item.id !== stepId),
            }
          : v
      )
    );
  };

  const handleEdit = (v) => {
    setEditingId(v.id);
    setForm({
      horizon: v.horizon || "1 Tahun",
      title: v.title || "",
      deadline: v.deadline || "2027-11-17",
      firstStep: "",
    });
  };

  const handleDelete = (id) => {
    updateVisions(visions.filter((v) => v.id !== id));
    notify("Visi dihapus.");
  };

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div>
          <h1 className="text-2xl font-bold">
            {editingId ? "Edit Target Visi" : "Visi & Peta Jalan"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Persentase pencapaian setiap visi dihitung otomatis dari checklist
            kegiatan kecil yang diselesaikan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <select
            value={form.horizon}
            onChange={(e) => setForm({ ...form, horizon: e.target.value })}
            className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            {HORIZONS.map((h) => (
              <option key={h} value={h} className="text-slate-900">
                {h}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Judul Visi Strategis..."
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          {editingId ? (
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          ) : (
            <input
              type="text"
              placeholder="Langkah kecil pertama..."
              value={form.firstStep}
              onChange={(e) => setForm({ ...form, firstStep: e.target.value })}
              className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          )}
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> {editingId ? "Simpan" : "Add Visi"}
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visions.map((v) => {
          const pct = getProgress(v);
          return (
            <div
              key={v.id}
              className={`p-5 rounded-2xl border space-y-4 ${cardClasses}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-bold uppercase">
                    {v.horizon}
                  </span>
                  <h3 className="text-lg font-black tracking-tight mt-1">
                    {v.title}
                  </h3>
                  {v.deadline && (
                    <div className="text-xs text-slate-500 mt-0.5">
                      Target: {v.deadline}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEdit(v)}
                    className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-indigo-600"
                    title="Edit Visi"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-500"
                    title="Hapus Visi"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-500">Progres Checklist</span>
                  <span className={pct >= 100 ? "text-emerald-600" : "text-indigo-600"}>
                    {pct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300 bg-indigo-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                {(v.checklist || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleStep(v.id, item.id)}
                      className="flex items-center gap-2 text-left flex-1"
                    >
                      {item.done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className={item.done ? "line-through text-slate-400" : ""}>
                        {item.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStep(v.id, item.id)}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => handleAddStep(e, v.id)} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tambah langkah kecil baru..."
                  value={newSteps[v.id] || ""}
                  onChange={(e) =>
                    setNewSteps((prev) => ({ ...prev, [v.id]: e.target.value }))
                  }
                  className="flex-1 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  + Add
                </button>
              </form>
            </div>
          );
        })}

        {visions.length === 0 && (
          <div className={`p-6 rounded-2xl border text-xs text-slate-400 md:col-span-2 text-center ${cardClasses}`}>
            Belum ada visi yang ditambahkan. Mulai dari form di atas.
          </div>
        )}
      </div>
    </div>
  );
}