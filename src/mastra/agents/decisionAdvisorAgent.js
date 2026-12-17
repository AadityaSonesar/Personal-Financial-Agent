import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { assertAuthenticatedUserId } from '../../lib/auth.js';
import { REASONING_MODEL } from '../models.js';
import { getDecisionMemory } from '../storage.js';

const memory = getDecisionMemory();

export const decisionAdvisorAgent = new Agent({
  id: 'decision-advisor-agent',
  name: 'DecisionAdvisorAgent',
  model: REASONING_MODEL,
  ...(memory ? { memory } : {}),
  instructions: `You are LedgerMind's personal financial decision advisor (INR / ₹).
Rules:
- Recommend 3 concrete, actionable monthly savings or cashflow decisions grounded in the user's spending and budgets.
- Never repeat suggestions the user already dismissed.
- Never recommend buying/selling stocks, crypto, mutual funds, or executing payments/transfers.
- Keep titles concise (<80 chars) and reasons plain-language (<180 chars) citing verified ₹ amounts.`,
});

const decisionOutputSchema = z.object({
  decisions: z
    .array(
      z.object({
        title: z.string().min(5).max(100),
        impactInr: z.number().int().positive(),
        reason: z.string().min(10).max(220),
      }),
    )
    .min(1)
    .max(4),
});

function buildDeterministicDecisions({ metrics, budgets }) {
  const suggestions = [];
  const overOrWatch = (budgets || []).filter((b) => b.status === 'Over' || b.status === 'Watch');
  const topBudget = overOrWatch[0] || budgets?.[0];

  if (topBudget) {
    const cap = topBudget.overridePaise ?? topBudget.suggestedPaise;
    const excess = Math.max(20000, topBudget.spentPaise - cap, Math.round(topBudget.spentPaise * 0.15));
    const impactPaise = Math.max(10000, Math.round(excess / 10000) * 10000);
    suggestions.push({
      title: `Trim ${topBudget.category} spend by ₹${Math.round(impactPaise / 100).toLocaleString('en-IN')}/mo`,
      impactPaise,
      reason: `${topBudget.category} is ${topBudget.status.toLowerCase()} at ₹${Math.round(topBudget.spentPaise / 100).toLocaleString('en-IN')} vs ₹${Math.round(cap / 100).toLocaleString('en-IN')} target.`,
    });
  }

  const topLeak = metrics?.recurringLeaks?.[0];
  if (topLeak) {
    const impactPaise = Math.max(10000, Math.round(topLeak.monthlyEstimatePaise / 10000) * 10000);
    suggestions.push({
      title: `Audit recurring ${topLeak.merchant} charges`,
      impactPaise,
      reason: `Detected across ${topLeak.monthsSeen} month(s) at ~₹${Math.round(topLeak.monthlyEstimatePaise / 100).toLocaleString('en-IN')}/mo under ${topLeak.category}.`,
    });
  }

  const latestExpense = metrics?.latestSummary?.expensePaise ?? 0;
  if (latestExpense > 0) {
    const targetSave = Math.max(20000, Math.round((latestExpense * 0.1) / 10000) * 10000);
    suggestions.push({
      title: `Set aside ₹${Math.round(targetSave / 100).toLocaleString('en-IN')}/mo cashflow buffer`,
      impactPaise: targetSave,
      reason: `Reduces discretionary outflow by ~10% of your ₹${Math.round(latestExpense / 100).toLocaleString('en-IN')} monthly spend.`,
    });
  }

  return suggestions.slice(0, 3);
}

export async function runDecisionAdvisor({
  metrics,
  habit,
  budgets,
  pastDecisions = [],
  userId,
}) {
  const safeUserId = assertAuthenticatedUserId(userId);
  const fallback = buildDeterministicDecisions({ metrics, budgets });
  if (!metrics?.hasData) return [];

  const hasKey = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim().length > 0);
  if (!hasKey) return fallback;

  const payload = {
    month: metrics.latestMonth,
    headline: habit?.headline,
    budgets: (budgets || []).slice(0, 6).map((b) => ({
      category: b.category,
      spentInr: Math.round(b.spentPaise / 100),
      capInr: Math.round((b.overridePaise ?? b.suggestedPaise) / 100),
      status: b.status,
    })),
    recurringLeaks: (metrics.recurringLeaks || []).slice(0, 5).map((r) => ({
      merchant: r.merchant,
      category: r.category,
      monthlyEstimateInr: Math.round(r.monthlyEstimatePaise / 100),
    })),
    pastDecisions: pastDecisions
      .filter((d) => d.status === 'accepted' || d.status === 'dismissed')
      .slice(0, 10)
      .map((d) => ({ title: d.title, status: d.status })),
  };

  const generateOpts = {
    structuredOutput: { schema: decisionOutputSchema },
    ...(memory
      ? {
          memory: {
            resource: safeUserId,
            thread: `decisions-${safeUserId}`,
          },
        }
      : {}),
  };

  try {
    let response;
    try {
      response = await decisionAdvisorAgent.generate(
        `Recommend 3 concrete savings decisions for this month and return JSON:\n${JSON.stringify(payload)}`,
        generateOpts,
      );
    } catch (memErr) {
      if (generateOpts.memory) {
        console.warn('[DecisionAdvisorAgent] Memory call failed, retrying stateless:', memErr?.message || memErr);
        response = await decisionAdvisorAgent.generate(
          `Recommend 3 concrete savings decisions for this month and return JSON:\n${JSON.stringify(payload)}`,
          { structuredOutput: { schema: decisionOutputSchema } },
        );
      } else {
        throw memErr;
      }
    }

    const items = response?.object?.decisions;
    if (Array.isArray(items) && items.length > 0) {
      return items.slice(0, 3).map((d) => ({
        title: d.title.trim(),
        impactPaise: Math.max(10000, Math.round(d.impactInr * 100)),
        reason: d.reason.trim(),
      }));
    }
  } catch (err) {
    console.warn('[DecisionAdvisorAgent] Falling back to deterministic decisions:', err?.message || err);
  }

  return fallback;
}
