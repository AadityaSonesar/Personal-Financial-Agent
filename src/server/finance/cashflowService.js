import {
  addDaysIso,
  classifyTransferOrAdjustment,
  formatINR,
  formatMonthLabel,
  formatSignedINR,
  getMonthBounds,
  getMonthKey,
  toIsoDate,
} from './formatters.js';
import { getRecurringPayments } from './recurringService.js';
import { normalizeMerchantKey } from './rules.js';

export async function getAccountBalances(repo, userId) {
  const [profile, allTxs] = await Promise.all([
    repo.getFinancialProfile(userId),
    repo.getAllUserTransactions(userId),
  ]);

  const availableBankBalancePaise =
    profile?.availableCashPaise != null ? Math.round(Number(profile.availableCashPaise)) : null;
  const ledgerBalancePaise =
    profile?.ledgerBalancePaise != null ? Math.round(Number(profile.ledgerBalancePaise)) : null;
  const protectedReservePaise =
    profile?.protectedReservePaise != null ? Math.round(Number(profile.protectedReservePaise)) : null;
  const monthlyIncomeEstimatePaise =
    profile?.monthlyIncomeEstimatePaise != null
      ? Math.round(Number(profile.monthlyIncomeEstimatePaise))
      : null;

  let transactionDerivedBalancePaise = null;
  if (allTxs.length > 0) {
    let runningNetPaise = 0;
    for (const tx of allTxs) {
      const amt = Math.round(Number(tx.amountPaise) || 0);
      if (String(tx.type || 'debit').toLowerCase() === 'credit') runningNetPaise += amt;
      else runningNetPaise -= amt;
    }
    transactionDerivedBalancePaise = runningNetPaise;
  }

  const effectiveAvailableCashPaise =
    availableBankBalancePaise !== null
      ? availableBankBalancePaise
      : transactionDerivedBalancePaise !== null
        ? Math.max(0, transactionDerivedBalancePaise)
        : null;

  const balanceSource =
    availableBankBalancePaise !== null
      ? 'configured_or_pdf'
      : transactionDerivedBalancePaise !== null
        ? 'derived_from_transactions'
        : null;

  const missingFields = [];
  if (effectiveAvailableCashPaise === null) missingFields.push('available_bank_balance');

  return {
    balancesConfigured: availableBankBalancePaise !== null,
    currency: 'INR',
    availableBankBalancePaise,
    availableBankBalanceFormatted:
      availableBankBalancePaise !== null ? formatINR(availableBankBalancePaise) : null,
    transactionDerivedBalancePaise,
    transactionDerivedBalanceFormatted:
      transactionDerivedBalancePaise !== null ? formatSignedINR(transactionDerivedBalancePaise) : null,
    effectiveAvailableCashPaise,
    effectiveAvailableCashFormatted:
      effectiveAvailableCashPaise !== null ? formatINR(effectiveAvailableCashPaise) : null,
    balanceSource,
    ledgerBalancePaise,
    ledgerBalanceFormatted: ledgerBalancePaise !== null ? formatINR(ledgerBalancePaise) : null,
    protectedReservePaise,
    protectedReserveFormatted:
      protectedReservePaise !== null ? formatINR(protectedReservePaise) : null,
    monthlyIncomeEstimatePaise,
    monthlyIncomeEstimateFormatted:
      monthlyIncomeEstimatePaise !== null ? formatINR(monthlyIncomeEstimatePaise) : null,
    updatedAt: profile?.updatedAt ? new Date(profile.updatedAt).toISOString() : null,
    missingFields,
    note:
      balanceSource === 'configured_or_pdf'
        ? 'Balances reflect your imported statement or saved account figures.'
        : balanceSource === 'derived_from_transactions'
          ? 'Estimated cash balance derived from cumulative transaction credits minus debits.'
          : 'No bank balance or transactions recorded yet.',
  };
}

export async function getUpcomingObligations(repo, userId, { horizonDays = 30 } = {}) {
  const [recurringData, allTxs] = await Promise.all([
    getRecurringPayments(repo, userId),
    repo.getAllUserTransactions(userId),
  ]);

  const anchorIso = allTxs[0] ? toIsoDate(allTxs[0].date) : new Date().toISOString().slice(0, 10);
  const endHorizonIso = addDaysIso(anchorIso, Math.max(1, Number(horizonDays) || 30));
  const currentMonth = getMonthKey(anchorIso);
  const paidThisMonth = new Set(
    allTxs
      .filter((t) => getMonthKey(t.date) === currentMonth && String(t.type || 'debit') === 'debit')
      .map((t) => normalizeMerchantKey(t.merchant || t.description || '')),
  );

  const items = [];
  const seenKeys = new Set();

  for (const ob of recurringData.configuredObligations) {
    const key = normalizeMerchantKey(ob.name);
    seenKeys.add(key);
    items.push({
      id: ob.id,
      name: ob.name,
      category: ob.category,
      amountPaise: ob.amountPaise,
      amountFormatted: ob.amountFormatted,
      dueDate: ob.nextDueDate || (ob.dueDay ? `${currentMonth}-${String(ob.dueDay).padStart(2, '0')}` : null),
      alreadyPaidThisMonth: paidThisMonth.has(key),
      isEmi: ob.isEmi,
      source: 'user_configured',
    });
  }

  for (const rec of recurringData.recurringPayments) {
    if (rec.confidence === 'low') continue;
    const key = normalizeMerchantKey(rec.merchant);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    // Estimate next due ~30 days after lastPaidDate for monthly cadence
    const estimatedNext =
      rec.lastPaidDate && rec.cadence === 'monthly' ? addDaysIso(rec.lastPaidDate, 30) : null;
    const withinHorizon = !estimatedNext || estimatedNext <= endHorizonIso;
    if (!withinHorizon) continue;

    items.push({
      id: rec.id,
      name: rec.merchant,
      category: rec.category,
      amountPaise: rec.monthlyEstimatePaise,
      amountFormatted: rec.monthlyEstimateFormatted,
      dueDate: estimatedNext,
      alreadyPaidThisMonth: paidThisMonth.has(key),
      isEmi: rec.kind === 'emi_loan',
      source: `detected (${rec.confidence} confidence)`,
    });
  }

  const unpaidItems = items.filter((i) => !i.alreadyPaidThisMonth);
  const totalUpcomingPaise = unpaidItems.reduce((s, i) => s + i.amountPaise, 0);
  const totalMonthlyCommittedPaise = items.reduce((s, i) => s + i.amountPaise, 0);

  return {
    horizonDays,
    anchorDate: anchorIso,
    obligations: items,
    unpaidObligations: unpaidItems,
    totalUpcomingPaise,
    totalUpcomingFormatted: formatINR(totalUpcomingPaise),
    totalMonthlyCommittedPaise,
    totalMonthlyCommittedFormatted: formatINR(totalMonthlyCommittedPaise),
  };
}

export async function getCashFlowSummary(repo, userId, { month, startDate, endDate } = {}) {
  const [allTxs, balances, upcoming] = await Promise.all([
    repo.getAllUserTransactions(userId),
    getAccountBalances(repo, userId),
    getUpcomingObligations(repo, userId, { horizonDays: 30 }),
  ]);

  if (allTxs.length === 0) {
    return {
      hasData: false,
      balances,
      message: 'No transaction records found yet.',
    };
  }

  let scoped = allTxs;
  let periodLabel = 'All available history';

  if (startDate || endDate) {
    const s = startDate ? toIsoDate(startDate) : '0000-01-01';
    const e = endDate ? toIsoDate(endDate) : '9999-12-31';
    scoped = allTxs.filter((t) => {
      const d = toIsoDate(t.date);
      return d >= s && d <= e;
    });
    periodLabel = `${s} to ${e}`;
  } else {
    const months = Array.from(new Set(allTxs.map((t) => getMonthKey(t.date)).filter(Boolean))).sort();
    const targetMonth = month || months[months.length - 1];
    if (targetMonth) {
      scoped = allTxs.filter((t) => getMonthKey(t.date) === targetMonth);
      periodLabel = formatMonthLabel(targetMonth);
    }
  }

  let earnedIncomePaise = 0;
  let refundsAndReversalsPaise = 0;
  let internalTransferCreditsPaise = 0;
  let actualExpensesPaise = 0;
  let internalTransferDebitsPaise = 0;
  let creditCardRepaymentsPaise = 0;

  const salaryCandidates = [];
  const otherRecurringCredits = [];

  for (const tx of scoped) {
    const amt = Math.round(Number(tx.amountPaise) || 0);
    const isCredit = String(tx.type || 'debit').toLowerCase() === 'credit';
    const adj = classifyTransferOrAdjustment(tx);

    if (isCredit) {
      if (adj.isInternalTransfer) {
        internalTransferCreditsPaise += amt;
      } else if (adj.isRefundOrReversal) {
        refundsAndReversalsPaise += amt;
      } else {
        earnedIncomePaise += amt;
        const text = `${tx.description ?? ''} ${tx.merchant ?? ''}`.toLowerCase();
        if (/\b(salary|payroll|employer|stipend)\b/.test(text)) {
          salaryCandidates.push({ date: toIsoDate(tx.date), merchant: tx.merchant, amountPaise: amt });
        } else if (tx.isRecurring) {
          otherRecurringCredits.push({ date: toIsoDate(tx.date), merchant: tx.merchant, amountPaise: amt });
        }
      }
    } else if (adj.isInternalTransfer) {
      internalTransferDebitsPaise += amt;
    } else if (adj.isCreditCardRepayment) {
      creditCardRepaymentsPaise += amt;
    } else {
      actualExpensesPaise += amt;
    }
  }

  // Build monthly trend over all history
  const monthlyMap = new Map();
  for (const tx of allTxs) {
    const mk = getMonthKey(tx.date);
    if (!mk) continue;
    let bucket = monthlyMap.get(mk);
    if (!bucket) {
      bucket = { month: mk, monthLabel: formatMonthLabel(mk), incomePaise: 0, expensePaise: 0 };
      monthlyMap.set(mk, bucket);
    }
    const amt = Math.round(Number(tx.amountPaise) || 0);
    const adj = classifyTransferOrAdjustment(tx);
    if (String(tx.type || 'debit').toLowerCase() === 'credit') {
      if (!adj.excludeFromEarnedIncome) bucket.incomePaise += amt;
    } else if (!adj.excludeFromConsumption) {
      bucket.expensePaise += amt;
    }
  }

  const monthlyTrend = Array.from(monthlyMap.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => ({
      ...m,
      netPaise: m.incomePaise - m.expensePaise,
      incomeFormatted: formatINR(m.incomePaise),
      expenseFormatted: formatINR(m.expensePaise),
      netFormatted: formatSignedINR(m.incomePaise - m.expensePaise),
    }));

  const recentThree = monthlyTrend.slice(-3);
  const avgMonthlyIncomePaise = recentThree.length
    ? Math.round(recentThree.reduce((s, m) => s + m.incomePaise, 0) / recentThree.length)
    : 0;
  const avgMonthlyExpensePaise = recentThree.length
    ? Math.round(recentThree.reduce((s, m) => s + m.expensePaise, 0) / recentThree.length)
    : 0;

  const netCashFlowPaise = earnedIncomePaise - actualExpensesPaise;
  const savingsRatePct =
    earnedIncomePaise > 0 ? Math.round((netCashFlowPaise / earnedIncomePaise) * 1000) / 10 : 0;

  const estimatedMonthEndBalancePaise =
    balances.availableBankBalancePaise !== null
      ? balances.availableBankBalancePaise - upcoming.totalUpcomingPaise
      : null;

  return {
    hasData: true,
    periodLabel,
    totalIncomePaise: earnedIncomePaise,
    totalIncomeFormatted: formatINR(earnedIncomePaise),
    totalExpensesPaise: actualExpensesPaise,
    totalExpensesFormatted: formatINR(actualExpensesPaise),
    netCashFlowPaise,
    netCashFlowFormatted: formatSignedINR(netCashFlowPaise),
    isNegativeCashFlow: netCashFlowPaise < 0,
    savingsRatePct,
    adjustmentsExcluded: {
      refundsAndReversalsPaise,
      internalTransferCreditsPaise,
      internalTransferDebitsPaise,
      creditCardRepaymentsPaise,
    },
    recurringSalaryDetected: salaryCandidates,
    otherRecurringCredits,
    avgMonthlyIncomePaise,
    avgMonthlyIncomeFormatted: formatINR(avgMonthlyIncomePaise),
    avgMonthlyExpensePaise,
    avgMonthlyExpenseFormatted: formatINR(avgMonthlyExpensePaise),
    upcomingObligationsPaise: upcoming.totalUpcomingPaise,
    upcomingObligationsFormatted: upcoming.totalUpcomingFormatted,
    estimatedMonthEndBalancePaise,
    estimatedMonthEndBalanceFormatted:
      estimatedMonthEndBalancePaise !== null ? formatSignedINR(estimatedMonthEndBalancePaise) : null,
    monthlyTrend: monthlyTrend.slice(-6),
    balances,
    caveat:
      balances.availableBankBalancePaise === null
        ? 'Transaction cashflow excludes unconfigured bank account balances; month-end balance cannot be determined from transaction history alone.'
        : null,
  };
}

export async function getFinancialProfile(repo, userId) {
  const [balances, goals, obligations, budgets, txs] = await Promise.all([
    getAccountBalances(repo, userId),
    repo.getSavingsGoals(userId),
    repo.getObligations(userId),
    repo.getUserBudgets(userId),
    repo.getAllUserTransactions(userId),
  ]);

  const dates = txs.map((t) => toIsoDate(t.date)).filter(Boolean).sort();
  return {
    currency: 'INR',
    balances,
    savingsGoalsCount: goals.length,
    obligationsCount: obligations.length,
    budgetsCount: budgets.length,
    transactionHistory: {
      totalTransactions: txs.length,
      earliestDate: dates[0] ?? null,
      latestDate: dates[dates.length - 1] ?? null,
    },
  };
}
