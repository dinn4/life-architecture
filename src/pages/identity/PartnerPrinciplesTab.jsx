import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getTodayISO } from "../../utils/dateHelpers";

export default function PartnerPrinciplesTab({
  profile,
  updateProfile,
  notify,
  cardClasses,
}) {
  const principles = profile.partnerPrinciples || [];
  const diaries = profile.partnerDiaries || [];

  const [principleForm, setPrincipleForm] = useState({ title: "", detail: "" });
  const [diaryForm, setDiaryForm] = useState({
    date: getTodayISO(),
    entry: "",
  });

  const handleAddPrinciple = (e) => {
    e.preventDefault();
    if (!principleForm.title.trim()) return;
    updateProfile({
      partnerPrinciples: [
        { id: "pp_" + Date.now(), ...principleForm },
        ...principles,
      ],
    });
    setPrincipleForm({ title: "", detail: "" });
    notify("Prinsip kemitraan baru berhasil ditambahkan!");
  };

  const handleDeletePrinciple = (id) => {
    updateProfile({
      partnerPrinciples: principles.filter((item) => item.id !== id),
    });
  };

  const handleAddDiary = (e) => {
    e.preventDefault();
    if (!diaryForm.entry.trim()) return;
    updateProfile({
      partnerDiaries: [{ id: "pd_" + Date.now(), ...diaryForm }, ...diaries],
    });
    setDiaryForm({ ...diaryForm, entry: "" });
    notify("Catatan Diary berhasil ditambahkan dan disimpan!");
  };

  const handleDeleteDiary = (id) => {
    updateProfile({
      partnerDiaries: diaries.filter((item) => item.id !== id),
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* I. Pasangan & Prinsip Kemitraan */}
      <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <h2 className="text-base sm:text-lg font-bold">
          I. Pasangan & Prinsip Kemitraan
        </h2>

        <form
          onSubmit={handleAddPrinciple}
          className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3"
        >
          <input
            type="text"
            placeholder="Judul Prinsip..."
            value={principleForm.title}
            onChange={(e) =>
              setPrincipleForm({ ...principleForm, title: e.target.value })
            }
            className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          />
          <input
            type="text"
            placeholder="Penjelasan standar & kesepakatan..."
            value={principleForm.detail}
            onChange={(e) =>
              setPrincipleForm({ ...principleForm, detail: e.target.value })
            }
            className="w-full min-w-0 p-2.5 sm:p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Add Prinsip
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {principles.map((item) => (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="font-bold text-sm leading-snug min-w-0">
                  {item.title}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePrinciple(item.id)}
                  className="text-rose-500 p-0.5 shrink-0"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Diary Mandiri */}
      <div className={`p-4 sm:p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <h3 className="text-sm sm:text-base font-bold">
          Diary Mandiri — Monitoring Standar & Progres
        </h3>

        <form onSubmit={handleAddDiary} className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
            <label className="text-xs font-semibold shrink-0">Tanggal:</label>
            <input
              type="date"
              value={diaryForm.date}
              onChange={(e) =>
                setDiaryForm({ ...diaryForm, date: e.target.value })
              }
              className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <textarea
            rows="3"
            placeholder="Tuliskan refleksi mandiri dan catatan evaluasi progres..."
            value={diaryForm.entry}
            onChange={(e) =>
              setDiaryForm({ ...diaryForm, entry: e.target.value })
            }
            className="w-full min-w-0 p-3 sm:p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs sm:text-sm"
          />
          <div className="flex sm:justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Add & Simpan Diary
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {diaries.map((item) => (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex justify-between items-center gap-2">
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {item.date}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDiary(item.id)}
                  className="text-rose-500 p-0.5 shrink-0"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                {item.entry}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}