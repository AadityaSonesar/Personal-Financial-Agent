import {
  classifyTransferOrAdjustment,
  formatINR,
  formatMonthLabel,
  getMonthBounds,
  getMonthKey,
  toIsoDate,
} from './formatters.js';
import { computeFinancialMetrics } from './metrics.js';

export async function getBudgetStatus(repo, userId, { month, category } = {}) {
  const [allTxs, allBudgets] = await Promise.all([
    repo.getAllUserTransactions(userId),
    repo.getUserBudgets(userId),
  ]);

  const txMonths = Array.from(new Set(allTxs.map((t) => getMonthKey(t.date)).filter(Boolean))).sort();
  const budgetMonths = Array.from(new Set(allBudgets.map((b) => b.month).filter(Boolean))).sort();
  const latestDataMonth = txMonths[txMonths.length - 1] || budgetMonths[budgetMonths.length - 1] || null;
  const targetMonth = month || latestDataMonth;

  if (!targetMonth) {
    return {
      hasData: false,
      month: null,
      monthLabel: null,
      budgetsConfigured: false,
      budgets: [],
      message: 'No transactions or budgets found yet.',
    };
  }

  const bounds = getMonthBounds(targetMonth);
  const monthTxs = allTxs.filter((t) => getMonthKey(t.date) === targetMonth);
  const debitTxs = monthTxs.filter((t) => {
    if (String(t.type || 'debit').toLowerCase() !== 'debit') return false;
    return !classifyTransferOrAdjustment(t).excludeFromConsumption;
  });

  // Determine elapsed days within targetMonth based on latest tx date or calendar bounds
  const latestTxInMonth = monthTxs[0] ? toIsoDate(monthTxs[0].date) : null;
  const todayIso = new Date().toISOString().slice(0, 10);
  let daysElapsed = bounds.daysInMonth;
  if (targetMonth === getMonthKey(todayIso)) {
    daysElapsed = Math.max(1, Number(todayIso.slice(8, 10)));
  } else if (latestTxInMonth) {
    daysElapsed = Math.max(1, Number(latestTxInMonth.slice(8, 10)));
  }

  const spentByCategory = new Map();
  const txCountByCategory = new Map();
  for (const tx of debitTxs) {
    const cat = tx.category || 'Other';
    if (cat === 'Income') continue;
    spentByCategory.set(cat, (spentByCategory.get(cat) ?? 0) + Math.round(Number(tx.amountPaise) || 0));
    txCountByCategory.set(cat, (txCountByCategory.get(cat) ?? 0) + 1);
  }

  // Historical monthly averages across up to 3 prior months per category
  const priorMonths = txMonths.filter((m) => m < targetMonth).slice(-3);
  const histByCategory = new Map();
  for (const m of priorMonths) {
    const perCat = new Map();
    for (const tx of allTxs) {
      if (getMonthKey(tx.date) !== m) continue;
      if (String(tx.type || 'debit').toLowerCase() !== 'debit') continue;
      if (classifyTransferOrAdjustment(tx).excludeFromConsumption) continue;
      const cat = tx.category || 'Other';
      perCat.set(cat, (perCat.get(cat) ?? 0) + Math.round(Number(tx.amountPaise) || 0));
    }
    for (const [cat, amt] of perCat.entries()) {
      const list = histByCategory.get(cat) || [];
      list.push(amt);
      histByCategory.set(cat, list);
    }
  }

  const monthBudgets = allBudgets.filter((b) => b.month === targetMonth);
  const derivedFromTransactions = monthBudgets.length === 0 && allTxs.length > 0;
  const sourceBudgetRows = derivedFromTransactions
    ? (computeFinancialMetrics(allTxs).categoryBreakdown || []).map((c) => ({
        id: `derived-${targetMonth}-${c.category}`,
        month: targetMonth,
        category: c.category,
        suggestedPaise: c.suggestedCapPaise,
        overridePaise: null,
        rationale: `Auto-calculated from your transaction & PDF spending history (${formatINR(c.avgMonthlyPaise)}/mo avg).`,
        _derivedFromTransactions: true,
      }))
    : monthBudgets;

  const normalizedRequestedCat = category ? category.trim().toLowerCase() : null;
  const filteredBudgets = normalizedRequestedCat
    ? sourceBudgetRows.filter((b) => {
        const bCat = String(b.category || '').toLowerCase();
        return bCat === normalizedRequestedCat || (derivedFromTransactions && bCat.includes(normalizedRequestedCat));
      })
    : sourceBudgetRows;

  // Handle requested category with NO budget configured
  if (normalizedRequestedCat && filteredBudgets.length === 0) {
    let matchingCatName = category.trim();
    let actualSpendingPaise = 0;
    let txCount = 0;
    for (const [catName, amt] of spentByCategory.entries()) {
      if (catName.toLowerCase() === normalizedRequestedCat || catName.toLowerCase().includes(normalizedRequestedCat)) {
        matchingCatName = catName;
        actualSpendingPaise += amt;
        txCount += txCountByCategory.get(catName) ?? 0;
      }
    }

    return {
      hasData: true,
      month: targetMonth,
      monthLabel: formatMonthLabel(targetMonth),
      budgetsConfigured: false,
      requestedCategory: category.trim(),
      unconfiguredCategoryResult: {
        category: matchingCatName,
        configured: false,
        source: null,
        budgetAmountPaise: null,
        actualSpendingPaise,
        actualSpendingFormatted: formatINR(actualSpendingPaise),
        remainingBudgetPaise: null,
        utilizationPct: null,
        txCount,
        message: `No budget is configured for "${matchingCatName}" in ${formatMonthLabel(targetMonth)}. Actual spending is ${formatINR(actualSpendingPaise)} across ${txCount} transaction(s).`,
      },
      budgets: [],
      totals: null,
    };
  }

  const items = filteredBudgets
    .map((b) => {
      const isUserConfigured = b.overridePaise != null;
      const isDerived = Boolean(b._derivedFromTransactions);
      const budgetAmountPaise = Math.round(Number(isUserConfigured ? b.overridePaise : b.suggestedPaise) || 0);
      const actualSpendingPaise = spentByCategory.get(b.category) ?? 0;
      const remainingBudgetPaise = budgetAmountPaise - actualSpendingPaise;
      const utilizationPct =
        budgetAmountPaise > 0 ? Math.round((actualSpendingPaise / budgetAmountPaise) * 1000) / 10 : 0;

      const status =
        actualSpendingPaise > budgetAmountPaise
          ? 'Exceeded'
          : utilizationPct > 85
            ? 'Approaching limit'
            : 'On track';

      const projectedPeriodSpendPaise =
        daysElapsed > 0 ? Math.round((actualSpendingPaise / daysElapsed) * bounds.daysInMonth) : actualSpendingPaise;

      const histList = histByCategory.get(b.category) || [];
      const historicalAvgPaise =
        histList.length > 0 ? Math.round(histList.reduce((s, v) => s + v, 0) / histList.length) : null;

      return {
        id: b.id,
        category: b.category,
        month: b.month,
        configured: true,
        source: isUserConfigured
          ? 'user_configured'
          : isDerived
            ? 'derived_from_transactions'
            : 'ai_recommended',
        sourceLabel: isUserConfigured
          ? 'User configured'
          : isDerived
            ? 'Derived from transactions'
            : 'AI recommended',
        budgetAmountPaise,
        budgetAmountFormatted: formatINR(budgetAmountPaise),
        suggestedPaise: Math.round(Number(b.suggestedPaise) || 0),
        overridePaise: b.overridePaise != null ? Math.round(Number(b.overridePaise)) : null,
        actualSpendingPaise,
        actualSpendingFormatted: formatINR(actualSpendingPaise),
        remainingBudgetPaise,
        remainingBudgetFormatted: formatINR(Math.abs(remainingBudgetPaise)),
        isExceeded: remainingBudgetPaise < 0,
        utilizationPct,
        status,
        projectedPeriodSpendPaise,
        projectedPeriodSpendFormatted: formatINR(projectedPeriodSpendPaise),
        projectionBasis: `Pace estimate (${daysElapsed}/${bounds.daysInMonth} days)`,
        historicalAvgPaise,
        recommendedAdjustmentPaise:
          historicalAvgPaise !== null && Math.abs(historicalAvgPaise - budgetAmountPaise) > budgetAmountPaise * 0.15
            ? Math.max(50000, Math.round(historicalAvgPaise / 10000) * 10000)
            : null,
        txCount: txCountByCategory.get(b.category) ?? 0,
        rationale: b.rationale || '',
      };
    })
    .sort((a, b) => b.utilizationPct - a.utilizationPct || b.actualSpendingPaise - a.actualSpendingPaise);

  const totalBudgetPaise = items.reduce((s, b) => s + b.budgetAmountPaise, 0);
  const totalSpentPaise = items.reduce((s, b) => s + b.actualSpendingPaise, 0);
  const totalRemainingPaise = totalBudgetPaise - totalSpentPaise;

  return {
    hasData: true,
    month: targetMonth,
    monthLabel: formatMonthLabel(targetMonth),
    dateRange: { startDate: bounds.startDate, endDate: bounds.endDate },
    budgetsConfigured: items.length > 0,
    budgetsDerivedFromTransactions: derivedFromTransactions && items.length > 0,
    userConfiguredCount: items.filter((b) => b.source === 'user_configured').length,
    aiRecommendedCount: items.filter((b) => b.source === 'ai_recommended').length,
    derivedFromTransactionsCount: items.filter((b) => b.source === 'derived_from_transactions').length,
    budgets: items,
    exceededBudgets: items.filter((b) => b.status === 'Exceeded'),
    approachingBudgets: items.filter((b) => b.status === 'Approaching limit'),
    totals:
      items.length > 0
        ? {
            totalBudgetPaise,
            totalBudgetFormatted: formatINR(totalBudgetPaise),
            totalSpentPaise,
            totalSpentFormatted: formatINR(totalSpentPaise),
            totalRemainingPaise,
            totalRemainingFormatted: formatINR(Math.abs(totalRemainingPaise)),
            overallUtilizationPct:
              totalBudgetPaise > 0 ? Math.round((totalSpentPaise / totalBudgetPaise) * 1000) / 10 : 0,
          }
        : null,
    message:
      items.length === 0
        ? `No budgets are configured for ${formatMonthLabel(targetMonth)}.`
        : null,
  };
}
