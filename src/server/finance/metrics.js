const MIN_CAP_PAISE = 50000; // ₹500

function toIsoDate(val) {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val ?? '').slice(0, 10);
}

function roundToNearest100RupeesPaise(paise) {
  const rupees100 = Math.round(paise / 10000) * 10000;
  return Math.max(MIN_CAP_PAISE, rupees100);
}

function computeHealthScore(incomePaise, expensePaise) {
  if (incomePaise <= 0) return expensePaise === 0 ? 60 : 35;
  const savingsRate = (incomePaise - expensePaise) / incomePaise;
  return Math.round(Math.max(20, Math.min(100, 42 + savingsRate * 85)));
}

function formatInrShort(paise) {
  return `₹${Math.round(Math.abs(paise) / 100).toLocaleString('en-IN')}`;
}

export function computeBudgetStatus(spentPaise, capPaise) {
  const spent = Number(spentPaise) || 0;
  const cap = Number(capPaise) || 0;
  if (cap <= 0) return spent > 0 ? 'Over' : 'On track';
  if (spent > cap) return 'Over';
  if (spent > cap * 0.85) return 'Watch';
  return 'On track';
}

export function computeFinancialMetrics(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      hasData: false,
      latestMonth: null,
      monthlySummaries: [],
      latestSummary: null,
      previousSummary: null,
      expenseDeltaPct: 0,
      incomeDeltaPct: 0,
      categoryBreakdown: [],
      recurringLeaks: [],
      topMerchants: [],
    };
  }

  const normalized = rows
    .map((r) => {
      const date = toIsoDate(r.date);
      const month = date.slice(0, 7);
      return {
        date,
        month,
        amountPaise: Math.max(0, Math.round(Number(r.amountPaise) || 0)),
        type: String(r.type ?? '').toLowerCase() === 'credit' ? 'credit' : 'debit',
        category: String(r.category || 'Other').trim() || 'Other',
        merchant: String(r.merchant || 'Merchant').trim() || 'Merchant',
        isRecurring: Boolean(r.isRecurring),
      };
    })
    .filter((r) => r.month.length === 7 && r.amountPaise > 0);

  if (normalized.length === 0) {
    return {
      hasData: false,
      latestMonth: null,
      monthlySummaries: [],
      latestSummary: null,
      previousSummary: null,
      expenseDeltaPct: 0,
      incomeDeltaPct: 0,
      categoryBreakdown: [],
      recurringLeaks: [],
      topMerchants: [],
    };
  }

  const monthMap = new Map();
  for (const tx of normalized) {
    let bucket = monthMap.get(tx.month);
    if (!bucket) {
      bucket = {
        month: tx.month,
        incomePaise: 0,
        expensePaise: 0,
        transactionCount: 0,
      };
      monthMap.set(tx.month, bucket);
    }
    if (tx.type === 'credit') bucket.incomePaise += tx.amountPaise;
    else bucket.expensePaise += tx.amountPaise;
    bucket.transactionCount += 1;
  }

  const monthlySummaries = Array.from(monthMap.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => {
      const netPaise = m.incomePaise - m.expensePaise;
      const savingsRatePct =
        m.incomePaise > 0 ? Math.round(((m.incomePaise - m.expensePaise) / m.incomePaise) * 1000) / 10 : 0;
      return {
        ...m,
        netPaise,
        savingsRatePct,
        healthScore: computeHealthScore(m.incomePaise, m.expensePaise),
      };
    });

  const latestSummary = monthlySummaries[monthlySummaries.length - 1];
  const previousSummary = monthlySummaries.length > 1 ? monthlySummaries[monthlySummaries.length - 2] : null;
  const latestMonth = latestSummary.month;

  const expenseDeltaPct =
    previousSummary && previousSummary.expensePaise > 0
      ? Math.round(((latestSummary.expensePaise - previousSummary.expensePaise) / previousSummary.expensePaise) * 1000) / 10
      : 0;
  const incomeDeltaPct =
    previousSummary && previousSummary.incomePaise > 0
      ? Math.round(((latestSummary.incomePaise - previousSummary.incomePaise) / previousSummary.incomePaise) * 1000) / 10
      : 0;

  // Expense category breakdown (exclude Income)
  const expenseTxs = normalized.filter((t) => t.type === 'debit' && t.category !== 'Income');
  const catStats = new Map();

  for (const tx of expenseTxs) {
    let entry = catStats.get(tx.category);
    if (!entry) {
      entry = {
        category: tx.category,
        latestMonthPaise: 0,
        totalPaise: 0,
        txCount: 0,
        months: new Set(),
      };
      catStats.set(tx.category, entry);
    }
    entry.totalPaise += tx.amountPaise;
    entry.months.add(tx.month);
    if (tx.month === latestMonth) {
      entry.latestMonthPaise += tx.amountPaise;
      entry.txCount += 1;
    }
  }

  const totalLatestExpense =
    Array.from(catStats.values()).reduce((s, c) => s + c.latestMonthPaise, 0) || latestSummary.expensePaise || 1;

  const categoryBreakdown = Array.from(catStats.values())
    .map((c) => {
      const monthCount = Math.max(1, c.months.size);
      const avgMonthlyPaise = Math.round(c.totalPaise / monthCount);
      const baseline = c.latestMonthPaise > 0 ? Math.round(avgMonthlyPaise * 0.95 + c.latestMonthPaise * 0.05) : avgMonthlyPaise;
      const suggestedCapPaise = roundToNearest100RupeesPaise(baseline);
      const sharePct = Math.round((c.latestMonthPaise / totalLatestExpense) * 1000) / 10;
      return {
        category: c.category,
        latestMonthPaise: c.latestMonthPaise,
        avgMonthlyPaise,
        txCount: c.txCount,
        sharePct,
        suggestedCapPaise,
        status: computeBudgetStatus(c.latestMonthPaise, suggestedCapPaise),
      };
    })
    .sort((a, b) => b.latestMonthPaise - a.latestMonthPaise || b.avgMonthlyPaise - a.avgMonthlyPaise);

  // Recurring leaks detection (expense merchants with isRecurring or >= 2 distinct months)
  const merchantStats = new Map();
  for (const tx of expenseTxs) {
    const key = tx.merchant.toLowerCase();
    let entry = merchantStats.get(key);
    if (!entry) {
      entry = {
        merchant: tx.merchant,
        category: tx.category,
        totalPaise: 0,
        occurrences: 0,
        months: new Set(),
        hasRecurringFlag: false,
      };
      merchantStats.set(key, entry);
    }
    entry.totalPaise += tx.amountPaise;
    entry.occurrences += 1;
    entry.months.add(tx.month);
    if (tx.isRecurring) entry.hasRecurringFlag = true;
  }

  const recurringLeaks = Array.from(merchantStats.values())
    .filter((m) => m.hasRecurringFlag || m.months.size >= 2)
    .map((m) => {
      const monthsSeen = Math.max(1, m.months.size);
      const avgAmountPaise = Math.round(m.totalPaise / Math.max(1, m.occurrences));
      const monthlyEstimatePaise = Math.round(m.totalPaise / monthsSeen);
      return {
        merchant: m.merchant,
        category: m.category,
        avgAmountPaise,
        monthlyEstimatePaise,
        monthsSeen,
        occurrences: m.occurrences,
      };
    })
    .sort((a, b) => b.monthlyEstimatePaise - a.monthlyEstimatePaise)
    .slice(0, 8);

  // Top merchants in latest month
  const latestMerchantMap = new Map();
  for (const tx of expenseTxs) {
    if (tx.month !== latestMonth) continue;
    const key = tx.merchant.toLowerCase();
    let entry = latestMerchantMap.get(key);
    if (!entry) {
      entry = {
        merchant: tx.merchant,
        category: tx.category,
        totalPaise: 0,
        txCount: 0,
      };
      latestMerchantMap.set(key, entry);
    }
    entry.totalPaise += tx.amountPaise;
    entry.txCount += 1;
  }

  const topMerchants = Array.from(latestMerchantMap.values())
    .sort((a, b) => b.totalPaise - a.totalPaise)
    .slice(0, 8);

  return {
    hasData: true,
    latestMonth,
    monthlySummaries,
    latestSummary,
    previousSummary,
    expenseDeltaPct,
    incomeDeltaPct,
    categoryBreakdown,
    recurringLeaks,
    topMerchants,
  };
}

export function buildDeterministicHabits(metrics) {
  if (!metrics?.hasData || !metrics.latestSummary) {
    return {
      headline: 'Import transactions to unlock spending habit analysis.',
      insights: [],
    };
  }

  const { latestSummary, previousSummary, expenseDeltaPct, categoryBreakdown, recurringLeaks } = metrics;
  const topCat = categoryBreakdown[0];
  const recurringMonthly = recurringLeaks.reduce((s, r) => s + r.monthlyEstimatePaise, 0);

  const headline =
    latestSummary.savingsRatePct >= 20
      ? `Healthy ${latestSummary.savingsRatePct}% savings rate in ${latestSummary.month}, with ${formatInrShort(latestSummary.netPaise)} net saved.`
      : latestSummary.netPaise >= 0
        ? `Tight ${latestSummary.savingsRatePct}% savings margin in ${latestSummary.month}; ${topCat ? `${topCat.category} leads spending.` : 'watch discretionary categories.'}`
        : `Spending exceeded income by ${formatInrShort(latestSummary.netPaise)} in ${latestSummary.month}; review top categories.`;

  const insights = [];

  if (previousSummary) {
    const dir = expenseDeltaPct > 0 ? 'up' : 'down';
    insights.push({
      title: `Monthly spend ${dir} ${Math.abs(expenseDeltaPct)}%`,
      detail: `Spent ${formatInrShort(latestSummary.expensePaise)} in ${latestSummary.month} vs ${formatInrShort(previousSummary.expensePaise)} in ${previousSummary.month}.`,
      tone: expenseDeltaPct <= 0 ? 'positive' : expenseDeltaPct > 10 ? 'warning' : 'neutral',
    });
  } else {
    insights.push({
      title: `Baseline month: ${formatInrShort(latestSummary.expensePaise)} spent`,
      detail: `Recorded ${latestSummary.transactionCount} transactions in ${latestSummary.month} with a ${latestSummary.healthScore}/100 financial health score.`,
      tone: latestSummary.healthScore >= 65 ? 'positive' : 'neutral',
    });
  }

  if (topCat) {
    insights.push({
      title: `Top category: ${topCat.category} (${topCat.sharePct}%)`,
      detail: `${formatInrShort(topCat.latestMonthPaise)} across ${topCat.txCount} transactions in ${latestSummary.month}.`,
      tone: topCat.sharePct >= 35 ? 'warning' : 'neutral',
    });
  }

  if (recurringLeaks.length > 0) {
    const topLeak = recurringLeaks[0];
    insights.push({
      title: `${recurringLeaks.length} recurring payment${recurringLeaks.length === 1 ? '' : 's'} detected`,
      detail: `Estimated ${formatInrShort(recurringMonthly)}/mo total, led by ${topLeak.merchant} (${formatInrShort(topLeak.monthlyEstimatePaise)}/mo).`,
      tone: recurringMonthly > latestSummary.expensePaise * 0.25 ? 'warning' : 'neutral',
    });
  }

  insights.push({
    title: `Savings rate: ${latestSummary.savingsRatePct}%`,
    detail:
      latestSummary.netPaise >= 0
        ? `Net positive cashflow of ${formatInrShort(latestSummary.netPaise)} on ${formatInrShort(latestSummary.incomePaise)} income.`
        : `Net deficit of ${formatInrShort(latestSummary.netPaise)} in ${latestSummary.month}.`,
    tone: latestSummary.savingsRatePct >= 20 ? 'positive' : 'warning',
  });

  return {
    headline,
    insights: insights.slice(0, 4),
  };
}
