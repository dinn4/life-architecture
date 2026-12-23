export const formatCurrency = (amount, currency = "IDR", usdRate = 16000) => {
  const num = Number(amount) || 0;
  if (currency === "USD") {
    const usd = num / (Number(usdRate) || 16000);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(usd);
  }
  return "Rp " + new Intl.NumberFormat("id-ID").format(num);
};

export const calculateWealthSummary = (fin) => {
  const data = fin || {
    currency: "IDR",
    usdRate: 16000,
    targetWealth: 0,
    incomes: [],
    expenses: [],
  };

  const totalIncome = (data.incomes || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const totalExpense = (data.expenses || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const dailyBizNet = (data.dailyBusinessLogs || []).reduce(
    (sum, item) =>
      sum +
      (item.type === "Profit"
        ? Number(item.amount) || 0
        : -(Number(item.amount) || 0)),
    0
  );
  const miceNet = (data.miceEvents || []).reduce((sum, ev) => {
    const rev =
      (Number(ev.ticketRevenue) || 0) + (Number(ev.sponsorRevenue) || 0);
    const budget = (ev.budgetItems || []).reduce(
      (bSum, b) =>
        bSum +
        (Number(b.qty) || 0) *
          (Number(b.freq) || 1) *
          (Number(b.unitCost) || 0),
      0
    );
    return sum + (rev - budget);
  }, 0);

  const includeBiz = data.includeBusinessProfitInWealth !== false;
  const currentWealth =
    totalIncome - totalExpense + (includeBiz ? dailyBizNet + miceNet : 0);
  const remainingWealth = Math.max(
    0,
    (Number(data.targetWealth) || 0) - currentWealth
  );

  return {
    totalIncome,
    totalExpense,
    dailyBizNet,
    miceNet,
    currentWealth,
    remainingWealth,
  };
};