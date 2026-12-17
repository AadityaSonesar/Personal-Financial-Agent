import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { generateFinancialForecast } from '../../server/finance/analyticsService.js';
import { getCashFlowSummary } from '../../server/finance/cashflowService.js';
import { getRecurringPayments } from '../../server/finance/recurringService.js';
import { assertUserId, getDefaultFinanceRepository } from '../../server/finance/repository.js';
import { getSavingsGoals } from '../../server/finance/savingsService.js';

const inputSchema = z.object({
  monthsAhead: z.number().int().min(1).max(12).optional().default(1),
});

const healthStep = createStep({
  id: 'compute-financial-health',
  inputSchema,
  outputSchema: z.any(),
  execute: async ({ inputData, requestContext }) => {
    const userId = assertUserId(requestContext?.get?.('userId'));
    const repo = requestContext?.get?.('financeRepo') || getDefaultFinanceRepository();

    const [cashFlow, recurring, goals, forecast] = await Promise.all([
      getCashFlowSummary(repo, userId),
      getRecurringPayments(repo, userId),
      getSavingsGoals(repo, userId),
      generateFinancialForecast(repo, userId, { monthsAhead: inputData.monthsAhead }),
    ]);

    return { cashFlow, recurring, goals, forecast };
  },
});

export const financialHealthWorkflow = createWorkflow({
  id: 'financial-health-workflow',
  inputSchema,
  outputSchema: z.any(),
})
  .then(healthStep)
  .commit();
