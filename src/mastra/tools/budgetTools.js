import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getBudgetStatus } from '../../server/finance/budgetService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const getBudgetStatusTool = createTool({
  id: 'getBudgetStatus',
  description:
    'Retrieve monthly or category budget targets, actual spending, remaining budget, utilization percentage, exceeded/approaching alerts, pace projection, and distinction between user-configured overrides and AI-recommended caps.',
  inputSchema: z.object({
    month: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional()
      .describe('Optional YYYY-MM month; defaults to latest active month.'),
    category: z.string().optional().describe('Optional category name such as Groceries or Food delivery.'),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getBudgetStatus(repo, userId, inputData);
  },
});
