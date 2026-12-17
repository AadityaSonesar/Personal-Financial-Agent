import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getSavingsGoals } from '../../server/finance/savingsService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const getSavingsGoalsTool = createTool({
  id: 'getSavingsGoals',
  description:
    'Retrieve savings goals, progress, required monthly contributions, estimated completion dates, optional target/date simulation, and inferred monthly savings.',
  inputSchema: z.object({
    simulateTargetInr: z.number().positive().optional(),
    simulateTargetDate: z.string().optional(),
    simulatePurchaseInr: z.number().positive().optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getSavingsGoals(repo, userId, inputData);
  },
});
