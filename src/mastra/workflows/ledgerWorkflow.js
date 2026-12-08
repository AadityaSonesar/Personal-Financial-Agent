import { createStep, createWorkflow } from '@mastra/core/workflows';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.js';
import { budgets, decisions, transactions } from '../../db/schema.js';
import { DEFAULT_USER_ID } from '../../lib/auth.js';
import { computeFinancialMetrics } from '../../server/finance/metrics.js';
import { runBudgetCalibration } from '../agents/budgetAgent.js';
import { runDecisionAdvisor } from '../agents/decisionAdvisorAgent.js';
import { runHabitAnalysis } from '../agents/habitAnalystAgent.js';
import { runComplianceGuardrail } from '../guardrail.js';

const insightSchema = z.object({
  title: z.string(),
  detail: z.string(),
  tone: z.enum(['positive', 'warning', 'neutral']),
});

const habitSchema = z.object({
  headline: z.string(),
  insights: z.array(insightSchema),
});

const budgetItemSchema = z.object({
  category: z.string(),
  spentPaise: z.number(),
  suggestedPaise: z.number(),
  overridePaise: z.number().nullable(),
  status: z.enum(['On track', 'Watch', 'Over']),
  rationale: z.string(),
});

const decisionItemSchema = z.object({
  title: z.string(),
  impactPaise: z.number(),
  reason: z.string(),
});

const workflowInputSchema = z.object({
  userId: z.string().default(DEFAULT_USER_ID),
});

const metricsOutputSchema = z.object({
  userId: z.string(),
  metrics: z.any(),
  existingOverrides: z.array(z.tuple([z.string(), z.number().nullable()])),
  pastDecisions: z.array(z.any()),
});

const agentsOutputSchema = z.object({
  userId: z.string(),
  metrics: z.any(),
  habit: habitSchema,
  budgets: z.array(budgetItemSchema),
  decisions: z.array(decisionItemSchema),
});

const guardrailOutputSchema = z.object({
  userId: z.string(),
  metrics: z.any(),
  passed: z.boolean(),
  warnings: z.array(z.string()),
  piiStrippedCount: z.number(),
  habit: habitSchema,
  budgets: z.array(budgetItemSchema),
  decisions: z.array(decisionItemSchema),
});

const finalOutputSchema = z.object({
  hasData: z.boolean(),
  latestMonth: z.string().nullable(),
  habit: habitSchema,
  budgets: z.array(z.any()),
  decisions: z.array(z.any()),
  guardrail: z.object({
    passed: z.boolean(),
    warnings: z.array(z.string()),
    piiStrippedCount: z.number(),
  }),
});

const computeMetricsStep = createStep({
  id: 'compute-metrics',
  inputSchema: workflowInputSchema,
  outputSchema: metricsOutputSchema,
  execute: async ({ inputData }) => {
    const userId = inputData.userId || DEFAULT_USER_ID;

    const [txRows, existingBudgets, pastDecisions] = await Promise.all([
      db
        .select({
          id: transactions.id,
          date: transactions.date,
          amountPaise: transactions.amountPaise,
          type: transactions.type,
          category: transactions.category,
          merchant: transactions.merchant,
          isRecurring: transactions.isRecurring,
        })
        .from(transactions)
        .where(eq(transactions.userId, userId)),
      db
        .select({
          month: budgets.month,
          category: budgets.category,
          overridePaise: budgets.overridePaise,
        })
        .from(budgets)
        .where(eq(budgets.userId, userId)),
      db
        .select({
          id: decisions.id,
          month: decisions.month,
          title: decisions.title,
          impactPaise: decisions.impactPaise,
          reason: decisions.reason,
          status: decisions.status,
        })
        .from(decisions)
        .where(eq(decisions.userId, userId))
        .orderBy(desc(decisions.createdAt)),
    ]);

    const metrics = computeFinancialMetrics(txRows);
    const existingOverrides = existingBudgets
      .filter((b) => b.month === metrics.latestMonth && b.overridePaise !== null)
      .map((b) => [b.category, b.overridePaise]);

    return {
      userId,
      metrics,
      existingOverrides,
      pastDecisions,
    };
  },
});

const runReasoningAgentsStep = createStep({
  id: 'run-reasoning-agents',
  inputSchema: metricsOutputSchema,
  outputSchema: agentsOutputSchema,
  execute: async ({ inputData }) => {
    const { userId, metrics, existingOverrides, pastDecisions } = inputData;
    if (!metrics?.hasData) {
      return {
        userId,
        metrics,
        habit: {
          headline: 'Import transactions to unlock spending habit analysis.',
          insights: [],
        },
        budgets: [],
        decisions: [],
      };
    }

    const overrideMap = new Map(existingOverrides);
    const [habit, calibratedBudgets] = await Promise.all([
      runHabitAnalysis(metrics),
      runBudgetCalibration(metrics, overrideMap),
    ]);

    const advisedDecisions = await runDecisionAdvisor({
      metrics,
      habit,
      budgets: calibratedBudgets,
      pastDecisions,
      userId,
    });

    return {
      userId,
      metrics,
      habit: { headline: habit.headline, insights: habit.insights },
      budgets: calibratedBudgets,
      decisions: advisedDecisions,
    };
  },
});

const complianceGuardrailStep = createStep({
  id: 'compliance-guardrail',
  inputSchema: agentsOutputSchema,
  outputSchema: guardrailOutputSchema,
  execute: async ({ inputData }) => {
    const { userId, metrics, habit, budgets: rawBudgets, decisions: rawDecisions } = inputData;
    if (!metrics?.hasData) {
      return {
        userId,
        metrics,
        passed: true,
        warnings: [],
        piiStrippedCount: 0,
        habit,
        budgets: [],
        decisions: [],
      };
    }

    const checked = runComplianceGuardrail({
      metrics,
      habit,
      budgets: rawBudgets,
      decisions: rawDecisions,
    });

    return {
      userId,
      metrics,
      ...checked,
    };
  },
});

const persistResultsStep = createStep({
  id: 'persist-results',
  inputSchema: guardrailOutputSchema,
  outputSchema: finalOutputSchema,
  execute: async ({ inputData }) => {
    const { userId, metrics, passed, warnings, piiStrippedCount, habit, budgets: safeBudgets, decisions: safeDecisions } = inputData;
    const latestMonth = metrics?.latestMonth ?? null;

    if (!metrics?.hasData || !latestMonth) {
      return {
        hasData: false,
        latestMonth: null,
        habit,
        budgets: [],
        decisions: [],
        guardrail: { passed, warnings, piiStrippedCount },
      };
    }

    for (const b of safeBudgets) {
      await db
        .insert(budgets)
        .values({
          userId,
          month: latestMonth,
          category: b.category,
          suggestedPaise: b.suggestedPaise,
          overridePaise: b.overridePaise,
          rationale: b.rationale,
        })
        .onConflictDoUpdate({
          target: [budgets.userId, budgets.month, budgets.category],
          set: {
            suggestedPaise: b.suggestedPaise,
            rationale: b.rationale,
          },
        });
    }

    // Replace only pending decisions for latestMonth; preserve accepted/dismissed history
    await db
      .delete(decisions)
      .where(
        and(
          eq(decisions.userId, userId),
          eq(decisions.month, latestMonth),
          eq(decisions.status, 'pending'),
        ),
      );

    if (safeDecisions.length > 0) {
      await db.insert(decisions).values(
        safeDecisions.map((d) => ({
          userId,
          month: latestMonth,
          title: d.title,
          impactPaise: d.impactPaise,
          reason: d.reason,
          status: 'pending',
        })),
      );
    }

    const [persistedBudgets, persistedDecisions] = await Promise.all([
      db
        .select()
        .from(budgets)
        .where(and(eq(budgets.userId, userId), eq(budgets.month, latestMonth))),
      db
        .select()
        .from(decisions)
        .where(and(eq(decisions.userId, userId), eq(decisions.month, latestMonth)))
        .orderBy(desc(decisions.createdAt)),
    ]);

    return {
      hasData: true,
      latestMonth,
      habit,
      budgets: persistedBudgets,
      decisions: persistedDecisions,
      guardrail: {
        passed,
        warnings,
        piiStrippedCount,
      },
    };
  },
});

export const ledgerWorkflow = createWorkflow({
  id: 'ledger-workflow',
  inputSchema: workflowInputSchema,
  outputSchema: finalOutputSchema,
})
  .then(computeMetricsStep)
  .then(runReasoningAgentsStep)
  .then(complianceGuardrailStep)
  .then(persistResultsStep)
  .commit();
