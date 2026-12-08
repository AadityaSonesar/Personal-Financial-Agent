import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { computeBudgetStatus } from '../../server/finance/metrics.js';
import { REASONING_MODEL } from '../models.js';

export const budgetAgent = new Agent({
  id: 'budget-agent',
  name: 'BudgetAgent',
  model: REASONING_MODEL,
  instructions: `You are LedgerMind's budget calibration agent for personal finance (INR / ₹).
Rules:
- Suggest realistic monthly category caps (in integer INR) grounded in the user's actual history.
- Keep rationales concise (under 140 chars), referencing actual spending or averages.
- Never include PII or regulated investment advice.`,
});

const budgetOutputSchema = z.object({
  budgets: z.array(
    z.object({
      category: z.string().min(1).max(60),
      suggestedInr: z.number().int().positive(),
      rationale: z.string().min(5).max(180),
    }),
  ),
});

function buildDeterministicBudgets(metrics, existingOverrides = new Map()) {
  return (metrics?.categoryBreakdown || []).slice(0, 8).map((c) => {
    const overridePaise = existingOverrides.get(c.category) ?? null;
    const effectiveCap = overridePaise ?? c.suggestedCapPaise;
    return {
      category: c.category,
      spentPaise: c.latestMonthPaise,
      suggestedPaise: c.suggestedCapPaise,
      overridePaise,
      status: computeBudgetStatus(c.latestMonthPaise, effectiveCap),
      rationale: `Grounded in ₹${Math.round(c.avgMonthlyPaise / 100).toLocaleString('en-IN')}/mo avg (${c.sharePct}% of latest spend).`,
    };
  });
}

export async function runBudgetCalibration(metrics, existingOverrides = new Map()) {
  const baseline = buildDeterministicBudgets(metrics, existingOverrides);
  if (baseline.length === 0) return [];

  const hasKey = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 0);
  if (!hasKey) return baseline;

  const payload = {
    month: metrics.latestMonth,
    incomeInr: Math.round((metrics.latestSummary?.incomePaise ?? 0) / 100),
    expenseInr: Math.round((metrics.latestSummary?.expensePaise ?? 0) / 100),
    categories: baseline.map((b) => {
      const info = metrics.categoryBreakdown.find((c) => c.category === b.category);
      return {
        category: b.category,
        latestSpentInr: Math.round(b.spentPaise / 100),
        avgMonthlyInr: Math.round((info?.avgMonthlyPaise ?? b.spentPaise) / 100),
        baselineCapInr: Math.round(b.suggestedPaise / 100),
      };
    }),
  };

  try {
    const response = await budgetAgent.generate(
      `Calibrate monthly budgets for these categories and return JSON:\n${JSON.stringify(payload)}`,
      { structuredOutput: { schema: budgetOutputSchema } },
    );

    const llmList = response?.object?.budgets;
    if (Array.isArray(llmList) && llmList.length > 0) {
      const llmMap = new Map(llmList.map((item) => [item.category, item]));

      return baseline.map((b) => {
        const hit = llmMap.get(b.category);
        if (!hit) return b;

        const minPaise = Math.max(50000, Math.round(b.suggestedPaise * 0.5));
        const maxPaise = Math.max(minPaise, Math.round(b.suggestedPaise * 1.6));
        const rawPaise = Math.round(hit.suggestedInr * 100);
        const clamped = Math.max(minPaise, Math.min(maxPaise, rawPaise));
        const roundedPaise = Math.max(50000, Math.round(clamped / 10000) * 10000);
        const effectiveCap = b.overridePaise ?? roundedPaise;

        return {
          ...b,
          suggestedPaise: roundedPaise,
          status: computeBudgetStatus(b.spentPaise, effectiveCap),
          rationale: hit.rationale.trim(),
        };
      });
    }
  } catch (err) {
    console.warn('[BudgetAgent] Falling back to deterministic caps:', err?.message || err);
  }

  return baseline;
}
