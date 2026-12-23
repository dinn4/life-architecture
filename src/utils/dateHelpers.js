export const MONTHS_ID = [
  { index: 0, name: "Januari", days: 31 },
  { index: 1, name: "Februari", days: 28 },
  { index: 2, name: "Maret", days: 31 },
  { index: 3, name: "April", days: 30 },
  { index: 4, name: "Mei", days: 31 },
  { index: 5, name: "Juni", days: 30 },
  { index: 6, name: "Juli", days: 31 },
  { index: 7, name: "Agustus", days: 31 },
  { index: 8, name: "September", days: 30 },
  { index: 9, name: "Oktober", days: 31 },
  { index: 10, name: "November", days: 30 },
  { index: 11, name: "Desember", days: 31 },
];

export const getDaysInMonth = (year, monthIndex) =>
  new Date(year, monthIndex + 1, 0).getDate();

export const getTodayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

export const addDaysISO = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

// Format tanggal jadi "YYYY-MM-DD"
export const toISO = (year, monthIdx, day) => {
  const m = String(monthIdx + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
};

// Ambil semua catatan milik 1 tanggal
export const getDayBundle = (profile, year, monthIdx, day, data = {}) => {
  const dateISO = toISO(year, monthIdx, day);

  const moodLevel = profile.emotionLogs?.[monthIdx]?.[day] || null;
  const journals = (data.journals || profile.journals || []).filter(
    (j) => j.date === dateISO
  );
  const diaries = (data.partnerDiaries || profile.partnerDiaries || []).filter(
    (d) => d.date === dateISO
  );
  const spiritual = (data.spiritualLogs || profile.spiritualLogs || []).filter(
    (s) => s.date === dateISO
  );
  const evaluations = (
    data.evaluationLogs ||
    profile.evaluationLogs ||
    data.evaluations ||
    data.analyticsLogs ||
    profile.evaluations ||
    profile.analyticsLogs ||
    []
  ).filter((e) => e.date === dateISO);
  const qualitiesDone = (profile.qualities || []).filter((q) =>
    (q.monthlyLogs?.[monthIdx] || []).includes(day)
  );

  return {
    dateISO,
    moodLevel,
    journals,
    diaries,
    spiritual,
    evaluations,
    qualitiesDone,
  };
};

// Hitung rekap keseluruhan 1 bulan
export const getMonthlyRecap = (profile, year, monthIdx, daysInMonth, data = {}) => {
  const qualities = profile.qualities || [];
  const totalChecks = qualities.reduce(
    (sum, q) => sum + (q.monthlyLogs?.[monthIdx] || []).length,
    0
  );
  const maxChecks = Math.max(1, qualities.length * daysInMonth);
  const consistencyPct = Math.round((totalChecks / maxChecks) * 100);

  const monthMoodObj = profile.emotionLogs?.[monthIdx] || {};
  const moodValues = Object.values(monthMoodObj).map(Number).filter(Boolean);
  const avgMood = moodValues.length
    ? Math.round(moodValues.reduce((a, b) => a + b, 0) / moodValues.length)
    : 0;

  const prefix = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
  const totalJournals = (data.journals || profile.journals || []).filter((j) =>
    String(j.date || "").startsWith(prefix)
  ).length;
  const totalEvaluations = (
  data.evaluationLogs ||
  profile.evaluationLogs ||
  data.evaluations ||
  data.analyticsLogs ||
  profile.evaluations ||
  profile.analyticsLogs ||
  []
).filter((e) => String(e.date || "").startsWith(prefix)).length;
  const totalSpiritual = (data.spiritualLogs || profile.spiritualLogs || []).filter(
    (s) => String(s.date || "").startsWith(prefix)
  ).length;

  return {
    consistencyPct,
    totalChecks,
    moodDays: moodValues.length,
    avgMood,
    totalJournals,
    totalEvaluations,
    totalSpiritual,
  };
};