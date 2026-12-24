import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { MONTHS_ID, getDaysInMonth, getTodayISO } from "../utils/dateHelpers";

const SCOPE_STYLES = {
  Publik: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Pribadi: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
};

// Biar data agenda lama (Bersama / Partner A / Partner B) tetap terbaca rapi
function normalizeScope(ag) {
  if (ag.scope === "Publik" || ag.scope === "Bersama") return "Publik";
  return "Pribadi";
}

function isVisibleForActor(ag, actorKey) {
  const scope = normalizeScope(ag);
  if (scope === "Publik") return true;
  if (actorKey === "shared") return false; // Ruang Tim hanya tampilkan agenda Publik
  if (!actorKey) return true;
  if (ag.owner) return ag.owner === actorKey;
  if (ag.scope === "Partner A") return actorKey === "partnerA" || actorKey === "a";
  if (ag.scope === "Partner B") return actorKey === "partnerB" || actorKey === "b";
  return true;
}

export default function CalendarPage({
  t,
  data,
  actorKey,
  persistData,
  notify,
  cardClasses,
}) {
  const allAgendas = data.agendas || [];
  const agendas = allAgendas.filter((ag) => isVisibleForActor(ag, actorKey));

  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedDateISO, setSelectedDateISO] = useState(null);
  const [listMode, setListMode] = useState("month"); // "month" | "all"
  const [form, setForm] = useState({
    title: "",
    scope: "Publik",
    startDate: getTodayISO(),
    endDate: getTodayISO(),
    progress: 0,
  });

  const daysCount = getDaysInMonth(selectedYear, selectedMonth);
  const monthDays = Array.from({ length: daysCount }, (_, i) => i + 1);

  const handleAddAgenda = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const startDate = form.startDate || getTodayISO();
    const endDate =
      form.endDate && form.endDate >= startDate ? form.endDate : startDate;
    const startObj = new Date(startDate);
    const endObj = new Date(endDate);

    const item = {
      id: "ag_" + Date.now(),
      title: form.title.trim(),
      scope: form.scope, // "Publik" atau "Pribadi"
      owner: form.scope === "Pribadi" ? actorKey || "private" : "public",
      startDate,
      endDate,
      year: startObj.getFullYear(),
      monthIndex: startObj.getMonth(),
      startDay: startObj.getDate(),
      endDay: endObj.getDate(),
      progress: Number(form.progress) || 0,
    };

    persistData({ ...data, agendas: [item, ...allAgendas] });
    setForm({
      title: "",
      scope: "Publik",
      startDate: getTodayISO(),
      endDate: getTodayISO(),
      progress: 0,
    });
    notify(
      item.scope === "Publik"
        ? "Agenda Publik ditambahkan ke Kalender Bersama!"
        : "Agenda Pribadi berhasil ditambahkan!"
    );
  };

  const monthAgendas = agendas.filter((ag) => {
    const start = new Date(ag.startDate);
    const end = new Date(ag.endDate || ag.startDate);
    const monthStart = new Date(selectedYear, selectedMonth, 1);
    const monthEnd = new Date(selectedYear, selectedMonth, daysCount);
    return start <= monthEnd && end >= monthStart;
  });

  const displayedAgendas = selectedDateISO
    ? agendas.filter(
        (ag) =>
          selectedDateISO >= ag.startDate &&
          selectedDateISO <= (ag.endDate || ag.startDate)
      )
    : listMode === "month"
    ? monthAgendas
    : agendas;

  return (
    <div className="space-y-6">
      <div className={`p-6 rounded-2xl border space-y-4 ${cardClasses}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{t.extra.calTitle}</h1>
          <div className="flex items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(Number(e.target.value));
                setSelectedDateISO(null);
              }}
              className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
            >
              {MONTHS_ID.map((m) => (
                <option key={m.index} value={m.index} className="text-slate-900">
                  {m.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value) || 2026);
                setSelectedDateISO(null);
              }}
              className="w-20 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
            />
          </div>
        </div>

        <form
          onSubmit={handleAddAgenda}
          className="grid grid-cols-1 md:grid-cols-6 gap-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
        >
          <input
            type="text"
            placeholder="Judul agenda / room plan..."
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="md:col-span-2 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <select
            value={form.scope}
            onChange={(e) => setForm({ ...form, scope: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-semibold"
          >
            <option value="Publik" className="text-slate-900">
              Publik (Ruang Bersama)
            </option>
            <option value="Pribadi" className="text-slate-900">
              Pribadi
            </option>
          </select>
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => {
              const newStart = e.target.value;
              setForm((prev) => ({
                ...prev,
                startDate: newStart,
                endDate: prev.endDate < newStart ? newStart : prev.endDate,
              }));
            }}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <input
            type="date"
            min={form.startDate}
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> {t.extra.addButton.replace("+ ", "")}
          </button>
        </form>
      </div>

      {/* Grid Tanggal Interaktif */}
      <div className={`p-6 rounded-2xl border space-y-3 overflow-x-auto ${cardClasses}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-bold">
            {MONTHS_ID[selectedMonth].name} {selectedYear}
          </div>
          {selectedDateISO && (
            <button
              type="button"
              onClick={() => setSelectedDateISO(null)}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              <X className="w-3.5 h-3.5" /> Reset Filter ({selectedDateISO})
            </button>
          )}
        </div>
        <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5 min-w-[320px]">
          {monthDays.map((day) => {
            const iso = `${selectedYear}-${String(selectedMonth + 1).padStart(
              2,
              "0"
            )}-${String(day).padStart(2, "0")}`;
            const dayAgendas = monthAgendas.filter(
              (ag) => iso >= ag.startDate && iso <= (ag.endDate || ag.startDate)
            );
            const hasAgenda = dayAgendas.length > 0;
            const isSelected = selectedDateISO === iso;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDateISO(isSelected ? null : iso)}
                title={
                  dayAgendas.map((a) => a.title).join(", ") || "Tidak ada agenda"
                }
                className={`relative p-2 rounded-lg border text-center text-xs font-bold transition ${
                  isSelected
                    ? "ring-2 ring-indigo-400 bg-indigo-700 text-white border-indigo-700"
                    : hasAgenda
                    ? "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {day}
                {hasAgenda && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black flex items-center justify-center">
                    {dayAgendas.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Agenda */}
      <div className={`p-6 rounded-2xl border space-y-3 ${cardClasses}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">
            {selectedDateISO
              ? `Agenda Tanggal ${selectedDateISO} (${displayedAgendas.length})`
              : `Daftar Agenda (${displayedAgendas.length})`}
          </h2>
          {!selectedDateISO && (
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setListMode("month")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  listMode === "month"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Bulan Ini
              </button>
              <button
                type="button"
                onClick={() => setListMode("all")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  listMode === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Semua ({agendas.length})
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          {displayedAgendas.length === 0 ? (
            <div className="text-xs text-slate-500 py-6 text-center">
              Belum ada agenda untuk filter ini.
            </div>
          ) : (
            displayedAgendas.map((ag) => {
              const displayScope = normalizeScope(ag);
              return (
                <div
                  key={ag.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">{ag.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          SCOPE_STYLES[displayScope]
                        }`}
                      >
                        {displayScope}
                      </span>
                    </div>
                    <div className="text-slate-500">
                      {ag.startDate} → {ag.endDate}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={ag.progress || 0}
                      onChange={(e) =>
                        persistData({
                          ...data,
                          agendas: allAgendas.map((item) =>
                            item.id === ag.id
                              ? { ...item, progress: Number(e.target.value) }
                              : item
                          ),
                        })
                      }
                      className="w-24 accent-indigo-600"
                    />
                    <span className="font-bold text-indigo-600 w-9 text-right">
                      {ag.progress || 0}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        persistData({
                          ...data,
                          agendas: allAgendas.filter((item) => item.id !== ag.id),
                        });
                        notify("Agenda dihapus.");
                      }}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}