import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getCashFlowSummary, getUpcomingObligations } from '../../server/finance/cashflowService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const getCashFlowSummaryTool = createTool({
  id: 'getCashFlowSummary',
  description:
    'Compute deterministic income, consumption expenses, net cash flow, savings rate, recurring salary/credits, monthly trends, and estimated month-end balance (excluding internal transfers & refunds from earned income).',
  inputSchema: z.object({
    month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getCashFlowSummary(repo, userId, inputData);
  },
});

export const getUpcomingObligationsTool = createTool({
  id: 'getUpcomingObligations',
  description:
    'Retrieve upcoming unpaid obligations, bills, rent, and recurring payments expected within the given horizon without double-counting.',
  inputSchema: z.object({
    horizonDays: z.number().int().min(1).max(180).optional().default(30),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getUpcomingObligations(repo, userId, inputData);
  },
});
