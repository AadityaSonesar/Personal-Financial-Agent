import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getAccountBalances, getFinancialProfile } from '../../server/finance/cashflowService.js';
import { getToolRepo, requireToolUserId } from './toolContext.js';

export const getAccountBalancesTool = createTool({
  id: 'getAccountBalances',
  description:
    'Retrieve the authenticated user account balances (available bank balance, ledger balance, protected reserve, monthly income estimate) and report explicitly which balances are configured or missing.',
  inputSchema: z.object({}),
  execute: async (_inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getAccountBalances(repo, userId);
  },
});

export const updateFinancialProfileTool = createTool({
  id: 'updateFinancialProfile',
  description:
    'Save or update the authenticated user real account balances (available bank balance, ledger balance, protected minimum emergency reserve, or monthly income estimate) in INR when explicitly provided by the user.',
  inputSchema: z.object({
    availableBankBalanceInr: z.number().min(0).optional(),
    ledgerBalanceInr: z.number().min(0).optional(),
    protectedReserveInr: z.number().min(0).optional(),
    monthlyIncomeEstimateInr: z.number().min(0).optional(),
  }),
  execute: async (inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    const patch = {};
    if (inputData.availableBankBalanceInr !== undefined) {
      patch.availableCashPaise = Math.round(inputData.availableBankBalanceInr * 100);
    }
    if (inputData.ledgerBalanceInr !== undefined) {
      patch.ledgerBalancePaise = Math.round(inputData.ledgerBalanceInr * 100);
    }
    if (inputData.protectedReserveInr !== undefined) {
      patch.protectedReservePaise = Math.round(inputData.protectedReserveInr * 100);
    }
    if (inputData.monthlyIncomeEstimateInr !== undefined) {
      patch.monthlyIncomeEstimatePaise = Math.round(inputData.monthlyIncomeEstimateInr * 100);
    }
    await repo.upsertFinancialProfile(userId, patch);
    return getAccountBalances(repo, userId);
  },
});

export const getFinancialProfileTool = createTool({
  id: 'getFinancialProfile',
  description:
    'Retrieve an overview of the authenticated user profile: configured balances, reserve, active goals count, obligations count, budgets count, and transaction history date coverage.',
  inputSchema: z.object({}),
  execute: async (_inputData, context) => {
    const userId = requireToolUserId(context);
    const repo = getToolRepo(context);
    return getFinancialProfile(repo, userId);
  },
});
