import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { calculateAffordability } from '../../server/finance/affordabilityService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const calculateAffordabilityTool = createTool({
  id: 'calculateAffordability',
  description:
    'Deterministically evaluate whether a user can afford an upfront purchase or EMI, accounting for available bank balance, protected reserves, upcoming obligations, budgets, savings goals, and purchase date.',
  inputSchema: z.object({
    itemName: z.string().min(1).max(120).default('Purchase'),
    priceInr: z.number().positive(),
    paymentMethod: z.enum(['upfront', 'emi']).optional().default('upfront'),
    purchaseDate: z.string().optional(),
    emiTenureMonths: z.number().int().min(1).max(120).optional(),
    annualInterestRatePct: z.number().min(0).max(60).optional(),
    processingFeeInr: z.number().min(0).optional(),
    downPaymentInr: z.number().min(0).optional(),
    category: z.string().optional(),
    userMinimumReserveInr: z.number().min(0).optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return calculateAffordability(repo, userId, inputData);
  },
});
