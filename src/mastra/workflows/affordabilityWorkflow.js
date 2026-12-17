import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { calculateAffordability } from '../../server/finance/affordabilityService.js';
import { assertUserId, getDefaultFinanceRepository } from '../../server/finance/repository.js';

const inputSchema = z.object({
  itemName: z.string().default('Purchase'),
  priceInr: z.number().positive(),
  paymentMethod: z.enum(['upfront', 'emi']).default('upfront'),
  purchaseDate: z.string().optional(),
  emiTenureMonths: z.number().int().positive().optional(),
  annualInterestRatePct: z.number().min(0).optional(),
  processingFeeInr: z.number().min(0).optional(),
  downPaymentInr: z.number().min(0).optional(),
  category: z.string().optional(),
  userMinimumReserveInr: z.number().min(0).optional(),
});

const evaluateStep = createStep({
  id: 'evaluate-affordability',
  inputSchema,
  outputSchema: z.any(),
  execute: async ({ inputData, requestContext }) => {
    const userId = assertUserId(requestContext?.get?.('userId'));
    const repo = requestContext?.get?.('financeRepo') || getDefaultFinanceRepository();
    return calculateAffordability(repo, userId, inputData);
  },
});

export const affordabilityWorkflow = createWorkflow({
  id: 'affordability-workflow',
  inputSchema,
  outputSchema: z.any(),
})
  .then(evaluateStep)
  .commit();
