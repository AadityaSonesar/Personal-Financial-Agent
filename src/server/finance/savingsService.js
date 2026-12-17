import { getCashFlowSummary } from './cashflowService.js';
import { addDaysIso, formatINR, formatMonthLabel, getMonthKey } from './formatters.js';

function monthsBetweenMonthKeys(startYm, endYm) {
  const [sy, sm] = startYm.split('-').map(Number);
  const [ey, em] = endYm.split('-').map(Number);
  return Math.max(0, (ey - sy) * 12 + (em - sm));
}

export async function getSavingsGoals(repo, userId, params = {}) {
  const [goals, cashFlow] = await Promise.all([
    repo.getSavingsGoals(userId),
    getCashFlowSummary(repo, userId),
  ]);

  const inferredMonthlySurplusPaise = cashFlow?.hasData
    ? Math.max(0, cashFlow.avgMonthlyIncomePaise - cashFlow.avgMonthlyExpensePaise)
    : 0;
  const latestMonthInferredSavingsPaise = cashFlow?.hasData ? cashFlow.netCashFlowPaise : 0;

  const currentMonth = cashFlow?.monthlyTrend?.length
    ? cashFlow.monthlyTrend[cashFlow.monthlyTrend.length - 1].month
    : new Date().toISOString().slice(0, 7);

  const enrichedGoals = goals.map((g) => {
    const targetPaise = Math.round(Number(g.targetPaise) || 0);
    const savedPaise = Math.round(Number(g.savedPaise) || 0);
    const remainingPaise = Math.max(0, targetPaise - savedPaise);
    const progressPct =
      targetPaise > 0 ? Math.min(100, Math.round((savedPaise / targetPaise) * 1000) / 10) : 0;

    const plannedMonthlyPaise =
      g.monthlyContributionPaise != null
        ? Math.round(Number(g.monthlyContributionPaise))
        : inferredMonthlySurplusPaise > 0
          ? Math.round(inferredMonthlySurplusPaise * 0.5)
          : 0;

    const targetMonth = g.targetDate ? getMonthKey(g.targetDate) : null;
    const monthsUntilTarget = targetMonth ? Math.max(1, monthsBetweenMonthKeys(currentMonth, targetMonth)) : null;

    const requiredMonthlyContributionPaise =
      monthsUntilTarget && remainingPaise > 0 ? Math.ceil(remainingPaise / monthsUntilTarget) : null;

    const estimatedMonthsToGoal =
      remainingPaise === 0
        ? 0
        : plannedMonthlyPaise > 0
          ? Math.ceil(remainingPaise / plannedMonthlyPaise)
          : null;

    let estimatedCompletionMonth = null;
    if (estimatedMonthsToGoal !== null) {
      const [cy, cm] = currentMonth.split('-').map(Number);
      const dt = new Date(Date.UTC(cy, (cm || 1) - 1 + estimatedMonthsToGoal, 1));
      estimatedCompletionMonth = formatMonthLabel(dt.toISOString().slice(0, 7));
    }

    const simulatedDelayMonths =
      params.simulatePurchaseInr && plannedMonthlyPaise > 0
        ? Math.ceil(Math.round(params.simulatePurchaseInr * 100) / plannedMonthlyPaise)
        : null;

    return {
      id: String(g.id),
      name: g.name,
      priority: g.priority || 'medium',
      status: g.status || 'active',
      targetPaise,
      targetFormatted: formatINR(targetPaise),
      savedPaise,
      savedFormatted: formatINR(savedPaise),
      remainingPaise,
      remainingFormatted: formatINR(remainingPaise),
      progressPct,
      monthlyContributionPaise: g.monthlyContributionPaise ?? null,
      plannedMonthlyFormatted: plannedMonthlyPaise > 0 ? formatINR(plannedMonthlyPaise) : null,
      targetDate: g.targetDate || null,
      requiredMonthlyContributionPaise,
      requiredMonthlyFormatted:
        requiredMonthlyContributionPaise !== null ? formatINR(requiredMonthlyContributionPaise) : null,
      estimatedMonthsToGoal,
      estimatedCompletionMonth,
      simulatedPurchaseDelayMonths: simulatedDelayMonths,
    };
  });

  // Optional ad-hoc goal simulation: "Can I reach ₹1 lakh by December?"
  let simulation = null;
  if (Number.isFinite(params.simulateTargetInr) && params.simulateTargetInr > 0) {
    const simTargetPaise = Math.round(params.simulateTargetInr * 100);
    const simMonth = params.simulateTargetDate
      ? getMonthKey(params.simulateTargetDate)
      : `${currentMonth.slice(0, 4)}-12`;
    const monthsLeft = Math.max(1, monthsBetweenMonthKeys(currentMonth, simMonth) || 1);
    const requiredPerMonthPaise = Math.ceil(simTargetPaise / monthsLeft);
    const feasibleFromSurplus = inferredMonthlySurplusPaise >= requiredPerMonthPaise;

    simulation = {
      targetPaise: simTargetPaise,
      targetFormatted: formatINR(simTargetPaise),
      targetMonth: formatMonthLabel(simMonth),
      monthsRemaining: monthsLeft,
      requiredMonthlyPaise: requiredPerMonthPaise,
      requiredMonthlyFormatted: formatINR(requiredPerMonthPaise),
      observedMonthlySurplusPaise: inferredMonthlySurplusPaise,
      observedMonthlySurplusFormatted: formatINR(inferredMonthlySurplusPaise),
      achievableOnObservedSurplus: feasibleFromSurplus,
      shortfallPerMonthPaise: Math.max(0, requiredPerMonthPaise - inferredMonthlySurplusPaise),
    };
  }

  const totalGoalTargetPaise = enrichedGoals.reduce((s, g) => s + g.targetPaise, 0);
  const totalGoalSavedPaise = enrichedGoals.reduce((s, g) => s + g.savedPaise, 0);
  const totalMonthlyGoalCommitmentPaise = enrichedGoals.reduce(
    (s, g) => s + (g.monthlyContributionPaise ?? g.requiredMonthlyContributionPaise ?? 0),
    0,
  );

  return {
    goalsConfigured: enrichedGoals.length > 0,
    goals: enrichedGoals,
    totals: {
      totalGoalTargetPaise,
      totalGoalTargetFormatted: formatINR(totalGoalTargetPaise),
      totalGoalSavedPaise,
      totalGoalSavedFormatted: formatINR(totalGoalSavedPaise),
      totalMonthlyGoalCommitmentPaise,
      totalMonthlyGoalCommitmentFormatted: formatINR(totalMonthlyGoalCommitmentPaise),
    },
    inferredMonthlySavings: {
      latestMonthNetPaise: latestMonthInferredSavingsPaise,
      latestMonthNetFormatted: formatINR(Math.abs(latestMonthInferredSavingsPaise)),
      latestPeriodLabel: cashFlow?.periodLabel || null,
      avgMonthlySurplusPaise: inferredMonthlySurplusPaise,
      avgMonthlySurplusFormatted: formatINR(inferredMonthlySurplusPaise),
      note: 'Inferred monthly savings equals earned income minus consumption expenses for that period, distinct from tracked cash allocated to goal accounts.',
    },
    simulation,
    horizonAnchorDate: addDaysIso(currentMonth + '-01', 0),
  };
}
