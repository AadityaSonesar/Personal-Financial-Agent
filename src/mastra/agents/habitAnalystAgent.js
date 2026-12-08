import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { buildDeterministicHabits } from '../../server/finance/metrics.js';
import { REASONING_MODEL } from '../models.js';

export const habitAnalystAgent = new Agent({
  id: 'habit-analyst-agent',
  name: 'HabitAnalystAgent',
  model: REASONING_MODEL,
  instructions: `You are LedgerMind's spending habit analyst for personal finance (INR / ₹).
Rules:
- Cite ONLY exact ₹ and % numbers present in the metrics JSON provided. Never invent figures.
- Never include PII (names, phone numbers, account numbers, UPI IDs).
- Keep the headline under 140 characters and produce 3 to 4 concise, actionable insights.
- Never give regulated stock/crypto/mutual-fund investment advice or suggest executing payments.`,
});

const habitOutputSchema = z.object({
  headline: z.string().min(10).max(200),
  insights: z
    .array(
      z.object({
        title: z.string().min(3).max(90),
        detail: z.string().min(5).max(220),
        tone: z.enum(['positive', 'warning', 'neutral']),
      }),
    )
    .min(2)
    .max(5),
});

export async function runHabitAnalysis(metrics) {
  const fallback = buildDeterministicHabits(metrics);
  if (!metrics?.hasData) return fallback;

  const hasKey = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 0);
  if (!hasKey) return fallback;

  const summaryPayload = {
    latestMonth: metrics.latestMonth,
    latestSummary: {
      incomeInr: Math.round((metrics.latestSummary?.incomePaise ?? 0) / 100),
      expenseInr: Math.round((metrics.latestSummary?.expensePaise ?? 0) / 100),
      netInr: Math.round((metrics.latestSummary?.netPaise ?? 0) / 100),
      savingsRatePct: metrics.latestSummary?.savingsRatePct ?? 0,
      healthScore: metrics.latestSummary?.healthScore ?? 50,
    },
    expenseDeltaPct: metrics.expenseDeltaPct,
    incomeDeltaPct: metrics.incomeDeltaPct,
    topCategories: (metrics.categoryBreakdown || []).slice(0, 5).map((c) => ({
      category: c.category,
      latestInr: Math.round(c.latestMonthPaise / 100),
      avgInr: Math.round(c.avgMonthlyPaise / 100),
      sharePct: c.sharePct,
    })),
    recurringLeaks: (metrics.recurringLeaks || []).slice(0, 4).map((r) => ({
      merchant: r.merchant,
      category: r.category,
      monthlyEstimateInr: Math.round(r.monthlyEstimatePaise / 100),
      monthsSeen: r.monthsSeen,
    })),
  };

  try {
    const response = await habitAnalystAgent.generate(
      `Analyze these verified personal finance metrics and return JSON:\n${JSON.stringify(summaryPayload)}`,
      { structuredOutput: { schema: habitOutputSchema } },
    );

    const obj = response?.object;
    if (obj?.headline && Array.isArray(obj.insights) && obj.insights.length > 0) {
      return {
        headline: obj.headline.trim(),
        insights: obj.insights.slice(0, 4).map((i) => ({
          title: i.title.trim(),
          detail: i.detail.trim(),
          tone: i.tone,
        })),
        usedLlm: true,
      };
    }
  } catch (err) {
    console.warn('[HabitAnalystAgent] Falling back to deterministic habits:', err?.message || err);
  }

  return fallback;
}
