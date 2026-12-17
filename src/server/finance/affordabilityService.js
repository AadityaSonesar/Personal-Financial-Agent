import { getBudgetStatus } from './budgetService.js';
import {
  getAccountBalances,
  getCashFlowSummary,
  getUpcomingObligations,
} from './cashflowService.js';
import { daysBetweenIso, formatINR, getMonthKey, toIsoDate } from './formatters.js';
import { getRecurringPayments } from './recurringService.js';
import { getSavingsGoals } from './savingsService.js';

function computeReducingBalanceEmiPaise(principalPaise, annualRatePct, tenureMonths) {
  if (principalPaise <= 0 || tenureMonths <= 0) {
    return { monthlyEmiPaise: 0, totalRepaymentPaise: 0, totalInterestPaise: 0 };
  }
  const r = annualRatePct / 100 / 12;
  if (r === 0) {
    const monthlyEmiPaise = Math.round(principalPaise / tenureMonths);
    return {
      monthlyEmiPaise,
      totalRepaymentPaise: principalPaise,
      totalInterestPaise: 0,
    };
  }
  const factor = Math.pow(1 + r, tenureMonths);
  const emi = (principalPaise * r * factor) / (factor - 1);
  const monthlyEmiPaise = Math.round(emi);
  const totalRepaymentPaise = monthlyEmiPaise * tenureMonths;
  const totalInterestPaise = Math.max(0, totalRepaymentPaise - principalPaise);
  return { monthlyEmiPaise, totalRepaymentPaise, totalInterestPaise };
}

export async function calculateAffordability(repo, userId, input = {}) {
  const itemName = String(input.itemName || 'Purchase').trim();
  const priceInr = Number(input.priceInr);
  if (!Number.isFinite(priceInr) || priceInr <= 0) {
    return {
      verdict: 'Insufficient information',
      summary: 'A valid positive purchase price in ₹ is required to evaluate affordability.',
      missingInformation: ['purchase_price'],
    };
  }

  const pricePaise = Math.round(priceInr * 100);
  const paymentMethod = input.paymentMethod === 'emi' ? 'emi' : 'upfront';
  const anchorIso = new Date().toISOString().slice(0, 10);
  const purchaseDate = input.purchaseDate ? toIsoDate(input.purchaseDate) : anchorIso;

  const [balances, cashFlow, upcoming, budgetsData, goalsData, recurringData] = await Promise.all([
    getAccountBalances(repo, userId),
    getCashFlowSummary(repo, userId),
    getUpcomingObligations(repo, userId, { horizonDays: 30 }),
    getBudgetStatus(repo, userId),
    getSavingsGoals(repo, userId),
    getRecurringPayments(repo, userId),
  ]);

  const missingInformation = [];
  const assumptions = [];

  const effectiveCashPaise =
    balances.effectiveAvailableCashPaise ?? balances.availableBankBalancePaise ?? null;
  const balanceSource = balances.balanceSource ?? null;

  if (effectiveCashPaise === null) {
    missingInformation.push('No bank balance or imported transaction history is available yet.');
  } else if (balanceSource === 'derived_from_transactions') {
    assumptions.push(
      `Using net cash balance derived from your imported transactions (${formatINR(effectiveCashPaise)}).`,
    );
  }

  // Determine protected reserves (explicit input overrides profile reserve cleanly)
  const protectedReservesPaise =
    Number.isFinite(input.userMinimumReserveInr) && input.userMinimumReserveInr >= 0
      ? Math.round(input.userMinimumReserveInr * 100)
      : (balances.protectedReservePaise ?? 0);

  if (input.userMinimumReserveInr == null && balances.protectedReservePaise === null) {
    assumptions.push('No separate emergency reserve set (default ₹0).');
  }

  // Determine future income contribution if purchaseDate is >= 25 days away or in a later month
  const currentMonthKey = getMonthKey(anchorIso);
  const purchaseMonthKey = getMonthKey(purchaseDate);
  const daysAway = Math.max(0, daysBetweenIso(anchorIso, purchaseDate));
  const isFutureMonth = purchaseMonthKey > currentMonthKey || daysAway >= 25;

  const avgMonthlyIncomePaise =
    balances.monthlyIncomeEstimatePaise ??
    (cashFlow.hasData ? cashFlow.avgMonthlyIncomePaise : 0);
  const avgMonthlyExpensePaise = cashFlow.hasData ? cashFlow.avgMonthlyExpensePaise : 0;
  const reliableMonthlyIncome =
    balances.monthlyIncomeEstimatePaise !== null ||
    (cashFlow.hasData && cashFlow.recurringSalaryDetected?.length > 0) ||
    avgMonthlyIncomePaise > 0;

  if (!reliableMonthlyIncome) {
    missingInformation.push('Reliable monthly income history or income estimate is missing.');
  }

  const estimatedMonthlySurplusPaise = Math.max(0, avgMonthlyIncomePaise - avgMonthlyExpensePaise);
  const monthsUntilPurchase = isFutureMonth ? Math.max(1, Math.round(daysAway / 30)) : 0;
  const estimatedFutureIncomePaise = isFutureMonth ? avgMonthlyIncomePaise * monthsUntilPurchase : 0;
  const estimatedFutureSurplusUntilPurchasePaise = isFutureMonth
    ? estimatedMonthlySurplusPaise * monthsUntilPurchase
    : 0;

  if (isFutureMonth && reliableMonthlyIncome) {
    assumptions.push(
      `Deferring purchase to ${purchaseDate} (~${monthsUntilPurchase} month(s)) adds estimated net monthly savings of ${formatINR(estimatedFutureSurplusUntilPurchasePaise)} after normal expenses.`,
    );
  }

  // Avoid double-counting: upcomingObligations already deduplicates recurring bills & configured obligations.
  const upcomingObligationsPaise = upcoming.totalUpcomingPaise;
  const savingsTargetsPaise = goalsData.totals.totalMonthlyGoalCommitmentPaise;

  // Committed monthly goal targets not already covered in expenses
  const otherCommittedExpensesPaise = savingsTargetsPaise;

  const categoryBudget = input.category
    ? budgetsData.budgets?.find(
        (b) => b.category.toLowerCase() === input.category.trim().toLowerCase(),
      )
    : null;

  const budgetImpact = categoryBudget
    ? {
        category: categoryBudget.category,
        remainingBeforePaise: categoryBudget.remainingBudgetPaise,
        remainingAfterPaise: categoryBudget.remainingBudgetPaise - pricePaise,
        wouldExceedBudget: categoryBudget.remainingBudgetPaise - pricePaise < 0,
      }
    : budgetsData.totals
      ? {
          category: 'Total Monthly Budget',
          remainingBeforePaise: budgetsData.totals.totalRemainingPaise,
          remainingAfterPaise: budgetsData.totals.totalRemainingPaise - pricePaise,
          wouldExceedBudget: budgetsData.totals.totalRemainingPaise - pricePaise < 0,
        }
      : {
          category: input.category || null,
          note: 'No configured budgets exist for this period.',
        };

  // Evaluate upfront vs EMI
  if (paymentMethod === 'upfront') {
    const hasCashBasis = effectiveCashPaise !== null;
    const eligibleAvailableCashPaise = hasCashBasis
      ? effectiveCashPaise + estimatedFutureSurplusUntilPurchasePaise
      : null;

    const availableForPurchasePaise =
      eligibleAvailableCashPaise !== null
        ? eligibleAvailableCashPaise -
          upcomingObligationsPaise -
          protectedReservesPaise -
          otherCommittedExpensesPaise
        : null;

    const remainingCashAfterPurchasePaise =
      availableForPurchasePaise !== null ? availableForPurchasePaise - pricePaise : null;

    const safetyCushionPaise = Math.max(500000, Math.round(avgMonthlyExpensePaise * 0.5));

    let verdict = 'Insufficient information';
    let summary;

    if (!hasCashBasis) {
      verdict = 'Insufficient information';
      summary = `Cannot check upfront affordability for ${itemName} (${formatINR(pricePaise)}) yet because no transactions or bank statement balances are available.`;
    } else if (availableForPurchasePaise < pricePaise) {
      verdict = 'Not currently affordable';
      const shortfall = pricePaise - availableForPurchasePaise;
      summary = `${itemName} (${formatINR(pricePaise)}) is not currently affordable upfront. After subtracting upcoming obligations (${formatINR(upcomingObligationsPaise)}), protected reserves (${formatINR(protectedReservesPaise)}), and goal commitments (${formatINR(otherCommittedExpensesPaise)}), ${formatINR(Math.max(0, availableForPurchasePaise))} is available for purchase (shortfall of ${formatINR(shortfall)}).`;
    } else if (
      remainingCashAfterPurchasePaise < safetyCushionPaise ||
      (budgetImpact.wouldExceedBudget && categoryBudget)
    ) {
      verdict = 'Affordable with caution';
      summary = `${itemName} (${formatINR(pricePaise)}) fits within available cash (${formatINR(availableForPurchasePaise)}), leaving ${formatINR(remainingCashAfterPurchasePaise)} remaining, which leaves a thin buffer relative to monthly spending or exceeds your ${budgetImpact.category} budget.`;
    } else {
      verdict = 'Comfortable';
      summary = `Yes — ${itemName} (${formatINR(pricePaise)}) is comfortably affordable on ${purchaseDate}. Available cash after obligations and reserves is ${formatINR(availableForPurchasePaise)}, leaving ${formatINR(remainingCashAfterPurchasePaise)} after purchase.`;
    }

    const monthsForGoalDelay =
      estimatedMonthlySurplusPaise > 0
        ? Math.round((pricePaise / estimatedMonthlySurplusPaise) * 10) / 10
        : null;

    const alternativeScenarios = [];
    if (verdict !== 'Comfortable' && estimatedMonthlySurplusPaise > 0 && !isFutureMonth) {
      const waitMonths = hasCashBasis && availableForPurchasePaise < pricePaise
        ? Math.ceil((pricePaise - availableForPurchasePaise) / estimatedMonthlySurplusPaise)
        : 1;
      alternativeScenarios.push({
        label: `Wait ${waitMonths} month(s)`,
        description: `Waiting ${waitMonths} month(s) adds ~${formatINR(estimatedMonthlySurplusPaise * waitMonths)} from projected net surplus.`,
      });
    }
    const sampleEmi = computeReducingBalanceEmiPaise(pricePaise, 14, 12);
    alternativeScenarios.push({
      label: '12-month EMI comparison (estimated 14% p.a.)',
      description: `Approx. ${formatINR(sampleEmi.monthlyEmiPaise)}/mo for 12 months (total ${formatINR(sampleEmi.totalRepaymentPaise)}).`,
    });

    return {
      verdict,
      summary,
      paymentMethod: 'upfront',
      itemName,
      pricePaise,
      priceFormatted: formatINR(pricePaise),
      purchaseDate,
      breakdown: {
        availableBankBalancePaise: balances.availableBankBalancePaise,
        effectiveCashPaise,
        balanceSource,
        ledgerBalancePaise: balances.ledgerBalancePaise,
        estimatedFutureIncomePaise,
        estimatedFutureSurplusAddedPaise: estimatedFutureSurplusUntilPurchasePaise,
        eligibleAvailableCashPaise,
        upcomingObligationsPaise,
        protectedReservesPaise,
        savingsTargetsPaise,
        otherCommittedExpensesPaise,
        availableForPurchasePaise,
        remainingCashAfterPurchasePaise,
      },
      budgetImpact,
      savingsGoalImpact:
        goalsData.goalsConfigured
          ? {
              activeGoalsCount: goalsData.goals.length,
              estimatedGoalDelayMonths: monthsForGoalDelay,
              note:
                monthsForGoalDelay !== null
                  ? `Diverting ${formatINR(pricePaise)} represents ~${monthsForGoalDelay} month(s) of average net surplus toward goals.`
                  : 'Goal delay cannot be calculated without positive monthly surplus.',
            }
          : { activeGoalsCount: 0, note: 'No active savings goals configured.' },
      obligationImpact: {
        upcomingObligationsPaise,
        existingMonthlyEmiPaise: recurringData.totalMonthlyEmiPaise,
        obligationsCovered:
          hasCashBasis && effectiveCashPaise - pricePaise >= upcomingObligationsPaise,
      },
      assumptions,
      missingInformation,
      alternativeScenarios,
    };
  }

  // EMI evaluation
  const tenureMonths = Math.max(1, Math.round(Number(input.emiTenureMonths) || 12));
  const rateKnown = Number.isFinite(input.annualInterestRatePct) && input.annualInterestRatePct >= 0;
  const annualInterestRatePct = rateKnown ? Number(input.annualInterestRatePct) : 14;
  const processingFeePaise =
    Number.isFinite(input.processingFeeInr) && input.processingFeeInr >= 0
      ? Math.round(input.processingFeeInr * 100)
      : 0;
  const downPaymentPaise =
    Number.isFinite(input.downPaymentInr) && input.downPaymentInr >= 0
      ? Math.min(pricePaise, Math.round(input.downPaymentInr * 100))
      : 0;

  if (!rateKnown) {
    assumptions.push(
      'Interest rate not provided; EMI uses an illustrative 14% p.a. reducing balance estimate.',
    );
  }
  if (input.processingFeeInr == null) {
    assumptions.push('Processing fee assumed ₹0 unless lender charges apply.');
  }

  const principalPaise = Math.max(0, pricePaise - downPaymentPaise);
  const emiCalc = computeReducingBalanceEmiPaise(principalPaise, annualInterestRatePct, tenureMonths);
  const totalOutlayPaise = downPaymentPaise + emiCalc.totalRepaymentPaise + processingFeePaise;
  const existingEmiPaise = recurringData.totalMonthlyEmiPaise;
  const combinedMonthlyEmiPaise = existingEmiPaise + emiCalc.monthlyEmiPaise;
  const debtToIncomePct =
    reliableMonthlyIncome && avgMonthlyIncomePaise > 0
      ? Math.round((combinedMonthlyEmiPaise / avgMonthlyIncomePaise) * 1000) / 10
      : null;

  const postEmiMonthlySurplusPaise = reliableMonthlyIncome
    ? avgMonthlyIncomePaise - avgMonthlyExpensePaise - emiCalc.monthlyEmiPaise - savingsTargetsPaise
    : null;

  let verdict = 'Insufficient information';
  let summary;

  if (!reliableMonthlyIncome) {
    verdict = 'Insufficient information';
    summary = `Estimated EMI for ${itemName} (${formatINR(pricePaise)} over ${tenureMonths}m) is ${formatINR(emiCalc.monthlyEmiPaise)}/mo, but reliable monthly income data is missing to confirm affordability.`;
  } else if (postEmiMonthlySurplusPaise < 0 || (debtToIncomePct !== null && debtToIncomePct > 40)) {
    verdict = 'Not currently affordable';
    summary = `A ${formatINR(emiCalc.monthlyEmiPaise)}/mo EMI for ${tenureMonths} months is not currently affordable: post-EMI monthly surplus drops to ${formatINR(Math.abs(postEmiMonthlySurplusPaise))} (${postEmiMonthlySurplusPaise < 0 ? 'deficit' : `DTI ${debtToIncomePct}%`}).`;
  } else if (
    (debtToIncomePct !== null && debtToIncomePct > 30) ||
    postEmiMonthlySurplusPaise < Math.round(avgMonthlyIncomePaise * 0.1) ||
    (downPaymentPaise + processingFeePaise > 0 && balances.availableBankBalancePaise === null)
  ) {
    verdict = 'Affordable with caution';
    summary = `Estimated EMI is ${formatINR(emiCalc.monthlyEmiPaise)}/mo (${tenureMonths}m), leaving ${formatINR(postEmiMonthlySurplusPaise)}/mo monthly buffer${debtToIncomePct !== null ? ` and ${debtToIncomePct}% total debt-to-income` : ''}. Keep an eye on monthly discretionary spending.`;
  } else {
    verdict = 'Comfortable';
    summary = `Yes — a ${formatINR(emiCalc.monthlyEmiPaise)}/mo EMI over ${tenureMonths} months fits comfortably within your ${formatINR(avgMonthlyIncomePaise)}/mo income, leaving ${formatINR(postEmiMonthlySurplusPaise)}/mo surplus${debtToIncomePct !== null ? ` (${debtToIncomePct}% DTI)` : ''}.`;
  }

  return {
    verdict,
    summary,
    paymentMethod: 'emi',
    itemName,
    pricePaise,
    priceFormatted: formatINR(pricePaise),
    purchaseDate,
    breakdown: {
      availableBankBalancePaise: balances.availableBankBalancePaise,
      ledgerBalancePaise: balances.ledgerBalancePaise,
      estimatedFutureIncomePaise: avgMonthlyIncomePaise,
      upcomingObligationsPaise,
      protectedReservesPaise,
      savingsTargetsPaise,
      otherCommittedExpensesPaise,
      availableForPurchasePaise:
        balances.availableBankBalancePaise !== null
          ? balances.availableBankBalancePaise - upcomingObligationsPaise - protectedReservesPaise
          : null,
      remainingCashAfterPurchasePaise:
        balances.availableBankBalancePaise !== null
          ? balances.availableBankBalancePaise - downPaymentPaise - processingFeePaise
          : null,
    },
    emiDetails: {
      principalPaise,
      downPaymentPaise,
      tenureMonths,
      annualInterestRatePct,
      isEstimatedRate: !rateKnown,
      monthlyEmiPaise: emiCalc.monthlyEmiPaise,
      monthlyEmiFormatted: formatINR(emiCalc.monthlyEmiPaise),
      totalInterestPaise: emiCalc.totalInterestPaise,
      processingFeePaise,
      totalRepaymentPaise: totalOutlayPaise,
      existingMonthlyEmiPaise: existingEmiPaise,
      combinedMonthlyEmiPaise,
      debtToIncomePct,
      postEmiMonthlySurplusPaise,
    },
    budgetImpact,
    savingsGoalImpact: {
      activeGoalsCount: goalsData.goals.length,
      monthlyGoalCommitmentPaise: savingsTargetsPaise,
    },
    obligationImpact: {
      upcomingObligationsPaise,
      combinedMonthlyEmiPaise,
    },
    assumptions,
    missingInformation,
    alternativeScenarios: [
      {
        label: 'Longer 18-month tenure',
        description: `Reduces monthly EMI to ~${formatINR(computeReducingBalanceEmiPaise(principalPaise, annualInterestRatePct, 18).monthlyEmiPaise)}/mo at higher total interest.`,
      },
      {
        label: 'Shorter 6-month tenure',
        description: `Higher monthly EMI (~${formatINR(computeReducingBalanceEmiPaise(principalPaise, annualInterestRatePct, 6).monthlyEmiPaise)}/mo) with lower total interest cost.`,
      },
    ],
  };
}
