import {
  classifyTransferOrAdjustment,
  daysBetweenIso,
  formatINR,
  formatMonthLabel,
  formatSignedINR,
  getMonthKey,
  getRelativeDateRange,
  inferPaymentMode,
  toIsoDate,
} from './formatters.js';
import { getRecurringPayments } from './recurringService.js';

function getIsoWeekKey(iso) {
  const [y, m, d] = toIsoDate(iso).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt - yearStart) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export async function getSpendingSummary(repo, userId, params = {}) {
  const {
    granularity = 'monthly',
    startDate,
    endDate,
    relativePeriod,
    category,
    merchant,
    paymentMode,
  } = params;

  const allTxs = await repo.getAllUserTransactions(userId);
  if (allTxs.length === 0) {
    return {
      hasData: false,
      message: 'No transaction records available yet.',
    };
  }

  const anchorIso = toIsoDate(allTxs[0].date) || new Date().toISOString().slice(0, 10);
  let resolvedStart = startDate ? toIsoDate(startDate) : null;
  let resolvedEnd = endDate ? toIsoDate(endDate) : null;
  let rangeLabel = null;

  if (relativePeriod && !resolvedStart && !resolvedEnd) {
    const rel = getRelativeDateRange(relativePeriod, anchorIso);
    if (rel) {
      resolvedStart = rel.startDate;
      resolvedEnd = rel.endDate;
      rangeLabel = rel.label;
    }
  }

  const filtered = allTxs.filter((tx) => {
    const d = toIsoDate(tx.date);
    if (resolvedStart && d < resolvedStart) return false;
    if (resolvedEnd && d > resolvedEnd) return false;
    if (category && String(tx.category || '').toLowerCase() !== category.trim().toLowerCase()) {
      return false;
    }
    if (
      merchant &&
      !String(tx.merchant || '').toLowerCase().includes(merchant.trim().toLowerCase()) &&
      !String(tx.description || '').toLowerCase().includes(merchant.trim().toLowerCase())
    ) {
      return false;
    }
    if (paymentMode) {
      const m = inferPaymentMode(tx.description, tx.source);
      if (!m || m.toLowerCase() !== paymentMode.trim().toLowerCase()) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    return {
      hasData: false,
      dateRange: resolvedStart || resolvedEnd ? { startDate: resolvedStart, endDate: resolvedEnd, label: rangeLabel } : null,
      message: 'No matching transactions in the requested period or filter.',
    };
  }

  let totalSpendPaise = 0;
  let totalIncomePaise = 0;
  let excludedTransfersCount = 0;
  let excludedTransfersPaise = 0;
  const spendTxs = [];

  const byCategory = new Map();
  const byMerchant = new Map();
  const byMode = new Map();
  const byBucket = new Map();

  for (const tx of filtered) {
    const adj = classifyTransferOrAdjustment(tx);
    const amt = Math.round(Number(tx.amountPaise) || 0);
    const isCredit = String(tx.type || 'debit').toLowerCase() === 'credit';
    const d = toIsoDate(tx.date);

    const bucketKey =
      granularity === 'daily'
        ? d
        : granularity === 'weekly'
          ? getIsoWeekKey(d)
          : granularity === 'annual'
            ? d.slice(0, 4)
            : d.slice(0, 7);

    let bucket = byBucket.get(bucketKey);
    if (!bucket) {
      bucket = {
        key: bucketKey,
        label: granularity === 'monthly' ? formatMonthLabel(bucketKey) : bucketKey,
        spendPaise: 0,
        incomePaise: 0,
      };
      byBucket.set(bucketKey, bucket);
    }

    if (isCredit) {
      if (adj.excludeFromEarnedIncome) {
        excludedTransfersCount += 1;
        excludedTransfersPaise += amt;
        continue;
      }
      totalIncomePaise += amt;
      bucket.incomePaise += amt;
      continue;
    }

    if (adj.excludeFromConsumption) {
      excludedTransfersCount += 1;
      excludedTransfersPaise += amt;
      continue;
    }

    totalSpendPaise += amt;
    bucket.spendPaise += amt;
    spendTxs.push({
      id: String(tx.id),
      date: d,
      merchant: tx.merchant || 'Merchant',
      category: tx.category || 'Other',
      amountPaise: amt,
      amountFormatted: formatINR(amt),
      paymentMode: inferPaymentMode(tx.description, tx.source) || 'Unspecified',
    });

    const cat = tx.category || 'Other';
    const catEntry = byCategory.get(cat) || { category: cat, amountPaise: 0, txCount: 0 };
    catEntry.amountPaise += amt;
    catEntry.txCount += 1;
    byCategory.set(cat, catEntry);

    const merch = tx.merchant || 'Merchant';
    const merchEntry = byMerchant.get(merch) || { merchant: merch, category: cat, amountPaise: 0, txCount: 0 };
    merchEntry.amountPaise += amt;
    merchEntry.txCount += 1;
    byMerchant.set(merch, merchEntry);

    const mode = inferPaymentMode(tx.description, tx.source) || 'Unspecified';
    const modeEntry = byMode.get(mode) || { paymentMode: mode, amountPaise: 0, txCount: 0 };
    modeEntry.amountPaise += amt;
    modeEntry.txCount += 1;
    byMode.set(mode, modeEntry);
  }

  const dates = filtered.map((t) => toIsoDate(t.date)).filter(Boolean).sort();
  const effStart = resolvedStart || dates[0];
  const effEnd = resolvedEnd || dates[dates.length - 1];
  const spanDays = Math.max(1, daysBetweenIso(effStart, effEnd) + 1);

  const sortedByAmt = [...spendTxs].sort((a, b) => b.amountPaise - a.amountPaise);
  const averageTransactionPaise = spendTxs.length > 0 ? Math.round(totalSpendPaise / spendTxs.length) : 0;
  const averageDailySpendPaise = Math.round(totalSpendPaise / spanDays);

  const categoryBreakdown = Array.from(byCategory.values())
    .sort((a, b) => b.amountPaise - a.amountPaise)
    .map((c) => ({
      ...c,
      amountFormatted: formatINR(c.amountPaise),
      sharePct: totalSpendPaise > 0 ? Math.round((c.amountPaise / totalSpendPaise) * 1000) / 10 : 0,
    }));

  const merchantBreakdown = Array.from(byMerchant.values())
    .sort((a, b) => b.amountPaise - a.amountPaise)
    .slice(0, 10)
    .map((m) => ({
      ...m,
      amountFormatted: formatINR(m.amountPaise),
      sharePct: totalSpendPaise > 0 ? Math.round((m.amountPaise / totalSpendPaise) * 1000) / 10 : 0,
    }));

  const paymentMethodBreakdown = Array.from(byMode.values())
    .sort((a, b) => b.amountPaise - a.amountPaise)
    .map((m) => ({
      ...m,
      amountFormatted: formatINR(m.amountPaise),
      sharePct: totalSpendPaise > 0 ? Math.round((m.amountPaise / totalSpendPaise) * 1000) / 10 : 0,
    }));

  const periodSeries = Array.from(byBucket.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((b) => ({
      ...b,
      spendFormatted: formatINR(b.spendPaise),
      incomeFormatted: formatINR(b.incomePaise),
      netPaise: b.incomePaise - b.spendPaise,
    }));

  let spendingTrendPct = null;
  if (periodSeries.length >= 2) {
    const prev = periodSeries[periodSeries.length - 2].spendPaise;
    const curr = periodSeries[periodSeries.length - 1].spendPaise;
    if (prev > 0) spendingTrendPct = Math.round(((curr - prev) / prev) * 1000) / 10;
  }

  return {
    hasData: true,
    granularity,
    dateRange: { startDate: effStart, endDate: effEnd, spanDays, label: rangeLabel },
    totalSpendPaise,
    totalSpendFormatted: formatINR(totalSpendPaise),
    totalIncomePaise,
    totalIncomeFormatted: formatINR(totalIncomePaise),
    netPaise: totalIncomePaise - totalSpendPaise,
    netFormatted: formatSignedINR(totalIncomePaise - totalSpendPaise),
    expenseTransactionCount: spendTxs.length,
    averageTransactionPaise,
    averageTransactionFormatted: formatINR(averageTransactionPaise),
    averageDailySpendPaise,
    averageDailySpendFormatted: formatINR(averageDailySpendPaise),
    highestTransaction: sortedByAmt[0] || null,
    lowestTransaction: sortedByAmt[sortedByAmt.length - 1] || null,
    topCategory: categoryBreakdown[0] || null,
    topCategoryConcentrationPct: categoryBreakdown[0]?.sharePct ?? 0,
    spendingTrendPct,
    categoryBreakdown,
    merchantBreakdown,
    paymentMethodBreakdown,
    periodSeries,
    excludedTransfersCount,
    excludedTransfersPaise,
  };
}

export async function detectAnomalies(repo, userId, { startDate, endDate, largeThresholdInr } = {}) {
  const allTxs = await repo.getAllUserTransactions(userId);
  if (allTxs.length === 0) {
    return { hasData: false, anomalies: [], message: 'No transactions available to inspect.' };
  }

  const debits = allTxs.filter(
    (t) =>
      String(t.type || 'debit').toLowerCase() === 'debit' &&
      !classifyTransferOrAdjustment(t).excludeFromConsumption,
  );

  const scoped = debits.filter((t) => {
    const d = toIsoDate(t.date);
    if (startDate && d < toIsoDate(startDate)) return false;
    if (endDate && d > toIsoDate(endDate)) return false;
    return true;
  });

  const amounts = debits.map((t) => Math.round(Number(t.amountPaise) || 0)).sort((a, b) => a - b);
  const medianPaise = amounts.length ? amounts[Math.floor(amounts.length / 2)] : 0;
  const meanPaise = amounts.length ? amounts.reduce((s, v) => s + v, 0) / amounts.length : 0;
  const variance =
    amounts.length > 1
      ? amounts.reduce((s, v) => s + (v - meanPaise) ** 2, 0) / amounts.length
      : 0;
  const stdDev = Math.sqrt(variance);
  const minThresholdPaise = largeThresholdInr
    ? Math.round(largeThresholdInr * 100)
    : Math.max(500000, Math.round(medianPaise * 3), Math.round(meanPaise + 2.2 * stdDev));

  const anomalies = [];

  // 1. Unusually large single transactions
  for (const tx of scoped) {
    const amt = Math.round(Number(tx.amountPaise) || 0);
    if (amt >= minThresholdPaise) {
      anomalies.push({
        type: 'unusually_large_payment',
        label: 'Unusual (Needs review — not confirmed fraud)',
        transactionId: String(tx.id),
        date: toIsoDate(tx.date),
        merchant: tx.merchant || 'Merchant',
        category: tx.category || 'Other',
        amountPaise: amt,
        amountFormatted: formatINR(amt),
        reason: `Payment of ${formatINR(amt)} exceeds your historical baseline threshold (${formatINR(minThresholdPaise)}).`,
      });
    }
  }

  // 2. Duplicate-looking transactions (same merchant + exact amount within 2 days)
  for (let i = 0; i < scoped.length; i += 1) {
    for (let j = i + 1; j < scoped.length; j += 1) {
      const a = scoped[i];
      const b = scoped[j];
      if (
        String(a.merchant || '').toLowerCase() === String(b.merchant || '').toLowerCase() &&
        Math.round(Number(a.amountPaise)) === Math.round(Number(b.amountPaise)) &&
        Math.abs(daysBetweenIso(a.date, b.date)) <= 2
      ) {
        anomalies.push({
          type: 'duplicate_looking_transaction',
          label: 'Unusual (Possible duplicate — needs review)',
          transactionId: String(a.id),
          date: toIsoDate(a.date),
          merchant: a.merchant || 'Merchant',
          category: a.category || 'Other',
          amountPaise: Math.round(Number(a.amountPaise)),
          amountFormatted: formatINR(a.amountPaise),
          reason: `Matching ${formatINR(a.amountPaise)} charge to ${a.merchant} on ${toIsoDate(a.date)} and ${toIsoDate(b.date)}.`,
        });
        break;
      }
    }
  }

  // 3. Sudden category spending spike in latest month vs prior months
  const months = Array.from(new Set(debits.map((t) => getMonthKey(t.date)).filter(Boolean))).sort();
  if (months.length >= 2) {
    const latestM = months[months.length - 1];
    const priorMonths = months.slice(0, -1);
    const catTotalsLatest = new Map();
    const catTotalsPrior = new Map();

    for (const tx of debits) {
      const mk = getMonthKey(tx.date);
      const cat = tx.category || 'Other';
      const amt = Math.round(Number(tx.amountPaise) || 0);
      if (mk === latestM) catTotalsLatest.set(cat, (catTotalsLatest.get(cat) ?? 0) + amt);
      else catTotalsPrior.set(cat, (catTotalsPrior.get(cat) ?? 0) + amt);
    }

    for (const [cat, latestAmt] of catTotalsLatest.entries()) {
      const avgPrior = Math.round((catTotalsPrior.get(cat) ?? 0) / priorMonths.length);
      if (avgPrior > 0 && latestAmt > avgPrior * 1.45 && latestAmt - avgPrior >= 200000) {
        anomalies.push({
          type: 'category_spending_spike',
          label: 'Unusual category increase',
          date: latestM,
          merchant: cat,
          category: cat,
          amountPaise: latestAmt,
          amountFormatted: formatINR(latestAmt),
          reason: `${cat} spend in ${formatMonthLabel(latestM)} (${formatINR(latestAmt)}) is ${Math.round(((latestAmt - avgPrior) / avgPrior) * 100)}% above prior monthly average (${formatINR(avgPrior)}).`,
        });
      }
    }
  }

  return {
    hasData: true,
    baselineMedianFormatted: formatINR(medianPaise),
    thresholdFormatted: formatINR(minThresholdPaise),
    anomalyCount: anomalies.length,
    anomalies: anomalies.slice(0, 12),
    disclaimer: 'Items listed here are statistical anomalies flagged for review, not confirmed fraud.',
  };
}

export async function generateFinancialForecast(repo, userId, { monthsAhead = 1, extraExpenseInr = 0 } = {}) {
  const [summary, recurring] = await Promise.all([
    getSpendingSummary(repo, userId, { granularity: 'monthly' }),
    getRecurringPayments(repo, userId),
  ]);

  if (!summary.hasData || !summary.periodSeries?.length) {
    return {
      hasData: false,
      message: 'Insufficient transaction history to generate a forecast.',
    };
  }

  const series = summary.periodSeries;
  const recent = series.slice(-3);

  // Weighted moving average giving slightly higher weight to most recent completed months
  let weightSum = 0;
  let weightedIncome = 0;
  let weightedSpend = 0;
  for (let i = 0; i < recent.length; i += 1) {
    const w = i + 1;
    weightSum += w;
    weightedIncome += recent[i].incomePaise * w;
    weightedSpend += recent[i].spendPaise * w;
  }

  const baselineIncomePaise = Math.round(weightedIncome / weightSum);
  const baselineSpendPaise = Math.round(weightedSpend / weightSum);
  const recurringMonthlyPaise = recurring.totalMonthlyRecurringPaise;
  const discretionaryProjectedPaise = Math.max(0, baselineSpendPaise - recurringMonthlyPaise);
  const extraPaise = Math.max(0, Math.round((Number(extraExpenseInr) || 0) * 100));

  const horizon = Math.min(12, Math.max(1, Math.round(Number(monthsAhead) || 1)));
  const monthlyProjectedSpendPaise = recurringMonthlyPaise + discretionaryProjectedPaise + extraPaise;
  const monthlyProjectedSavingsPaise = baselineIncomePaise - monthlyProjectedSpendPaise;

  const confidence =
    series.length >= 4 ? 'medium' : series.length >= 2 ? 'low' : 'very_low';

  return {
    hasData: true,
    isForecast: true,
    horizonMonths: horizon,
    confidence,
    dataCoverageMonths: series.length,
    historicalFacts: {
      monthsObserved: series.map((m) => ({
        month: m.label,
        incomePaise: m.incomePaise,
        spendPaise: m.spendPaise,
      })),
      avgRecentIncomePaise: baselineIncomePaise,
      avgRecentSpendPaise: baselineSpendPaise,
      recurringCommitmentsPaise: recurringMonthlyPaise,
    },
    forecast: {
      monthlyProjectedIncomePaise: baselineIncomePaise,
      monthlyProjectedIncomeFormatted: formatINR(baselineIncomePaise),
      monthlyProjectedSpendPaise,
      monthlyProjectedSpendFormatted: formatINR(monthlyProjectedSpendPaise),
      monthlyRecurringObligationsPaise: recurringMonthlyPaise,
      monthlyRecurringObligationsFormatted: formatINR(recurringMonthlyPaise),
      monthlyDiscretionaryEstimatePaise: discretionaryProjectedPaise,
      monthlyProjectedSavingsPaise,
      monthlyProjectedSavingsFormatted: formatSignedINR(monthlyProjectedSavingsPaise),
      horizonTotalSpendPaise: monthlyProjectedSpendPaise * horizon,
      horizonTotalSavingsPaise: monthlyProjectedSavingsPaise * horizon,
      scenarioExtraMonthlyExpensePaise: extraPaise,
    },
    assumptions: [
      `Based on weighted average of the last ${recent.length} month(s) of transaction history (${series.length} total months observed).`,
      `Assumes recurring commitments of ${formatINR(recurringMonthlyPaise)}/mo continue as scheduled.`,
      'Forecasts are statistical estimates and not guaranteed future results.',
    ],
  };
}
