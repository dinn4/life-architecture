import React, { useState } from "react";
import { Plus, Trash2, CheckSquare, Square } from "lucide-react";

export default function DailyTasksPage({
  data,
  profile,
  actorKey,
  persistData,
  notify,
  cardClasses,
}) {
  const tasks = profile.dailyTasks || [];
  const [form, setForm] = useState({ text: "", friction: "" });

  const updateTasks = (nextTasks) => {
    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: { ...profile, dailyTasks: nextTasks },
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.text.trim()) return;
    updateTasks([
      {
        id: "dt_" + Date.now(),
        text: form.text.trim(),
        done: false,
        friction: form.friction.trim(),
      },
      ...tasks,
    ]);
    setForm({ text: "", friction: "" });
    notify("Aktivitas harian ditambahkan!");
  };

  return (
    <div className={`p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div>
        <h1 className="text-2xl font-bold">Aktivitas & Friksi</h1>
        <p className="text-xs text-slate-500 mt-1">
          Catat tugas prioritas harian dan hambatan/friksi yang mengganggu fokus
          eksekusi.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          type="text"
          placeholder="Tugas / aktivitas prioritas..."
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
        />
        <input
          type="text"
          placeholder="Catatan friksi / gangguan (opsional)..."
          value={form.friction}
          onChange={(e) => setForm({ ...form, friction: e.target.value })}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Aktivitas
        </button>
      </form>

      <div className="space-y-2.5">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  updateTasks(
                    tasks.map((t) =>
                      t.id === task.id ? { ...t, done: !t.done } : t
                    )
                  )
                }
                className="flex items-start gap-2 text-left flex-1 font-semibold"
              >
                {task.done ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <span className={task.done ? "line-through text-slate-400" : ""}>
                  {task.text}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  updateTasks(tasks.filter((t) => t.id !== task.id));
                  notify("Aktivitas dihapus.");
                }}
                className="text-rose-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            {task.friction && (
              <div className="text-amber-600 dark:text-amber-400 pl-6">
                <strong>Friksi:</strong> {task.friction}
              </div>
            )}
          </div>
        ))}
        {tasks.length === 0 && (
          <p className="text-xs text-slate-400 text-center py-4">
            Belum ada aktivitas harian.
          </p>
        )}
      </div>
    </div>
  );
}