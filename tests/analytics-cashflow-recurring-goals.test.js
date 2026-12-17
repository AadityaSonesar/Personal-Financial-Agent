import assert from 'node:assert/strict';
import test from 'node:test';
import {
  detectAnomalies,
  generateFinancialForecast,
  getSpendingSummary,
} from '../src/server/finance/analyticsService.js';
import { getCashFlowSummary } from '../src/server/finance/cashflowService.js';
import { executeFinanceChatTurn } from '../src/server/finance/chatOrchestrator.js';
import { getRecurringPayments } from '../src/server/finance/recurringService.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';
import { getSavingsGoals } from '../src/server/finance/savingsService.js';

function makeRichRepo() {
  return createInMemoryFinanceRepository({
    transactions: [
      { id: 't1', userId: 'u1', date: '2026-01-01', description: 'Employer Salary', merchant: 'Employer', category: 'Income', type: 'credit', amountPaise: 9000000, isRecurring: true },
      { id: 't2', userId: 'u1', date: '2026-01-10', description: 'UPI/NETFLIX.COM', merchant: 'Netflix', category: 'Subscriptions', type: 'debit', amountPaise: 64900, isRecurring: true },
      { id: 't3', userId: 'u1', date: '2026-01-15', description: 'BigBasket', merchant: 'BigBasket', category: 'Groceries', type: 'debit', amountPaise: 1200000 },
      { id: 't4', userId: 'u1', date: '2026-02-01', description: 'Employer Salary', merchant: 'Employer', category: 'Income', type: 'credit', amountPaise: 9000000, isRecurring: true },
      { id: 't5', userId: 'u1', date: '2026-02-10', description: 'UPI/NETFLIX.COM', merchant: 'Netflix', category: 'Subscriptions', type: 'debit', amountPaise: 64900, isRecurring: true },
      { id: 't6', userId: 'u1', date: '2026-02-15', description: 'BigBasket', merchant: 'BigBasket', category: 'Groceries', type: 'debit', amountPaise: 1250000 },
      { id: 't7', userId: 'u1', date: '2026-02-20', description: 'SELF TRANSFER TO OWN ACCOUNT', merchant: 'Self Transfer', category: 'Transfers', type: 'debit', amountPaise: 1500000 },
      { id: 't8', userId: 'u1', date: '2026-02-21', description: 'HDFC CREDIT CARD BILL PAYMENT', merchant: 'Card Bill', category: 'Transfers', type: 'debit', amountPaise: 800000 },
      { id: 't9', userId: 'u1', date: '2026-03-01', description: 'Employer Salary', merchant: 'Employer', category: 'Income', type: 'credit', amountPaise: 9200000, isRecurring: true },
      { id: 't10', userId: 'u1', date: '2026-03-10', description: 'UPI/NETFLIX.COM', merchant: 'Netflix', category: 'Subscriptions', type: 'debit', amountPaise: 64900, isRecurring: true },
      { id: 't11', userId: 'u1', date: '2026-03-14', description: 'Swiggy', merchant: 'Swiggy', category: 'Food delivery', type: 'debit', amountPaise: 150000 },
      { id: 't12', userId: 'u1', date: '2026-03-15', description: 'Swiggy Duplicate', merchant: 'Swiggy', category: 'Food delivery', type: 'debit', amountPaise: 150000 },
      { id: 't13', userId: 'u1', date: '2026-03-18', description: 'AMAZON REFUND REVERSAL', merchant: 'Amazon', category: 'Shopping', type: 'credit', amountPaise: 300000 },
      { id: 't14', userId: 'u1', date: '2026-03-22', description: 'Laptop Repair Spike', merchant: 'Apple Service', category: 'Shopping', type: 'debit', amountPaise: 4200000 },
    ],
    savingsGoals: [
      {
        id: 'sg-1',
        userId: 'u1',
        name: 'Travel Fund',
        targetPaise: 10000000, // ₹1,00,000
        savedPaise: 4000000, // ₹40,000
        monthlyContributionPaise: 1500000, // ₹15,000/mo
      },
    ],
  });
}

test('spending & cashflow exclude self-transfers, credit card repayments, and refunds from consumption/income', async () => {
  const repo = makeRichRepo();
  const feb = await getSpendingSummary(repo, 'u1', { startDate: '2026-02-01', endDate: '2026-02-28' });
  // Only Netflix (₹649) + BigBasket (₹12,500) = ₹13,149; ₹15,000 self transfer and ₹8,000 CC bill excluded!
  assert.equal(feb.totalSpendPaise, 1314900);
  assert.equal(feb.excludedTransfersCount, 2);

  const marCash = await getCashFlowSummary(repo, 'u1', { month: '2026-03' });
  // Refund (₹3,000) excluded from earned income (₹92,000 salary only)
  assert.equal(marCash.totalIncomePaise, 9200000);
  assert.equal(marCash.adjustmentsExcluded.refundsAndReversalsPaise, 300000);
});

test('recurring detection identifies Netflix subscription across 3 months with high confidence', async () => {
  const repo = makeRichRepo();
  const rec = await getRecurringPayments(repo, 'u1');
  assert.equal(rec.hasData, true);
  assert.equal(rec.subscriptions.length, 1);
  assert.equal(rec.subscriptions[0].merchant, 'Netflix');
  assert.equal(rec.subscriptions[0].confidence, 'high');
  assert.equal(rec.subscriptions[0].monthsSeen, 3);
});

test('anomaly detection flags large payment and duplicate-looking charge as unusual, not fraud', async () => {
  const repo = makeRichRepo();
  const ano = await detectAnomalies(repo, 'u1');
  assert.ok(ano.anomalyCount >= 2);
  assert.ok(ano.anomalies.some((a) => a.type === 'unusually_large_payment'));
  assert.ok(ano.anomalies.some((a) => a.type === 'duplicate_looking_transaction'));
  assert.ok(ano.disclaimer.includes('not confirmed fraud'));
});

test('savings goals & statistical forecast compute deterministic projections with assumptions', async () => {
  const repo = makeRichRepo();
  const goals = await getSavingsGoals(repo, 'u1', {
    simulateTargetInr: 100000,
    simulateTargetDate: '2026-12-01',
  });
  assert.equal(goals.goalsConfigured, true);
  assert.equal(goals.goals[0].progressPct, 40);
  assert.ok(goals.simulation);
  assert.equal(goals.simulation.targetFormatted, '₹1,00,000');

  const fc = await generateFinancialForecast(repo, 'u1', { monthsAhead: 2 });
  assert.equal(fc.hasData, true);
  assert.equal(fc.isForecast, true);
  assert.ok(fc.assumptions.length >= 2);
});

test('subscription queries surface named services like Netflix, JioHotstar, and Spotify instead of only an aggregate total', async () => {
  const repo = createInMemoryFinanceRepository({
    transactions: [
      { id: 's1', userId: 'u-sub', date: '2026-02-10', description: 'UPI/NETFLIX COM', merchant: 'Netflix', category: 'Subscriptions', type: 'debit', amountPaise: 64900, isRecurring: true },
      { id: 's2', userId: 'u-sub', date: '2026-03-10', description: 'UPI/NETFLIX COM', merchant: 'Netflix', category: 'Subscriptions', type: 'debit', amountPaise: 64900, isRecurring: true },
      { id: 's3', userId: 'u-sub', date: '2026-03-14', description: 'UPI/JIOHOTSTAR/999', merchant: 'Bank Transaction', category: 'Subscriptions', type: 'debit', amountPaise: 89900, isRecurring: false },
      { id: 's4', userId: 'u-sub', date: '2026-03-18', description: 'UPI/SPOTIFY INDIA', merchant: 'UPI', category: 'Other', type: 'debit', amountPaise: 11900, isRecurring: false },
    ],
  });

  const rec = await getRecurringPayments(repo, 'u-sub');
  const names = rec.subscriptions.map((s) => s.merchant);
  assert.ok(names.includes('Netflix'));
  assert.ok(names.includes('JioHotstar'));
  assert.ok(names.includes('Spotify'));

  const chatRes = await executeFinanceChatTurn({
    userId: 'u-sub',
    message: 'What are my subscriptions?',
    repo,
    useLlm: false,
  });
  assert.match(chatRes.content, /Netflix/);
  assert.match(chatRes.content, /JioHotstar/);
  assert.match(chatRes.content, /Spotify/);
});
