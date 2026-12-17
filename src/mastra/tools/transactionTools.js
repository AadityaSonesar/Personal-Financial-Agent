import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import {
  comparePeriods,
  getTransactionDetails,
  searchTransactions,
} from '../../server/finance/transactionService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const searchTransactionsTool = createTool({
  id: 'searchTransactions',
  description:
    'Search and filter the authenticated user transactions by merchant, category, keyword, date range, relative period, amount range, debit/credit type, payment method (UPI, ATM, NEFT, IMPS, RTGS, Card, Auto-Debit), reference, sort order, and page.',
  inputSchema: z.object({
    transactionId: z.string().optional(),
    merchant: z.string().optional(),
    category: z.string().optional(),
    minAmountInr: z.number().nonnegative().optional(),
    maxAmountInr: z.number().nonnegative().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    relativePeriod: z
      .enum([
        'today',
        'this_week',
        'last_week',
        'this_month',
        'last_month',
        'this_year',
        'last_7_days',
        'last_30_days',
        'last_90_days',
      ])
      .optional(),
    type: z.enum(['all', 'debit', 'credit']).optional().default('all'),
    paymentMode: z
      .enum(['UPI', 'ATM', 'NEFT', 'IMPS', 'RTGS', 'Card', 'Auto-Debit', 'Bank Transfer'])
      .optional(),
    reference: z.string().optional(),
    keyword: z.string().optional(),
    sort: z.enum(['newest', 'oldest', 'amount_desc', 'amount_asc']).optional().default('newest'),
    page: z.number().int().positive().optional().default(1),
    limit: z.number().int().min(1).max(50).optional().default(20),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return searchTransactions(repo, userId, inputData);
  },
});

export const getTransactionDetailsTool = createTool({
  id: 'getTransactionDetails',
  description: 'Retrieve exact details for a single transaction ID belonging to the authenticated user.',
  inputSchema: z.object({
    transactionId: z.string().min(1),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getTransactionDetails(repo, userId, inputData);
  },
});

export const comparePeriodsTool = createTool({
  id: 'comparePeriods',
  description:
    'Compare spending, income, net cash flow, and category-level changes between two date ranges (defaults to latest active month vs previous month).',
  inputSchema: z.object({
    periodA: z
      .object({
        label: z.string().optional(),
        startDate: z.string(),
        endDate: z.string(),
      })
      .optional(),
    periodB: z
      .object({
        label: z.string().optional(),
        startDate: z.string(),
        endDate: z.string(),
      })
      .optional(),
    category: z.string().optional(),
    merchant: z.string().optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return comparePeriods(repo, userId, inputData);
  },
});
