import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import {
  detectAnomalies,
  generateFinancialForecast,
  getSpendingSummary,
} from '../../server/finance/analyticsService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const getSpendingSummaryTool = createTool({
  id: 'getSpendingSummary',
  description:
    'Analyze spending and income across daily, weekly, monthly, or annual granularities with category, merchant, payment method breakdowns, average transaction/daily spend, highest/lowest transaction, and trends.',
  inputSchema: z.object({
    granularity: z.enum(['daily', 'weekly', 'monthly', 'annual']).optional().default('monthly'),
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
    category: z.string().optional(),
    merchant: z.string().optional(),
    paymentMode: z
      .enum(['UPI', 'ATM', 'NEFT', 'IMPS', 'RTGS', 'Card', 'Auto-Debit', 'Bank Transfer'])
      .optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getSpendingSummary(repo, userId, inputData);
  },
});

export const detectAnomaliesTool = createTool({
  id: 'detectAnomalies',
  description:
    'Detect statistically unusual large transactions, duplicate-looking charges, or sudden category spending spikes (flagged as unusual for review, never confirmed fraud).',
  inputSchema: z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    largeThresholdInr: z.number().positive().optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return detectAnomalies(repo, userId, inputData);
  },
});

export const generateFinancialForecastTool = createTool({
  id: 'generateFinancialForecast',
  description:
    'Generate an explainable statistical forecast for monthly spending, income, recurring obligations, and net savings based on historical averages.',
  inputSchema: z.object({
    monthsAhead: z.number().int().min(1).max(12).optional().default(1),
    extraExpenseInr: z.number().min(0).optional().default(0),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return generateFinancialForecast(repo, userId, inputData);
  },
});
