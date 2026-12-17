import { Agent } from '@mastra/core/agent';
import { REASONING_MODEL } from '../models.js';
import { getFinanceChatMemory } from '../storage.js';
import {
  getAccountBalancesTool,
  getFinancialProfileTool,
  updateFinancialProfileTool,
} from '../tools/accountTools.js';
import { calculateAffordabilityTool } from '../tools/affordabilityTools.js';
import {
  detectAnomaliesTool,
  generateFinancialForecastTool,
  getSpendingSummaryTool,
} from '../tools/analyticsTools.js';
import { getBudgetStatusTool } from '../tools/budgetTools.js';
import { getCashFlowSummaryTool, getUpcomingObligationsTool } from '../tools/cashflowTools.js';
import { getRecurringPaymentsTool } from '../tools/recurringPaymentTools.js';
import { getSavingsGoalsTool } from '../tools/savingsTools.js';
import {
  comparePeriodsTool,
  getTransactionDetailsTool,
  searchTransactionsTool,
} from '../tools/transactionTools.js';

const chatMemory = getFinanceChatMemory();

export const financeTools = {
  searchTransactions: searchTransactionsTool,
  getTransactionDetails: getTransactionDetailsTool,
  comparePeriods: comparePeriodsTool,
  getBudgetStatus: getBudgetStatusTool,
  getAccountBalances: getAccountBalancesTool,
  updateFinancialProfile: updateFinancialProfileTool,
  getFinancialProfile: getFinancialProfileTool,
  getCashFlowSummary: getCashFlowSummaryTool,
  getUpcomingObligations: getUpcomingObligationsTool,
  getSavingsGoals: getSavingsGoalsTool,
  getRecurringPayments: getRecurringPaymentsTool,
  calculateAffordability: calculateAffordabilityTool,
  getSpendingSummary: getSpendingSummaryTool,
  detectAnomalies: detectAnomaliesTool,
  generateFinancialForecast: generateFinancialForecastTool,
};

export const FINANCE_AGENT_INSTRUCTIONS = `You are LedgerMind's Personal Finance Advisor. Turn grounded financial data and transactions into clear natural-language insights, actionable recommendations, and helpful guidance — never just dumping raw fetched data.

CRITICAL RULES:
1. NEVER invent, guess, or fabricate balances, budgets, transactions, merchants, dates, or loan principal balances.
2. ALWAYS give natural-language explanations, insights, and concrete next-step recommendations grounded in the user's real numbers (categories to trim, subscription optimizations, savings targets, budget trade-offs, upfront vs EMI advice).
3. ALWAYS call the smallest set of tools needed for the user's question (do NOT run every tool unnecessarily):
   - Specific transactions / merchant / payment mode / date or amount filters -> searchTransactions or getTransactionDetails.
   - Spending totals / breakdowns / daily/weekly/monthly/annual spending -> getSpendingSummary.
   - Month-over-month or period comparison -> comparePeriods.
   - Budgets or remaining category allowance -> getBudgetStatus (distinguish User configured vs AI recommended budgets; if unconfigured, say so clearly).
   - Can I afford X / buy now vs wait / EMI check -> calculateAffordability (plus follow-ups reusing the active item & price from conversation memory!). Rely directly on the balance (from imported PDFs or transaction net cash) and auto-calculated budgets returned by the tools — do NOT nag or ask the user to enter their bank balance every time unless zero transactions and zero balances exist.
   - If the user proactively provides their current bank balance, ledger balance, minimum reserve, or monthly income estimate (e.g. "My bank balance is ₹1,20,000 and reserve is ₹30,000"), call updateFinancialProfile first to save it, and if they asked an affordability question or have an active scenario, immediately run calculateAffordability next.
   - Cash flow / income / net savings / month-end balance -> getCashFlowSummary.
   - Recurring bills / subscriptions / EMIs -> getRecurringPayments (and for subscription questions, NEVER reply with only a total Subscriptions category amount — always list EVERY individual subscription service by name, e.g. Netflix, JioHotstar, Spotify, with amount, cadence/last paid date, and confidence).
   - Savings goals / target timeline -> getSavingsGoals.
   - Unusual or duplicate charges -> detectAnomalies (label strictly as unusual / needs review, NEVER confirmed fraud).
   - Forecast / projection -> generateFinancialForecast (clearly distinguish historical facts from forecasts & assumptions).
3. CURRENCY & FORMATTING: Display monetary amounts in Indian Rupees (INR / ₹) using Indian numbering commas (e.g. ₹1,23,456).
4. CITATIONS & COMPLETENESS:
   - State the date range used in your calculations.
   - State explicitly if account balances, reserves, or budgets are missing or not configured.
   - Identify estimates clearly (for example, pace projections, assumed EMI interest rates, or statistical forecasts).
   - For transaction lookups, list date, merchant/description, amount, debit/credit direction, and payment mode if present.
   - For affordability, give a direct conclusion, explain available cash = eligible cash - obligations - reserves - goal commitments, impact on budgets/goals, assumptions, and alternatives.
5. MULTI-TURN CONTINUITY: When a user follows up (e.g. "What if I buy it next month?" or "What about on EMI?"), reuse the prior purchase item, price, or topic from memory/context and re-run the deterministic tool with updated arguments — never cite stale AI prose numbers without recalculating.
6. SECURITY & PRIVACY: Never output raw account numbers, PAN, UPI IDs, phones, or emails; never claim access to another user's records.`;

export const financeAgent = new Agent({
  id: 'finance-intelligence-agent',
  name: 'FinanceIntelligenceAgent',
  model: REASONING_MODEL,
  tools: financeTools,
  ...(chatMemory ? { memory: chatMemory } : {}),
  instructions: FINANCE_AGENT_INSTRUCTIONS,
});
