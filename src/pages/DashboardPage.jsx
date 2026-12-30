import React, { useState } from "react";
import { formatCurrency, calculateWealthSummary } from "../utils/currency";
import { X } from "lucide-react";
import { EMOTION_LEVELS } from "../data/constants";
import { getDayBundle, getMonthlyRecap } from "../utils/dateHelpers";

const ProgressBar = ({ pct, color }) => (
  <div className="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
    <div
      className="h-full rounded-full"
      style={{
        width: `${Math.min(100, pct)}%`,
        background: color,
        transition: "width .8s ease",
      }}
    />
  </div>
);

const defaultCalcVisionProgress = (vision) => {
  const list = vision?.checklist || [];
  if (list.length === 0) return 0;
  return Math.round((list.filter((item) => item.done).length / list.length) * 100);
};

export default function DashboardPage({
  t,
  data,
  profile,
  actorKey,
  persistData,
  notify,
  activeMonthObj,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  setActiveTab,
  cardClasses,
  calcVisionProgress = defaultCalcVisionProgress,
}) {
  const [selectedDay, setSelectedDay] = useState(null);

  const safeMonth = activeMonthObj || {
    index: new Date().getMonth(),
    name: new Date().toLocaleString("id-ID", { month: "long" }),
    days: new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate(),
  };

  const qualities = profile.qualities || [];
  const daysInMonth = safeMonth.days;

  const qualityCounts = qualities.map((item) => ({
    name: item.name,
    n: (item.monthlyLogs?.[selectedMonth] || []).length,
  }));
  const totalChecked = qualityCounts.reduce((acc, item) => acc + item.n, 0);
  const disciplinePct = Math.round(
    (totalChecked / Math.max(1, qualities.length * daysInMonth)) * 100
  );

  const visions = profile.visions || [];
  const visionPct = visions.length
    ? Math.round(
        visions.reduce((acc, v) => acc + calcVisionProgress(v), 0) /
          visions.length
      )
    : 0;

  const fin = profile.finance || {
    currency: "IDR",
    usdRate: 16000,
    targetWealth: 0,
    incomes: [],
    expenses: [],
  };
  const wealthSummary = calculateWealthSummary(fin);
  const wealthPct =
    fin.targetWealth > 0
      ? Math.min(
          100,
          Math.round((wealthSummary.currentWealth / fin.targetWealth) * 100)
        )
      : 0;
  const savingsRate =
    wealthSummary.totalIncome > 0
      ? Math.round(
          ((wealthSummary.totalIncome - wealthSummary.totalExpense) /
            wealthSummary.totalIncome) *
            100
        )
      : 0;

  const commitments = data.sharedSpace?.commitments || [];
  const commitmentPct = commitments.length
    ? Math.round(
        commitments.reduce((acc, c) => acc + (Number(c.progress) || 0), 0) /
          commitments.length
      )
    : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysDiff = (dateStr) =>
    dateStr
      ? Math.round((new Date(dateStr + "T00:00:00") - today) / 86400000)
      : null;

  const sortedAgendas = [...(data.agendas || [])].sort((a, b) =>
    String(a.endDate).localeCompare(String(b.endDate))
  );
  const overdueAgendas = sortedAgendas.filter(
    (a) => getDaysDiff(a.endDate) < 0 && (Number(a.progress) || 0) < 100
  );

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? "Selamat pagi"
      : hour < 15
      ? "Selamat siang"
      : hour < 18
      ? "Selamat sore"
      : "Selamat malam";

  const insights = [];
  if (qualities.length && disciplinePct < 50) {
    insights.push({
      tone: "warn",
      text: `Disiplin ${safeMonth.name} baru ${disciplinePct}%. Pilih 1–2 kualitas inti dan kunci dulu konsistensinya.`,
    });
  }
  if (disciplinePct >= 80) {
    insights.push({
      tone: "good",
      text: `Disiplin ${disciplinePct}% — standar tinggi. Pertahankan dan naikkan kualitas, bukan hanya jumlah centang.`,
    });
  }
  if (overdueAgendas.length) {
    insights.push({
      tone: "bad",
      text: `${overdueAgendas.length} agenda melewati tenggat dan belum selesai: ${overdueAgendas
        .slice(0, 2)
        .map((a) => a.title)
        .join("; ")}.`,
    });
  }
  if (wealthSummary.totalIncome > 0 && savingsRate < 20) {
    insights.push({
      tone: "warn",
      text: `Rasio tabungan ${savingsRate}% (di bawah acuan 20%). Tinjau pos pengeluaran terbesar di Arsitektur Keuangan.`,
    });
  }
  if (wealthSummary.totalIncome > 0 && savingsRate >= 20) {
    insights.push({
      tone: "good",
      text: `Rasio tabungan ${savingsRate}% — sehat. Pastikan surplus dialokasikan ke target wealth.`,
    });
  }
  if (!visions.length) {
    insights.push({
      tone: "warn",
      text: "Belum ada visi. Tanpa arah, disiplin harian sulit terukur dampaknya.",
    });
  }
  if (!insights.length) {
    insights.push({
      tone: "good",
      text: "Tidak ada peringatan kritis. Lanjutkan ritme eksekusi.",
    });
  }

  const insightToneClasses = {
    good: "border-emerald-500/40 bg-emerald-500/10",
    warn: "border-amber-500/40 bg-amber-500/10",
    bad: "border-rose-500/40 bg-rose-500/10",
  };

  const DonutCard = ({ pct, color, label, sub }) => {
    const circumference = 2 * Math.PI * 34;
    return (
      <div
        className={`la-card p-5 rounded-2xl border ${cardClasses} flex items-center gap-4`}
        role="img"
        aria-label={`${label}: ${pct}%`}
      >
        <svg width="84" height="84" viewBox="0 0 84 84" className="shrink-0">
          <circle
            cx="42"
            cy="42"
            r={34}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="8"
          />
          <circle
            cx="42"
            cy="42"
            r={34}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - Math.min(100, pct) / 100)}
            transform="rotate(-90 42 42)"
            style={{ transition: "stroke-dashoffset .8s ease" }}
          />
          <text
            x="42"
            y="47"
            textAnchor="middle"
            fontSize="17"
            fontWeight="800"
            fill="currentColor"
          >
            {pct}%
          </text>
        </svg>
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {label}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 leading-snug">
            {sub}
          </div>
        </div>
      </div>
    );
  };

  const handleSaveMood = (day, level) => {
    if (!persistData || !actorKey) {
      notify?.("Prop persistData/actorKey belum dikirim dari App.jsx.");
      return;
    }

    const monthLogs = { ...(profile.emotionLogs?.[selectedMonth] || {}) };
    if (level) {
      monthLogs[day] = Number(level);
    } else {
      delete monthLogs[day];
    }

    persistData({
      ...data,
      profiles: {
        ...data.profiles,
        [actorKey]: {
          ...profile,
          emotionLogs: {
            ...(profile.emotionLogs || {}),
            [selectedMonth]: monthLogs,
          },
        },
      },
    });
    notify?.(`Mood tanggal ${day} disimpan!`);
  };

  const dailyCounts = Array.from({ length: daysInMonth }, (_, idx) =>
    qualities.filter((q) =>
      (q.monthlyLogs?.[selectedMonth] || []).includes(idx + 1)
    ).length
  );
  const maxQualityCount = Math.max(1, qualities.length);

  const recap = getMonthlyRecap(profile, selectedYear, selectedMonth, daysInMonth, data);
  const bundle = selectedDay
  ? getDayBundle(profile, selectedYear, selectedMonth, selectedDay, data)
  : null;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <section className="la-hero bg-indigo-600 p-5 sm:p-7 rounded-3xl text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-200">
              {t.extra.activeWorkspace} · {profile.role}
            </div>
            <h1 className="text-3xl md:text-4xl font-black mt-2 leading-tight">
              {greeting}, {String(profile.name).split(" — ")[0].trim()}.
            </h1>
            <p className="text-sm text-indigo-100/90 mt-2 italic">
              {profile.customQuote || t.philosophy}
            </p>
            <div className="text-xs text-indigo-200 mt-3">
              {today.toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("identity")}
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 text-xs font-bold shadow"
            >
              Catat Disiplin Hari Ini
            </button>
            <button
              onClick={() => setActiveTab("finance")}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/30"
            >
              Buka Keuangan
            </button>
          </div>
        </div>
      </section>

      {/* Month Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-500">
          Ringkasan {safeMonth.name} {selectedYear}
        </h2>
        <div className="flex items-center gap-1">
          <button
            aria-label="Bulan sebelumnya"
            onClick={() => {
              setSelectedDay(null);
              if (selectedMonth === 0) {
                setSelectedMonth(11);
                setSelectedYear(selectedYear - 1);
              } else {
                setSelectedMonth(selectedMonth - 1);
              }
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold"
          >
            ‹
          </button>
          <button
            aria-label="Bulan berikutnya"
            onClick={() => {
              setSelectedDay(null);
              if (selectedMonth === 11) {
                setSelectedMonth(0);
                setSelectedYear(selectedYear + 1);
              } else {
                setSelectedMonth(selectedMonth + 1);
              }
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold"
          >
            ›
          </button>
        </div>
      </div>

      {/* 4 Donut KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <DonutCard
          pct={disciplinePct}
          color="#6366f1"
          label="Disiplin Karakter"
          sub={`${totalChecked} dari ${qualities.length * daysInMonth} centang`}
        />
        <DonutCard
          pct={visionPct}
          color="#10b981"
          label="Progres Visi"
          sub={`${visions.length} visi aktif`}
        />
        <DonutCard
          pct={wealthPct}
          color="#f59e0b"
          label="Target Wealth"
          sub={`${formatCurrency(
            wealthSummary.currentWealth,
            fin.currency,
            fin.usdRate
          )} dari ${formatCurrency(
            fin.targetWealth,
            fin.currency,
            fin.usdRate
          )}`}
        />
        <DonutCard
          pct={commitmentPct}
          color="#ec4899"
          label="Komitmen Bersama"
          sub={`${commitments.length} komitmen · ${(data.agendas || []).length} agenda`}
        />
      </div>

      {/* Rekap Bulanan Keseluruhan */}
      <section className={`la-card p-5 rounded-2xl border ${cardClasses}`}>
        <h3 className="text-sm font-black mb-3">
          Rekap Bulanan ({safeMonth.name} {selectedYear})
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/70">
            <div className="text-[11px] text-slate-500">Konsistensi Kualitas</div>
            <div className="text-xl font-black text-indigo-500">
              {recap.consistencyPct}%
            </div>
            <div className="text-[10px] text-slate-400">
              {recap.totalChecks} centang
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/70">
            <div className="text-[11px] text-slate-500">Rata-rata Mood</div>
            <div className="text-xl font-black text-purple-500">
              {recap.avgMood || "-"}
            </div>
            <div className="text-[10px] text-slate-400">
              {recap.moodDays} hari tercatat
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/70">
            <div className="text-[11px] text-slate-500">Jurnal Harian</div>
            <div className="text-xl font-black text-sky-500">
              {recap.totalJournals}
            </div>
            <div className="text-[10px] text-slate-400">catatan bulan ini</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/70">
            <div className="text-[11px] text-slate-500">Evaluasi & Spiritual</div>
            <div className="text-xl font-black text-emerald-500">
              {recap.totalEvaluations} / {recap.totalSpiritual}
            </div>
            <div className="text-[10px] text-slate-400">eval / log ibadah</div>
          </div>
        </div>
      </section>

      {/* Insight Otomatis */}
      <section
        className={`la-card p-5 rounded-2xl border ${cardClasses}`}
        aria-label="Insight otomatis"
      >
        <h3 className="text-sm font-black mb-3">Insight Otomatis</h3>
        <ul className="space-y-2">
          {insights.map((item, idx) => (
            <li
              key={idx}
              className={`text-xs leading-relaxed px-3.5 py-2.5 rounded-xl border ${
                insightToneClasses[item.tone]
              }`}
            >
              {item.text}
            </li>
          ))}
        </ul>
      </section>

      {/* 4 Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peta Konsistensi Harian (Klik Tanggal) */}
        <section className={`la-card p-5 rounded-2xl border ${cardClasses}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <h3 className="text-sm font-black">Peta Konsistensi Harian</h3>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" /> Mood
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" /> Jurnal
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Eval
              </span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Klik tanggal untuk melihat jurnal, evaluasi, & mengatur mood hari itu.
          </p>
          <div className="grid grid-cols-7 gap-1.5">
            {dailyCounts.map((count, idx) => {
              const day = idx + 1;
              const d = getDayBundle(profile, selectedYear, selectedMonth, day, data);
              const hasMood = !!d.moodLevel;
              const hasJournal = d.journals.length > 0;
              const hasEval = d.evaluations.length > 0;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  title={`Tgl ${day}: ${count}/${qualities.length} kualitas`}
                  className="aspect-square rounded-lg border border-transparent hover:border-indigo-400 flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition"
                  style={{
                    background: `rgba(99,102,241,${
                      count === 0 ? 0.08 : 0.2 + 0.8 * (count / maxQualityCount)
                    })`,
                    color: count / maxQualityCount > 0.5 ? "#fff" : "inherit",
                  }}
                >
                  <span>{day}</span>
                  <div className="flex gap-0.5 h-1.5">
                    {hasMood && (
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    )}
                    {hasJournal && (
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    )}
                    {hasEval && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Performa per Kualitas */}
        <section className={`la-card p-5 rounded-2xl border ${cardClasses}`}>
          <h3 className="text-sm font-black mb-3">Performa per Kualitas</h3>
          <div className="space-y-3">
            {[...qualityCounts]
              .sort((a, b) => b.n - a.n)
              .slice(0, 7)
              .map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold truncate pr-2">
                      {item.name}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {item.n}/{daysInMonth} hari
                    </span>
                  </div>
                  <ProgressBar
                    pct={(item.n / daysInMonth) * 100}
                    color="linear-gradient(90deg,#6366f1,#8b5cf6)"
                  />
                </div>
              ))}
            {!qualityCounts.length && (
              <div className="text-xs text-slate-500">
                Belum ada kualitas. Tambahkan di Identitas & Kesenjangan.
              </div>
            )}
          </div>
        </section>

        {/* Agenda & Tenggat Terdekat */}
        <section className={`la-card p-5 rounded-2xl border ${cardClasses}`}>
          <h3 className="text-sm font-black mb-3">Agenda & Tenggat Terdekat</h3>
          <div className="space-y-3">
            {sortedAgendas.slice(0, 5).map((agenda) => {
              const diff = getDaysDiff(agenda.endDate);
              const badge =
                (Number(agenda.progress) || 0) >= 100
                  ? ["Selesai", "bg-emerald-500/15 text-emerald-600"]
                  : diff < 0
                  ? [`Terlambat ${-diff} hr`, "bg-rose-500/15 text-rose-600"]
                  : diff <= 3
                  ? [`${diff} hr lagi`, "bg-amber-500/15 text-amber-600"]
                  : [`${diff} hr lagi`, "bg-slate-500/10 text-slate-500"];

              return (
                <div key={agenda.id}>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-semibold truncate">
                      {agenda.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badge[1]}`}
                    >
                      {badge[0]}
                    </span>
                  </div>
                  <ProgressBar
                    pct={Number(agenda.progress) || 0}
                    color="#f59e0b"
                  />
                </div>
              );
            })}
            {!sortedAgendas.length && (
              <div className="text-xs text-slate-500">Belum ada agenda.</div>
            )}
          </div>
        </section>

        {/* Arus Kas */}
        <section className={`la-card p-5 rounded-2xl border ${cardClasses}`}>
          <h3 className="text-sm font-black mb-3">Arus Kas</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ["Pemasukan", wealthSummary.totalIncome, "text-emerald-600"],
              ["Pengeluaran", wealthSummary.totalExpense, "text-rose-600"],
              [
                "Rasio Tabung",
                null,
                savingsRate >= 20 ? "text-emerald-600" : "text-amber-600",
              ],
            ].map(([label, val, cls]) => (
              <div
                key={label}
                className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60"
              >
                <div className="text-[10px] uppercase font-bold text-slate-500">
                  {label}
                </div>
                <div className={`text-sm font-black mt-1 ${cls}`}>
                  {val === null
                    ? `${savingsRate}%`
                    : formatCurrency(val, fin.currency, fin.usdRate)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-[11px] text-slate-500 mb-1">
            Menuju target wealth
          </div>
          <ProgressBar
            pct={wealthPct}
            color="linear-gradient(90deg,#f59e0b,#ef4444)"
          />
        </section>
      </div>

      {/* Modal Detail Tanggal */}
      {selectedDay && bundle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold">
                  Detail {selectedDay} {safeMonth.name} {selectedYear}
                </h3>
                <p className="text-xs text-slate-400">{bundle.dateISO}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mood Harian */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-purple-500 dark:text-purple-400">
                Mood / Frekuensi Emosi
              </label>
              <select
                value={bundle.moodLevel ? String(bundle.moodLevel) : ""}
                onChange={(e) => handleSaveMood(selectedDay, e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent dark:bg-slate-800 text-xs"
                >
                <option value="">-- Pilih Mood --</option>
                {EMOTION_LEVELS.map((m) => (
                    <option key={m.level} value={String(m.level)}>
                    {m.level} — {m.name}
                    </option>
                ))}
                </select>
            </div>

            {/* Jurnal Harian */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-sky-500 dark:text-sky-400">
                Jurnal Harian ({bundle.journals.length})
              </div>
              {bundle.journals.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada jurnal di tanggal ini.
                </p>
              ) : (
                bundle.journals.map((j) => (
                  <div
                    key={j.id}
                    className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-xs space-y-1"
                  >
                    <div className="font-bold">{j.title}</div>
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">
                      {j.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Evaluasi */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-emerald-500 dark:text-emerald-400">
                Evaluasi ({bundle.evaluations.length})
              </div>
              {bundle.evaluations.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada evaluasi di tanggal ini.
                </p>
              ) : (
                bundle.evaluations.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-xs space-y-1"
                  >
                    {ev.context ? (
                      <>
                        <div><strong>Konteks:</strong> {ev.context}</div>
                        <div><strong>Poin Utama:</strong> {ev.mainPoints || "-"}</div>
                        <div><strong>Area Perbaikan:</strong> {ev.improvementAreas || "-"}</div>
                        <div><strong>Masalah:</strong> {ev.problemsCaused || "-"}</div>
                      </>
                    ) : (
                      ev.note || ev.content || ev.title
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}