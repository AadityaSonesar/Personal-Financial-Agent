import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { detectAnomalies, getSpendingSummary } from '../../server/finance/analyticsService.js';
import { getBudgetStatus } from '../../server/finance/budgetService.js';
import { assertUserId, getDefaultFinanceRepository } from '../../server/finance/repository.js';
import { comparePeriods } from '../../server/finance/transactionService.js';

const inputSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

const analyzeMonthStep = createStep({
  id: 'analyze-month',
  inputSchema,
  outputSchema: z.any(),
  execute: async ({ inputData, requestContext }) => {
    const userId = assertUserId(requestContext?.get?.('userId'));
    const repo = requestContext?.get?.('financeRepo') || getDefaultFinanceRepository();

    const [spending, budgets, comparison, anomalies] = await Promise.all([
      getSpendingSummary(repo, userId, { granularity: 'monthly' }),
      getBudgetStatus(repo, userId, { month: inputData.month }),
      comparePeriods(repo, userId),
      detectAnomalies(repo, userId),
    ]);

    return { spending, budgets, comparison, anomalies };
  },
});

export const monthlyAnalysisWorkflow = createWorkflow({
  id: 'monthly-analysis-workflow',
  inputSchema,
  outputSchema: z.any(),
})
  .then(analyzeMonthStep)
  .commit();
