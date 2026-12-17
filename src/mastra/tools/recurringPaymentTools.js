import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getRecurringPayments } from '../../server/finance/recurringService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const getRecurringPaymentsTool = createTool({
  id: 'getRecurringPayments',
  description:
    'Detect recurring subscriptions, utilities, rent, EMIs/loans, and repeated transfers with cadence, confidence, monthly estimate, and supporting transactions.',
  inputSchema: z.object({
    includeTransfers: z.boolean().optional().default(false),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getRecurringPayments(repo, userId, inputData);
  },
});
