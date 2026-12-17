import { maskPii } from '../../lib/piiMasking.js';
import { calculateAffordability } from './affordabilityService.js';
import {
  detectAnomalies,
  generateFinancialForecast,
  getSpendingSummary,
} from './analyticsService.js';
import { getBudgetStatus } from './budgetService.js';
import { getAccountBalances, getCashFlowSummary } from './cashflowService.js';
import { addDaysIso, formatINR } from './formatters.js';
import { buildUserFinancialContextPacket, streamGroqAdvisorResponse } from './groqAdvisor.js';
import { getRecurringPayments } from './recurringService.js';
import { assertUserId, getDefaultFinanceRepository } from './repository.js';
import { CATEGORIES } from './rules.js';
import { getSavingsGoals } from './savingsService.js';
import { comparePeriods, searchTransactions } from './transactionService.js';

function parseRupeeAmount(text) {
  const s = String(text || '');
  // Match lakh notation first: e.g. "1 lakh", "1.5 lakhs"
  const lakhMatch = s.match(/([\d,.]+)\s*(?:lakh|lakhs|lac|lacs)\b/i);
  if (lakhMatch) {
    const val = Number.parseFloat(lakhMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) return Math.round(val * 100000);
  }
  const rupeeMatch = s.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i) || s.match(/\b(\d[\d,]{2,}(?:\.\d+)?)\b/);
  if (rupeeMatch) {
    const val = Number.parseFloat(rupeeMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) return Math.round(val);
  }
  const kMatch = s.match(/\b([\d.]+)\s*k\b/i);
  if (kMatch) {
    const val = Number.parseFloat(kMatch[1]);
    if (Number.isFinite(val) && val > 0) return Math.round(val * 1000);
  }
  return null;
}

function detectCategoryFromMessage(msg) {
  const lower = String(msg || '').toLowerCase();
  if (/\bfood\b|\bdining\b|\brestaurant/.test(lower)) {
    if (/delivery|swiggy|zomato/.test(lower)) return 'Food delivery';
    if (/dining|restaurant|cafe/.test(lower)) return 'Dining & Cafe';
    return 'Food delivery';
  }
  if (/grocer/.test(lower)) return 'Groceries';
  if (/rent|housing|utilit|electric|fiber/.test(lower)) return 'Housing & Utilities';
  if (/transport|uber|ola|metro|fuel|travel/.test(lower)) return 'Transport';
  if (/subscript|netflix|spotify/.test(lower)) return 'Subscriptions';
  if (/shop|amazon|flipkart/.test(lower)) return 'Shopping';
  if (/health|medical|pharma|hospital/.test(lower)) return 'Healthcare';
  for (const cat of CATEGORIES) {
    if (lower.includes(cat.toLowerCase())) return cat;
  }
  return null;
}

function detectRelativePeriod(msg) {
  const lower = String(msg || '').toLowerCase();
  if (/\blast week\b/.test(lower)) return 'last_week';
  if (/\bthis week\b/.test(lower)) return 'this_week';
  if (/\blast month\b/.test(lower)) return 'last_month';
  if (/\bthis month\b/.test(lower)) return 'this_month';
  if (/\bthis year\b|\byear\b/.test(lower)) return 'this_year';
  if (/\btoday\b/.test(lower)) return 'today';
  return undefined;
}

function detectPaymentMode(msg) {
  const lower = String(msg || '').toLowerCase();
  if (/\bupi\b/.test(lower)) return 'UPI';
  if (/\batm\b/.test(lower)) return 'ATM';
  if (/\bneft\b/.test(lower)) return 'NEFT';
  if (/\bimps\b/.test(lower)) return 'IMPS';
  if (/\brtgs\b/.test(lower)) return 'RTGS';
  if (/\bcard\b/.test(lower)) return 'Card';
  return undefined;
}

export function dedupeCards(cards) {
  if (!Array.isArray(cards) || cards.length === 0) return [];
  const byKey = new Map();
  for (const card of cards) {
    if (!card || typeof card !== 'object') continue;
    const key = `${card.kind}:${String(card.title || '').trim().toLowerCase()}`;
    byKey.set(key, card);
  }
  return Array.from(byKey.values());
}

export function dedupeToolCalls(toolCalls) {
  if (!Array.isArray(toolCalls) || toolCalls.length === 0) return [];
  const seen = new Map();
  for (const tc of toolCalls) {
    if (!tc) continue;
    const key = `${tc.toolName}:${JSON.stringify(tc.args || {})}`.toLowerCase();
    seen.set(key, tc);
  }
  return Array.from(seen.values());
}

function parseThreadContext(thread) {
  if (!thread?.contextJson) return {};
  try {
    return JSON.parse(thread.contextJson) || {};
  } catch {
    return {};
  }
}

export function buildCardFromToolResult(toolName, result) {
  if (!result || typeof result !== 'object') return null;

  if (toolName === 'calculateAffordability') {
    return {
      kind: 'affordability',
      title: `${result.itemName || 'Purchase'} (${result.priceFormatted || formatINR(result.pricePaise)})`,
      verdict: result.verdict,
      paymentMethod: result.paymentMethod,
      purchaseDate: result.purchaseDate,
      availableForPurchasePaise: result.breakdown?.availableForPurchasePaise ?? null,
      remainingCashAfterPurchasePaise: result.breakdown?.remainingCashAfterPurchasePaise ?? null,
      availableBankBalancePaise: result.breakdown?.availableBankBalancePaise ?? null,
      effectiveCashPaise:
        result.breakdown?.effectiveCashPaise ?? result.breakdown?.availableBankBalancePaise ?? null,
      balanceSource: result.breakdown?.balanceSource ?? null,
      upcomingObligationsPaise: result.breakdown?.upcomingObligationsPaise ?? 0,
      protectedReservesPaise: result.breakdown?.protectedReservesPaise ?? 0,
      emiDetails: result.emiDetails || null,
      missingInformation: result.missingInformation || [],
    };
  }

  if (toolName === 'searchTransactions' && Array.isArray(result.transactions)) {
    return {
      kind: 'transactions',
      title: 'Matching Transactions',
      totalCount: result.pagination?.totalCount ?? result.transactions.length,
      totalDebitFormatted: result.totalDebitFormatted,
      totalCreditFormatted: result.totalCreditFormatted,
      dateRange: result.dateRange || null,
      items: result.transactions.slice(0, 8),
    };
  }

  if (toolName === 'getBudgetStatus') {
    return {
      kind: 'budgets',
      title: `Budget Status${result.monthLabel ? ` · ${result.monthLabel}` : ''}`,
      budgetsConfigured: result.budgetsConfigured,
      unconfiguredCategoryResult: result.unconfiguredCategoryResult || null,
      totals: result.totals || null,
      items: (result.budgets || []).slice(0, 6),
    };
  }

  if (toolName === 'getSpendingSummary' && result.hasData) {
    return {
      kind: 'spending',
      title: 'Spending Breakdown',
      totalSpendFormatted: result.totalSpendFormatted,
      totalIncomeFormatted: result.totalIncomeFormatted,
      averageDailySpendFormatted: result.averageDailySpendFormatted,
      dateRange: result.dateRange,
      topCategories: (result.categoryBreakdown || []).slice(0, 5),
    };
  }

  if (toolName === 'getCashFlowSummary' && result.hasData) {
    return {
      kind: 'cashflow',
      title: `Cash Flow · ${result.periodLabel || 'Summary'}`,
      totalIncomeFormatted: result.totalIncomeFormatted,
      totalExpensesFormatted: result.totalExpensesFormatted,
      netCashFlowFormatted: result.netCashFlowFormatted,
      savingsRatePct: result.savingsRatePct,
      isNegativeCashFlow: result.isNegativeCashFlow,
      upcomingObligationsFormatted: result.upcomingObligationsFormatted,
    };
  }

  if (toolName === 'getRecurringPayments' && result.hasData) {
    const subs = result.subscriptions || [];
    const others = (result.recurringPayments || []).filter((r) => r.kind !== 'subscription');
    const ordered = [...subs, ...others].slice(0, 10);
    return {
      kind: 'recurring',
      title: subs.length > 0 ? `Subscriptions & Recurring (${subs.length} subscriptions)` : 'Recurring Payments & Subscriptions',
      totalMonthlyRecurringFormatted: result.totalMonthlyRecurringFormatted,
      subscriptionTotalFormatted: result.subscriptionTotalFormatted,
      totalMonthlyEmiFormatted: result.totalMonthlyEmiFormatted,
      items: ordered,
    };
  }

  if (toolName === 'getSavingsGoals') {
    return {
      kind: 'goals',
      title: 'Savings & Goals',
      goalsConfigured: result.goalsConfigured,
      inferredMonthlySavings: result.inferredMonthlySavings,
      goals: (result.goals || []).slice(0, 5),
      simulation: result.simulation || null,
    };
  }

  if (toolName === 'detectAnomalies' && result.hasData) {
    return {
      kind: 'anomalies',
      title: 'Unusual Activity Review',
      anomalyCount: result.anomalyCount,
      anomalies: (result.anomalies || []).slice(0, 5),
      disclaimer: result.disclaimer,
    };
  }

  if (toolName === 'updateFinancialProfile') {
    return {
      kind: 'profile',
      title: 'Saved Financial Context',
      availableBankBalanceFormatted: result.availableBankBalanceFormatted || 'Not set',
      ledgerBalanceFormatted: result.ledgerBalanceFormatted || 'Not set',
      protectedReserveFormatted: result.protectedReserveFormatted || 'Not set',
      monthlyIncomeEstimateFormatted: result.monthlyIncomeEstimateFormatted || 'Not set',
    };
  }

  if (toolName === 'generateFinancialForecast' && result.hasData) {
    return {
      kind: 'forecast',
      title: 'Cashflow Forecast',
      confidence: result.confidence,
      forecast: result.forecast,
      assumptions: result.assumptions || [],
    };
  }

  return null;
}

function buildFollowUpsFromTools(toolNames) {
  const set = new Set(toolNames);
  if (set.has('calculateAffordability')) {
    return [
      'What if I buy it next month?',
      'What about on a 12-month EMI?',
      'How will this affect my savings goals?',
    ];
  }
  if (set.has('getBudgetStatus')) {
    return [
      'Compare my spending with last month.',
      'Where does most of my money go?',
      'How much can I save this month?',
    ];
  }
  if (set.has('searchTransactions')) {
    return [
      'Find my recurring subscriptions.',
      'Check for any unusual transactions.',
      'What is my remaining budget?',
    ];
  }
  return [
    'Can I afford a ₹60,000 laptop?',
    'How can I reduce my monthly spending?',
    'Find my recurring subscriptions.',
  ];
}

function deriveUpdatedContext(prevContext, toolCalls) {
  const next = { ...prevContext };
  for (const tc of toolCalls) {
    if (tc.toolName === 'calculateAffordability' && tc.args) {
      next.activeScenario = {
        itemName: tc.args.itemName || tc.result?.itemName || 'Purchase',
        priceInr: tc.args.priceInr || (tc.result?.pricePaise ? tc.result.pricePaise / 100 : null),
        paymentMethod: tc.args.paymentMethod || tc.result?.paymentMethod || 'upfront',
        purchaseDate: tc.args.purchaseDate || tc.result?.purchaseDate || null,
        emiTenureMonths: tc.args.emiTenureMonths || null,
        category: tc.args.category || null,
      };
    }
    if (tc.args?.category) next.lastCategory = tc.args.category;
    if (tc.args?.merchant) next.lastMerchant = tc.args.merchant;
    if (tc.result?.dateRange) next.lastDateRange = tc.result.dateRange;
  }
  return next;
}

/**
 * Deterministic router & formatter used when GROQ_API_KEY is absent or LLM call fails.
 * Also honors active conversation scenario follow-ups (e.g., "What if I buy it next month?").
 */
function extractProfilePatchFromMessage(message) {
  const s = String(message || '');
  if (
    !/\b(balance|reserve|emergency\s*fund|monthly\s*income)\b/i.test(s) ||
    /\b(month[- ]end balance|remaining balance)\b/i.test(s)
  ) {
    return null;
  }

  const patch = {};
  const parseClauseAmount = (pattern) => {
    const m = s.match(pattern);
    if (!m?.[1]) return null;
    const raw = m[1].trim();
    const amt = parseRupeeAmount(raw);
    return amt;
  };

  const avail = parseClauseAmount(
    /(?:available\s+(?:bank\s+)?balance|bank\s+balance|current\s+balance|my\s+balance)\s*(?:is|to|=|:)?\s*((?:₹|rs\.?|inr)?\s*[\d,.]+(?:\s*(?:lakhs?|lacs?|k))?)/i,
  );
  const ledger = parseClauseAmount(
    /ledger\s+balance\s*(?:is|to|=|:)?\s*((?:₹|rs\.?|inr)?\s*[\d,.]+(?:\s*(?:lakhs?|lacs?|k))?)/i,
  );
  const reserve = parseClauseAmount(
    /(?:protected\s+(?:minimum\s+)?reserve|minimum\s+reserve|emergency\s+reserve|reserve)\s*(?:is|of|to|=|:)?\s*((?:₹|rs\.?|inr)?\s*[\d,.]+(?:\s*(?:lakhs?|lacs?|k))?)/i,
  );
  const income = parseClauseAmount(
    /(?:monthly\s+income(?:\s+estimate)?)\s*(?:is|to|=|:)?\s*((?:₹|rs\.?|inr)?\s*[\d,.]+(?:\s*(?:lakhs?|lacs?|k))?)/i,
  );

  if (avail !== null) patch.availableBankBalanceInr = avail;
  if (ledger !== null) patch.ledgerBalanceInr = ledger;
  if (reserve !== null) patch.protectedReserveInr = reserve;
  if (income !== null) patch.monthlyIncomeEstimateInr = income;

  return Object.keys(patch).length > 0 ? patch : null;
}

async function runDeterministicIntelligence({
  repo,
  userId,
  message,
  prevContext,
  emit,
}) {
  const lower = String(message || '').toLowerCase();
  const toolCalls = [];

  const runTool = async (toolName, args, executor) => {
    await emit?.({ type: 'tool_start', toolName, args });
    const result = await executor();
    toolCalls.push({ toolName, args, result });
    await emit?.({ type: 'tool_result', toolName, card: buildCardFromToolResult(toolName, result) });
    return result;
  };

  // Handle explicit user balance/reserve updates (and re-run active affordability scenario if any)
  const profilePatch = extractProfilePatchFromMessage(message);
  let updatedBalanceSummaryText = '';
  if (profilePatch) {
    const dbPatch = {};
    if (profilePatch.availableBankBalanceInr !== undefined) {
      dbPatch.availableCashPaise = Math.round(profilePatch.availableBankBalanceInr * 100);
    }
    if (profilePatch.ledgerBalanceInr !== undefined) {
      dbPatch.ledgerBalancePaise = Math.round(profilePatch.ledgerBalanceInr * 100);
    }
    if (profilePatch.protectedReserveInr !== undefined) {
      dbPatch.protectedReservePaise = Math.round(profilePatch.protectedReserveInr * 100);
    }
    if (profilePatch.monthlyIncomeEstimateInr !== undefined) {
      dbPatch.monthlyIncomeEstimatePaise = Math.round(profilePatch.monthlyIncomeEstimateInr * 100);
    }
    const savedBalances = await runTool('updateFinancialProfile', profilePatch, async () => {
      await repo.upsertFinancialProfile(userId, dbPatch);
      return getAccountBalances(repo, userId);
    });
    updatedBalanceSummaryText = `Saved your financial context (Available balance: ${savedBalances.availableBankBalanceFormatted || 'Not set'}, Protected reserve: ${savedBalances.protectedReserveFormatted || 'Not set'}).`;

    const hasExplicitAffordQuestion = /\b(afford|can i buy|should i buy|should i purchase|emi for)\b/.test(lower);
    if (!hasExplicitAffordQuestion && !prevContext?.activeScenario?.priceInr) {
      return { text: updatedBalanceSummaryText, toolCalls };
    }
  }

  // Detect follow-up scenario queries reusing prior activeScenario
  const isFollowUpShift =
    prevContext?.activeScenario?.priceInr &&
    (Boolean(profilePatch) ||
      /\b(what if|instead|next month|emi|wait|defer|without affecting|installment|tenure|earlier|later|it|that)\b/.test(
        lower,
      )) &&
    !/\b(spend|budget|subscription|recurring|anomal|unusual|forecast|salary|transactions?)\b/.test(lower);

  const wantsAffordability =
    isFollowUpShift || /\b(afford|can i buy|should i buy|should i purchase|can i get|emi for)\b/.test(lower);

  if (wantsAffordability) {
    const cleanedForPrice = profilePatch
      ? String(message || '')
          .replace(/(?:available\s+(?:bank\s+)?balance|bank\s+balance|current\s+balance|my\s+balance|ledger\s+balance|(?:protected|minimum|emergency)\s+reserve|reserve|monthly\s+income(?:\s+estimate)?)\s*(?:is|of|to|=|:)?\s*(?:₹|rs\.?|inr)?\s*[\d,.]+(?:\s*(?:lakhs?|lacs?|k))?/gi, ' ')
      : message;
    const parsedPrice = parseRupeeAmount(cleanedForPrice);
    const active = prevContext?.activeScenario || {};
    const priceInr = parsedPrice || active.priceInr;

    if (!priceInr) {
      const cash = await runTool('getCashFlowSummary', {}, () => getCashFlowSummary(repo, userId));
      const text = cash.hasData
        ? `Please specify an approximate price in ₹ so I can check affordability cleanly. For context, in ${cash.periodLabel} your earned income was ${cash.totalIncomeFormatted}, expenses were ${cash.totalExpensesFormatted}, and net cashflow was ${cash.netCashFlowFormatted}.`
        : 'Please share the item price in ₹ and ensure your transactions or available bank balance are configured.';
      return { text, toolCalls };
    }

    const itemMatch = message.match(/\b(?:a|an|this|the|new)\s+(?:₹[\d,]+\s+)?([a-z][a-z0-9\s-]{2,32}?)(?:\?|$|\bwithout\b|\bwith\b|\bnext\b|\bthis\b|\bon\b)/i);
    const itemName =
      parsedPrice && itemMatch?.[1]
        ? itemMatch[1].trim()
        : active.itemName || 'Purchase';

    const wantsEmi = /\bemi\b|\binstallment\b/.test(lower);
    const tenureMatch = lower.match(/(\d+)\s*[- ]?month/);
    const nextMonth = /\bnext month\b/.test(lower);
    const anchorIso = new Date().toISOString().slice(0, 10);
    const purchaseDate = nextMonth ? addDaysIso(anchorIso, 32) : active.purchaseDate || anchorIso;

    const args = {
      itemName,
      priceInr,
      paymentMethod: wantsEmi ? 'emi' : parsedPrice ? 'upfront' : active.paymentMethod || 'upfront',
      purchaseDate,
      ...(tenureMatch ? { emiTenureMonths: Number(tenureMatch[1]) } : {}),
      ...(active.category ? { category: active.category } : {}),
    };

    const res = await runTool('calculateAffordability', args, () => calculateAffordability(repo, userId, args));
    const lines = [
      `**Affordability verdict: ${res.verdict}**`,
      res.summary,
    ];
    if (res.breakdown) {
      const cashAmt =
        res.breakdown.effectiveCashPaise ?? res.breakdown.availableBankBalancePaise ?? null;
      const cashLabel =
        res.breakdown.balanceSource === 'derived_from_transactions'
          ? 'Cash balance (derived from transactions)'
          : 'Available bank balance';
      lines.push(
        `\nCalculation breakdown (purchase date ${res.purchaseDate}):`,
        `- ${cashLabel}: ${cashAmt !== null ? formatINR(cashAmt) : 'Not available'}`,
        `- Upcoming obligations: ${formatINR(res.breakdown.upcomingObligationsPaise)}`,
        `- Protected reserve: ${formatINR(res.breakdown.protectedReservesPaise)}`,
        `- Committed savings targets: ${formatINR(res.breakdown.savingsTargetsPaise)}`,
      );
      if (res.breakdown.availableForPurchasePaise !== null) {
        lines.push(`- Available for purchase: ${formatINR(res.breakdown.availableForPurchasePaise)}`);
      }
    }
    if (res.missingInformation?.length) {
      lines.push(`\nMissing information: ${res.missingInformation.join(' ')}`);
    }
    if (res.assumptions?.length) {
      lines.push(`\nAssumptions: ${res.assumptions.join(' ')}`);
    }
    return {
      text: updatedBalanceSummaryText ? `${updatedBalanceSummaryText}\n\n${lines.join('\n')}` : lines.join('\n'),
      toolCalls,
    };
  }

  if (/\b(budget|remaining budget|over budget|exceed)\b/.test(lower)) {
    const category = detectCategoryFromMessage(message) || undefined;
    const res = await runTool('getBudgetStatus', { category }, () => getBudgetStatus(repo, userId, { category }));
    if (res.unconfiguredCategoryResult) {
      return { text: res.unconfiguredCategoryResult.message, toolCalls };
    }
    if (!res.budgetsConfigured) {
      return { text: res.message || 'No budgets are configured for this period.', toolCalls };
    }
    const summaryLines = res.budgets.map(
      (b) =>
        `- **${b.category}** (${b.sourceLabel}): spent ${b.actualSpendingFormatted} of ${b.budgetAmountFormatted} (${b.utilizationPct}%) — ${b.isExceeded ? `exceeded by ${b.remainingBudgetFormatted}` : `${b.remainingBudgetFormatted} remaining`}`,
    );
    return {
      text: `**Budgets for ${res.monthLabel}**:\n${summaryLines.join('\n')}`,
      toolCalls,
    };
  }

  if (/\b(compare|compared with|vs last month|month over month|increased the most)\b/.test(lower)) {
    const category = detectCategoryFromMessage(message) || undefined;
    const res = await runTool('comparePeriods', { category }, () => comparePeriods(repo, userId, { category }));
    if (!res.hasData) return { text: res.message, toolCalls };
    const topInc = res.largestIncreaseCategory
      ? ` Largest increase: **${res.largestIncreaseCategory.category}** (+${res.largestIncreaseCategory.deltaFormatted}).`
      : '';
    return {
      text: `Comparing **${res.currentPeriod.label}** (${res.currentPeriod.spendFormatted} spent, ${res.currentPeriod.incomeFormatted} income) vs **${res.previousPeriod.label}** (${res.previousPeriod.spendFormatted} spent, ${res.previousPeriod.incomeFormatted} income). Spend changed by ${res.spendDeltaPaise >= 0 ? '+' : '-'}${formatINR(Math.abs(res.spendDeltaPaise))}${res.spendDeltaPct !== null ? ` (${res.spendDeltaPct}%)` : ''}.${topInc}`,
      toolCalls,
    };
  }

  if (/\b(recurring|subscription|subscriptions|emi|loan|did i pay|bills?|netflix|hotstar|jiohotstar|spotify|prime)\b/.test(lower)) {
    const res = await runTool('getRecurringPayments', {}, () => getRecurringPayments(repo, userId));
    if (!res.hasData) {
      return { text: 'No recurring payments or subscriptions were detected in your transactions.', toolCalls };
    }

    const asksSubscriptions = /\b(subscription|subscriptions|netflix|hotstar|jiohotstar|spotify|prime)\b/.test(lower);
    const itemsToList = asksSubscriptions && res.subscriptions?.length > 0 ? res.subscriptions : res.recurringPayments;

    const list = itemsToList
      .slice(0, 12)
      .map((r) => {
        const cadenceLabel = r.cadence === 'single_charge_seen' ? '1 charge seen' : `${r.cadence}, ${r.monthsSeen}m`;
        const dateNote = r.lastPaidDate ? `, last paid ${r.lastPaidDate}` : '';
        return `- **${r.merchant}** — ${r.avgAmountFormatted} (${cadenceLabel}, ${r.confidence} confidence${dateNote})`;
      });

    if (asksSubscriptions && res.subscriptions?.length > 0) {
      return {
        text: `Found **${res.subscriptions.length}** subscription service(s) (est. **${res.subscriptionTotalFormatted}/mo** total):\n${list.join('\n')}`,
        toolCalls,
      };
    }

    return {
      text: `Detected **${res.recurringPayments.length}** recurring commitment(s) totaling **${res.totalMonthlyRecurringFormatted}/mo**${res.totalMonthlyEmiPaise > 0 ? ` (including ${res.totalMonthlyEmiFormatted}/mo in EMIs)` : ''}:\n${list.join('\n')}${res.note ? `\n\n${res.note}` : ''}`,
      toolCalls,
    };
  }

  if (/\b(unusual|anomal|duplicate|suspicious|weird|fraud)\b/.test(lower)) {
    const res = await runTool('detectAnomalies', {}, () => detectAnomalies(repo, userId));
    if (!res.hasData || res.anomalies.length === 0) {
      return { text: `No unusual or duplicate-looking transactions flagged above your ${res.thresholdFormatted || 'baseline'} threshold.`, toolCalls };
    }
    const list = res.anomalies.slice(0, 5).map((a) => `- ${a.date} · **${a.merchant}**: ${a.amountFormatted} — ${a.reason}`);
    return {
      text: `Flagged **${res.anomalyCount}** unusual item(s) for review (not confirmed fraud):\n${list.join('\n')}`,
      toolCalls,
    };
  }

  if (/\b(forecast|predict|projection|next month spend|expected spend)\b/.test(lower)) {
    const res = await runTool('generateFinancialForecast', { monthsAhead: 1 }, () =>
      generateFinancialForecast(repo, userId, { monthsAhead: 1 }),
    );
    if (!res.hasData) return { text: res.message, toolCalls };
    return {
      text: `**Forecast (next ${res.horizonMonths} month, ${res.confidence} confidence)**:\n- Expected income: ${res.forecast.monthlyProjectedIncomeFormatted}\n- Expected spending: ${res.forecast.monthlyProjectedSpendFormatted} (recurring: ${res.forecast.monthlyRecurringObligationsFormatted})\n- Projected net savings: ${res.forecast.monthlyProjectedSavingsFormatted}\n\nAssumptions: ${res.assumptions.join(' ')}`,
      toolCalls,
    };
  }

  if (/\b(goal|save|saved|saving|reach|lakh)\b/.test(lower)) {
    const targetInr = parseRupeeAmount(message);
    const args = targetInr ? { simulateTargetInr: targetInr } : {};
    const res = await runTool('getSavingsGoals', args, () => getSavingsGoals(repo, userId, args));
    const inf = res.inferredMonthlySavings;
    const parts = [
      `In ${inf.latestPeriodLabel || 'your latest period'}, inferred net savings (income minus expenses) was **${inf.latestMonthNetFormatted}** (avg surplus **${inf.avgMonthlySurplusFormatted}/mo**).`,
    ];
    if (res.goalsConfigured) {
      parts.push(
        `\nTracked goals: ${res.goals.map((g) => `${g.name} (${g.savedFormatted} / ${g.targetFormatted}, ${g.progressPct}%)`).join(', ')}.`,
      );
    } else {
      parts.push('\nNo dedicated savings goals are configured yet.');
    }
    if (res.simulation) {
      parts.push(
        `\nGoal simulation to reach ${res.simulation.targetFormatted} by ${res.simulation.targetMonth} (${res.simulation.monthsRemaining} mo): requires **${res.simulation.requiredMonthlyFormatted}/mo** vs observed surplus of ${res.simulation.observedMonthlySurplusFormatted}/mo.`,
      );
    }
    return { text: parts.join('\n'), toolCalls };
  }

  if (/\b(cashflow|cash flow|income|salary|month[- ]end balance|net)\b/.test(lower)) {
    const res = await runTool('getCashFlowSummary', {}, () => getCashFlowSummary(repo, userId));
    if (!res.hasData) return { text: res.message, toolCalls };
    return {
      text: `**Cash Flow (${res.periodLabel})**:\n- Earned income: ${res.totalIncomeFormatted}\n- Consumption expenses: ${res.totalExpensesFormatted}\n- Net cash flow: **${res.netCashFlowFormatted}** (${res.savingsRatePct}% savings rate)\n- Upcoming obligations: ${res.upcomingObligationsFormatted}${res.estimatedMonthEndBalanceFormatted ? `\n- Estimated month-end balance: ${res.estimatedMonthEndBalanceFormatted}` : `\n- ${res.caveat}`}`,
      toolCalls,
    };
  }

  if (/\b(find|show|last|list|search|above|over|under|atm|amazon|swiggy|zomato|netflix)\b/.test(lower)) {
    const minAmountInr = /\b(above|over|greater than|>)\b/.test(lower) ? parseRupeeAmount(message) : undefined;
    const paymentMode = detectPaymentMode(message);
    const relativePeriod = detectRelativePeriod(message);
    const limitMatch = lower.match(/\b(?:last|top|first)\s+(\d+)\b/);
    const limit = limitMatch ? Math.min(50, Number(limitMatch[1])) : 15;
    const merchantWords = message.match(/\b(amazon|flipkart|swiggy|zomato|netflix|uber|blinkit|zepto|bigbasket|apollo|starbucks)\b/i);
    const merchant = merchantWords?.[1] || undefined;

    const args = {
      ...(merchant ? { merchant } : {}),
      ...(minAmountInr ? { minAmountInr } : {}),
      ...(paymentMode ? { paymentMode } : {}),
      ...(relativePeriod ? { relativePeriod } : {}),
      limit,
    };

    const res = await runTool('searchTransactions', args, () => searchTransactions(repo, userId, args));
    if (res.empty) {
      return { text: 'No matching transactions were found for that filter.', toolCalls };
    }
    const items = res.transactions
      .slice(0, 8)
      .map(
        (t) =>
          `- ${t.date} · **${t.merchant}** (${t.type}, ${t.paymentMode || 'mode unspecified'}): ${t.amountFormatted}`,
      );
    return {
      text: `Found **${res.pagination.totalCount}** matching transaction(s) (${res.dateRange?.startDate} to ${res.dateRange?.endDate}; Debit total: ${res.totalDebitFormatted}, Credit total: ${res.totalCreditFormatted}):\n${items.join('\n')}`,
      toolCalls,
    };
  }

  if (/\b(advice|recommend|recommendation|suggest|help me|improve|optimi[sz]e|cut down|waste|wasting|financial health|review my|insights?|plan my)\b/i.test(lower)) {
    const [spendRes, cashRes] = await Promise.all([
      runTool('getSpendingSummary', { granularity: 'monthly' }, () =>
        getSpendingSummary(repo, userId, { granularity: 'monthly' }),
      ),
      runTool('getCashFlowSummary', {}, () => getCashFlowSummary(repo, userId)),
    ]);
    if (!spendRes.hasData && !cashRes.hasData) {
      return { text: 'No transaction history is available yet. Import your bank statement PDF or set your balances so I can provide tailored insights and recommendations.', toolCalls };
    }
    const topCats = (spendRes.categoryBreakdown || [])
      .slice(0, 5)
      .map((c) => `- **${c.category}**: ${c.amountFormatted} (${c.sharePct}%)`);
    return {
      text: `**Financial Overview (${cashRes.periodLabel || spendRes.dateRange?.label || 'Latest period'})**:\n- Income: ${cashRes.totalIncomeFormatted || '₹0'} · Expenses: ${cashRes.totalExpensesFormatted || spendRes.totalSpendFormatted} · Net Cash Flow: **${cashRes.netCashFlowFormatted || '₹0'}** (${cashRes.savingsRatePct ?? 0}% savings rate)\n\nTop spending areas:\n${topCats.join('\n')}`,
      toolCalls,
    };
  }

  // Default: spending summary
  const category = detectCategoryFromMessage(message) || undefined;
  const paymentMode = detectPaymentMode(message);
  const relativePeriod = detectRelativePeriod(message);
  const args = {
    granularity: 'monthly',
    ...(category ? { category } : {}),
    ...(paymentMode ? { paymentMode } : {}),
    ...(relativePeriod ? { relativePeriod } : {}),
  };
  const res = await runTool('getSpendingSummary', args, () => getSpendingSummary(repo, userId, args));
  if (!res.hasData) return { text: res.message, toolCalls };
  const topCats = res.categoryBreakdown
    .slice(0, 5)
    .map((c) => `- **${c.category}**: ${c.amountFormatted} (${c.sharePct}%)`);
  return {
    text: `**Spending Summary** (${res.dateRange.startDate} to ${res.dateRange.endDate}):\n- Total spent: **${res.totalSpendFormatted}** across ${res.expenseTransactionCount} expense(s)\n- Average daily spend: ${res.averageDailySpendFormatted} · Avg transaction: ${res.averageTransactionFormatted}\n\nTop categories:\n${topCats.join('\n')}`,
    toolCalls,
  };
}

/**
 * Main entry point for executing a turn of the Personal Finance Intelligence Agent.
 * Always scopes memory, tools, and persistence strictly to `userId`.
 */
export async function executeFinanceChatTurn({
  userId,
  threadId,
  message,
  repo: injectedRepo,
  onEvent,
  useLlm = true,
  groqStreamer,
}) {
  const uid = assertUserId(userId);
  const repo = injectedRepo || getDefaultFinanceRepository();

  const emit = async (evt) => {
    if (onEvent) await onEvent(evt);
  };

  let thread = threadId ? await repo.getChatThread(uid, threadId) : null;
  if (!thread) {
    thread = await repo.createChatThread(uid, {
      title: String(message).trim().slice(0, 64) || 'Financial query',
    });
  }

  await emit({ type: 'thread', threadId: thread.id, title: thread.title });

  const prevContext = parseThreadContext(thread);
  const priorMessages = await repo.getChatMessages(uid, thread.id).catch(() => []);
  const userMessageRow = await repo.appendChatMessage(uid, {
    threadId: thread.id,
    role: 'user',
    content: String(message).trim(),
  });

  // Always compute grounded deterministic tool calculations & UI cards first
  const det = await runDeterministicIntelligence({
    repo,
    userId: uid,
    message,
    prevContext,
    emit,
  });

  const toolCalls = [...det.toolCalls];
  const hasGroqKey = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 0);
  let assistantText = '';

  if (useLlm && (groqStreamer || hasGroqKey)) {
    try {
      const contextPacket = await buildUserFinancialContextPacket({
        repo,
        userId: uid,
        toolCalls,
        prevContext,
      });

      let emittedAnyDelta = false;
      const streamer = groqStreamer || streamGroqAdvisorResponse;
      const groqResult = await streamer({
        message,
        priorMessages,
        contextPacket,
        onDelta: async (delta) => {
          if (typeof delta === 'string' && delta.length > 0) {
            emittedAnyDelta = true;
            assistantText += delta;
            await emit({ type: 'text_delta', text: delta });
          }
        },
      });

      if (!assistantText.trim() && groqResult?.text) {
        assistantText = String(groqResult.text);
        if (!emittedAnyDelta) {
          await emit({ type: 'text_delta', text: assistantText });
        }
      }
    } catch (err) {
      console.warn('[chatOrchestrator] Groq advisor synthesis failed, falling back deterministically:', err?.message || err);
      if (assistantText) {
        await emit({ type: 'reset' });
        for (const tc of toolCalls) {
          await emit({
            type: 'tool_result',
            toolName: tc.toolName,
            card: buildCardFromToolResult(tc.toolName, tc.result),
          });
        }
      }
      assistantText = '';
    }
  }

  if (!assistantText.trim()) {
    assistantText = det.text;
    await emit({ type: 'text_delta', text: assistantText });
  }

  const safeText = maskPii(assistantText).maskedText.trim();
  const uniqueToolCalls = dedupeToolCalls(toolCalls);
  const cards = dedupeCards(
    uniqueToolCalls.map((tc) => buildCardFromToolResult(tc.toolName, tc.result)).filter(Boolean),
  );
  const toolSummary = uniqueToolCalls.map((tc) => ({ toolName: tc.toolName, args: tc.args }));
  const followUps = buildFollowUpsFromTools(uniqueToolCalls.map((t) => t.toolName));

  const nextContext = deriveUpdatedContext(prevContext, toolCalls);
  await repo.updateChatThread(uid, thread.id, {
    contextJson: JSON.stringify(nextContext),
    ...(thread.title === 'New conversation'
      ? { title: String(message).trim().slice(0, 64) }
      : {}),
  });

  const assistantMessageRow = await repo.appendChatMessage(uid, {
    threadId: thread.id,
    role: 'assistant',
    content: safeText,
    toolCallsJson: JSON.stringify(toolSummary),
    cardsJson: JSON.stringify(cards),
  });

  const completionPayload = {
    type: 'complete',
    threadId: thread.id,
    userMessageId: userMessageRow.id,
    assistantMessageId: assistantMessageRow.id,
    content: safeText,
    toolCalls: toolSummary,
    cards,
    followUps,
    context: nextContext,
  };

  await emit(completionPayload);
  return completionPayload;
}
