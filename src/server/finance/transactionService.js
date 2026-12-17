import { maskPii } from '../../lib/piiMasking.js';
import {
  classifyTransferOrAdjustment,
  formatINR,
  formatMonthLabel,
  getMonthBounds,
  getMonthKey,
  getPreviousMonthKey,
  getRelativeDateRange,
  inferPaymentMode,
  toIsoDate,
} from './formatters.js';

function formatTxRecord(row) {
  const iso = toIsoDate(row.date);
  const paymentMode = inferPaymentMode(row.description, row.source);
  const adjustment = classifyTransferOrAdjustment(row);
  return {
    id: String(row.id),
    date: iso,
    description: maskPii(row.description || row.merchant || 'Transaction').maskedText,
    merchant: row.merchant || 'Merchant',
    category: row.category || 'Other',
    type: String(row.type || 'debit').toLowerCase() === 'credit' ? 'credit' : 'debit',
    amountPaise: Math.round(Number(row.amountPaise) || 0),
    amountFormatted: formatINR(row.amountPaise),
    paymentMode,
    isRecurring: Boolean(row.isRecurring),
    status: row.status || 'completed',
    reference: row.hash || null,
    isInternalTransfer: adjustment.isInternalTransfer,
    isCreditCardRepayment: adjustment.isCreditCardRepayment,
    isRefundOrReversal: adjustment.isRefundOrReversal,
  };
}

export async function searchTransactions(repo, userId, params = {}) {
  const {
    transactionId,
    merchant,
    category,
    minAmountInr,
    maxAmountInr,
    startDate,
    endDate,
    relativePeriod,
    type = 'all',
    paymentMode,
    reference,
    keyword,
    sort = 'newest',
    page = 1,
    limit = 20,
  } = params;

  const allUserRows = await repo.getAllUserTransactions(userId);
  if (allUserRows.length === 0) {
    return {
      empty: true,
      transactions: [],
      pagination: { page: 1, limit: Math.min(50, Math.max(1, limit)), totalCount: 0, totalPages: 1 },
      totalDebitPaise: 0,
      totalCreditPaise: 0,
      totalDebitFormatted: formatINR(0),
      totalCreditFormatted: formatINR(0),
      dateRange: null,
      paymentModeCoverageNote: null,
    };
  }

  let resolvedStart = startDate ? toIsoDate(startDate) : undefined;
  let resolvedEnd = endDate ? toIsoDate(endDate) : undefined;
  const anchorIso = toIsoDate(allUserRows[0]?.date) || new Date().toISOString().slice(0, 10);

  if (relativePeriod && !resolvedStart && !resolvedEnd) {
    const rel = getRelativeDateRange(relativePeriod, anchorIso);
    if (rel) {
      resolvedStart = rel.startDate;
      resolvedEnd = rel.endDate;
    }
  }

  const rawRows = await repo.queryTransactions(userId, {
    transactionId,
    merchant,
    category,
    minAmountPaise: Number.isFinite(minAmountInr) ? Math.round(minAmountInr * 100) : undefined,
    maxAmountPaise: Number.isFinite(maxAmountInr) ? Math.round(maxAmountInr * 100) : undefined,
    startDate: resolvedStart,
    endDate: resolvedEnd,
    type,
    reference,
    keyword,
    sort,
  });

  let formatted = rawRows.map(formatTxRecord);

  if (paymentMode) {
    const wanted = String(paymentMode).trim().toLowerCase();
    formatted = formatted.filter((tx) => tx.paymentMode && tx.paymentMode.toLowerCase() === wanted);
  }

  const safeLimit = Math.min(50, Math.max(1, Math.round(Number(limit) || 20)));
  const totalCount = formatted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Math.round(Number(page) || 1)));
  const offset = (safePage - 1) * safeLimit;

  let totalDebitPaise = 0;
  let totalCreditPaise = 0;
  let missingModeCount = 0;
  for (const tx of formatted) {
    if (tx.type === 'credit') totalCreditPaise += tx.amountPaise;
    else totalDebitPaise += tx.amountPaise;
    if (!tx.paymentMode) missingModeCount += 1;
  }

  const sliced = formatted.slice(offset, offset + safeLimit);
  const dates = formatted.map((t) => t.date).filter(Boolean).sort();

  return {
    empty: totalCount === 0,
    transactions: sliced,
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalCount,
      totalPages,
      hasPrev: safePage > 1,
      hasNext: safePage < totalPages,
    },
    totalDebitPaise,
    totalCreditPaise,
    totalDebitFormatted: formatINR(totalDebitPaise),
    totalCreditFormatted: formatINR(totalCreditPaise),
    dateRange:
      resolvedStart || resolvedEnd
        ? { startDate: resolvedStart || dates[0] || null, endDate: resolvedEnd || dates[dates.length - 1] || null }
        : dates.length > 0
          ? { startDate: dates[0], endDate: dates[dates.length - 1] }
          : null,
    paymentModeCoverageNote:
      missingModeCount > 0
        ? `${missingModeCount} transaction(s) did not specify a payment channel (UPI/ATM/NEFT/Card) in narration.`
        : null,
  };
}

export async function getTransactionDetails(repo, userId, { transactionId }) {
  if (!transactionId) {
    return { found: false, reason: 'transactionId is required.' };
  }
  const row = await repo.getTransactionById(userId, transactionId);
  if (!row) {
    return { found: false, reason: 'Transaction not found for this user.' };
  }
  return {
    found: true,
    transaction: formatTxRecord(row),
  };
}

function summarizePeriodRows(rows, { category, merchant } = {}) {
  let spendPaise = 0;
  let incomePaise = 0;
  let excludedTransfersPaise = 0;
  let txCount = 0;
  const byCategory = new Map();

  for (const r of rows) {
    if (category && String(r.category || '').toLowerCase() !== category.trim().toLowerCase()) {
      continue;
    }
    if (
      merchant &&
      !String(r.merchant || '').toLowerCase().includes(merchant.trim().toLowerCase()) &&
      !String(r.description || '').toLowerCase().includes(merchant.trim().toLowerCase())
    ) {
      continue;
    }
    const adj = classifyTransferOrAdjustment(r);
    const amt = Math.round(Number(r.amountPaise) || 0);
    const isCredit = String(r.type || 'debit').toLowerCase() === 'credit';

    if (isCredit) {
      if (adj.excludeFromEarnedIncome) {
        excludedTransfersPaise += amt;
        continue;
      }
      incomePaise += amt;
      txCount += 1;
    } else {
      if (adj.excludeFromConsumption) {
        excludedTransfersPaise += amt;
        continue;
      }
      spendPaise += amt;
      txCount += 1;
      const cat = r.category || 'Other';
      byCategory.set(cat, (byCategory.get(cat) ?? 0) + amt);
    }
  }

  return {
    spendPaise,
    incomePaise,
    netPaise: incomePaise - spendPaise,
    excludedTransfersPaise,
    txCount,
    byCategory,
  };
}

function pctChange(curr, prev) {
  if (prev === 0) return curr === 0 ? 0 : null;
  return Math.round(((curr - prev) / prev) * 1000) / 10;
}

export async function comparePeriods(repo, userId, params = {}) {
  const allRows = await repo.getAllUserTransactions(userId);
  if (allRows.length === 0) {
    return {
      hasData: false,
      message: 'No transactions available to compare periods.',
    };
  }

  const latestIso = toIsoDate(allRows[0].date);
  const defaultCurrMonth = getMonthKey(latestIso);
  const defaultPrevMonth = getPreviousMonthKey(defaultCurrMonth);

  const periodA = params.periodA?.startDate
    ? {
        label: params.periodA.label || `${params.periodA.startDate} to ${params.periodA.endDate}`,
        startDate: toIsoDate(params.periodA.startDate),
        endDate: toIsoDate(params.periodA.endDate),
      }
    : {
        label: formatMonthLabel(defaultCurrMonth),
        ...getMonthBounds(defaultCurrMonth),
      };

  const periodB = params.periodB?.startDate
    ? {
        label: params.periodB.label || `${params.periodB.startDate} to ${params.periodB.endDate}`,
        startDate: toIsoDate(params.periodB.startDate),
        endDate: toIsoDate(params.periodB.endDate),
      }
    : {
        label: formatMonthLabel(defaultPrevMonth),
        ...getMonthBounds(defaultPrevMonth),
      };

  const rowsA = allRows.filter((r) => {
    const d = toIsoDate(r.date);
    return d >= periodA.startDate && d <= periodA.endDate;
  });
  const rowsB = allRows.filter((r) => {
    const d = toIsoDate(r.date);
    return d >= periodB.startDate && d <= periodB.endDate;
  });

  const sumA = summarizePeriodRows(rowsA, params);
  const sumB = summarizePeriodRows(rowsB, params);

  const allCats = new Set([...sumA.byCategory.keys(), ...sumB.byCategory.keys()]);
  const categoryDeltas = Array.from(allCats)
    .map((cat) => {
      const currentPaise = sumA.byCategory.get(cat) ?? 0;
      const previousPaise = sumB.byCategory.get(cat) ?? 0;
      const deltaPaise = currentPaise - previousPaise;
      return {
        category: cat,
        currentPaise,
        currentFormatted: formatINR(currentPaise),
        previousPaise,
        previousFormatted: formatINR(previousPaise),
        deltaPaise,
        deltaFormatted: formatINR(Math.abs(deltaPaise)),
        direction: deltaPaise > 0 ? 'increased' : deltaPaise < 0 ? 'decreased' : 'unchanged',
        deltaPct: pctChange(currentPaise, previousPaise),
      };
    })
    .sort((a, b) => Math.abs(b.deltaPaise) - Math.abs(a.deltaPaise));

  return {
    hasData: true,
    filter: { category: params.category || null, merchant: params.merchant || null },
    currentPeriod: {
      label: periodA.label,
      startDate: periodA.startDate,
      endDate: periodA.endDate,
      hasTransactions: rowsA.length > 0,
      spendPaise: sumA.spendPaise,
      spendFormatted: formatINR(sumA.spendPaise),
      incomePaise: sumA.incomePaise,
      incomeFormatted: formatINR(sumA.incomePaise),
      netPaise: sumA.netPaise,
      txCount: sumA.txCount,
    },
    previousPeriod: {
      label: periodB.label,
      startDate: periodB.startDate,
      endDate: periodB.endDate,
      hasTransactions: rowsB.length > 0,
      spendPaise: sumB.spendPaise,
      spendFormatted: formatINR(sumB.spendPaise),
      incomePaise: sumB.incomePaise,
      incomeFormatted: formatINR(sumB.incomePaise),
      netPaise: sumB.netPaise,
      txCount: sumB.txCount,
    },
    spendDeltaPaise: sumA.spendPaise - sumB.spendPaise,
    spendDeltaPct: pctChange(sumA.spendPaise, sumB.spendPaise),
    incomeDeltaPaise: sumA.incomePaise - sumB.incomePaise,
    incomeDeltaPct: pctChange(sumA.incomePaise, sumB.incomePaise),
    largestIncreaseCategory:
      categoryDeltas.find((c) => c.deltaPaise > 0) || null,
    categoryDeltas,
  };
}
