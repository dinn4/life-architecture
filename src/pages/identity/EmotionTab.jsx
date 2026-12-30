import React, { useState } from "react";
import { EMOTION_LEVELS } from "../../data/constants";

export default function EmotionTab({
  profile,
  activeMonthObj,
  selectedMonth,
  updateProfile,
  notify,
  cardClasses,
}) {
  const days = Array.from({ length: activeMonthObj.days }, (_, i) => i + 1);
  const monthEmotions = profile.emotionLogs?.[selectedMonth] || {};

  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [selectedLevel, setSelectedLevel] = useState(400);

  const handleSave = () => {
    const currentLogs = profile.emotionLogs || {};
    updateProfile({
      emotionLogs: {
        ...currentLogs,
        [selectedMonth]: {
          ...(currentLogs[selectedMonth] || {}),
          [selectedDay]: selectedLevel,
        },
      },
    });
    notify("Frekuensi emosi harian disimpan!");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-2xl border space-y-5 ${cardClasses}`}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold">
            D. Kesadaran Emosi — Skala Frekuensi ({activeMonthObj.name})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor stabilitas kondisi mental & kejernihan pengambilan keputusan harian.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="number"
              min="1"
              max={activeMonthObj.days}
              value={selectedDay}
              onChange={(e) => setSelectedDay(Number(e.target.value))}
              className="w-20 shrink-0 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold"
            />
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(Number(e.target.value))}
              className="flex-1 min-w-0 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
            >
              {EMOTION_LEVELS.map((em) => (
                <option key={em.level} value={em.level} className="text-slate-900">
                  {em.level} — {em.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Simpan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {days.map((day) => {
          const lvl = monthEmotions[day];
          const found = EMOTION_LEVELS.find((e) => e.level === lvl);
          return (
            <div
              key={day}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs flex flex-col justify-between"
            >
              <span className="font-bold text-slate-400">Tgl {day}</span>
              {found ? (
                <span className="font-bold mt-1" style={{ color: found.color }}>
                  {found.level} ({found.name.split("/")[0].trim()})
                </span>
              ) : (
                <span className="text-slate-400 mt-1">-</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}