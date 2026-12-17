import assert from 'node:assert/strict';
import test from 'node:test';
import { getBudgetStatus } from '../src/server/finance/budgetService.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';

function makeBudgetRepo() {
  return createInMemoryFinanceRepository({
    transactions: [
      {
        id: 'b-tx-1',
        userId: 'user-a',
        date: '2026-03-10',
        description: 'Swiggy Dinner',
        merchant: 'Swiggy',
        category: 'Food delivery',
        type: 'debit',
        amountPaise: 360000, // ₹3,600
      },
      {
        id: 'b-tx-2',
        userId: 'user-a',
        date: '2026-03-12',
        description: 'BigBasket Groceries',
        merchant: 'BigBasket',
        category: 'Groceries',
        type: 'debit',
        amountPaise: 450000, // ₹4,500
      },
      {
        id: 'b-tx-3',
        userId: 'user-a',
        date: '2026-03-15',
        description: 'Apollo Pharmacy',
        merchant: 'Apollo',
        category: 'Healthcare',
        type: 'debit',
        amountPaise: 120000, // ₹1,200 (no budget configured)
      },
    ],
    budgets: [
      {
        id: 'bdg-food',
        userId: 'user-a',
        month: '2026-03',
        category: 'Food delivery',
        suggestedPaise: 250000,
        overridePaise: 300000, // user configured ₹3,000 -> exceeded by ₹600
        rationale: 'User cap',
      },
      {
        id: 'bdg-groc',
        userId: 'user-a',
        month: '2026-03',
        category: 'Groceries',
        suggestedPaise: 500000, // AI recommended ₹5,000 -> 90% used -> Approaching limit
        overridePaise: null,
        rationale: 'AI baseline',
      },
    ],
  });
}

test('monthly budget calculates remaining, utilization %, overruns, and distinguishes user vs AI caps', async () => {
  const repo = makeBudgetRepo();
  const status = await getBudgetStatus(repo, 'user-a', { month: '2026-03' });

  assert.equal(status.budgetsConfigured, true);
  assert.equal(status.userConfiguredCount, 1);
  assert.equal(status.aiRecommendedCount, 1);
  assert.equal(status.exceededBudgets.length, 1);
  assert.equal(status.approachingBudgets.length, 1);

  const food = status.budgets.find((b) => b.category === 'Food delivery');
  assert.equal(food.source, 'user_configured');
  assert.equal(food.budgetAmountPaise, 300000);
  assert.equal(food.actualSpendingPaise, 360000);
  assert.equal(food.remainingBudgetPaise, -60000);
  assert.equal(food.utilizationPct, 120);
  assert.equal(food.status, 'Exceeded');

  const groc = status.budgets.find((b) => b.category === 'Groceries');
  assert.equal(groc.source, 'ai_recommended');
  assert.equal(groc.utilizationPct, 90);
  assert.equal(groc.status, 'Approaching limit');
});

test('missing category budget does not invent a cap and reports actual spend cleanly', async () => {
  const repo = makeBudgetRepo();
  const status = await getBudgetStatus(repo, 'user-a', { month: '2026-03', category: 'Healthcare' });

  assert.equal(status.budgetsConfigured, false);
  assert.ok(status.unconfiguredCategoryResult);
  assert.equal(status.unconfiguredCategoryResult.configured, false);
  assert.equal(status.unconfiguredCategoryResult.budgetAmountPaise, null);
  assert.equal(status.unconfiguredCategoryResult.actualSpendingPaise, 120000);
});

test('auto-calculates budgets from transactions when no saved DB budgets exist', async () => {
  const repo = createInMemoryFinanceRepository({
    transactions: [
      {
        id: 'd-tx-1',
        userId: 'user-a',
        date: '2026-03-10',
        description: 'Swiggy',
        merchant: 'Swiggy',
        category: 'Food delivery',
        type: 'debit',
        amountPaise: 320000,
      },
      {
        id: 'd-tx-2',
        userId: 'user-a',
        date: '2026-03-12',
        description: 'BigBasket',
        merchant: 'BigBasket',
        category: 'Groceries',
        type: 'debit',
        amountPaise: 510000,
      },
    ],
  });

  const status = await getBudgetStatus(repo, 'user-a', { month: '2026-03' });
  assert.equal(status.budgetsConfigured, true);
  assert.equal(status.budgetsDerivedFromTransactions, true);
  assert.equal(status.derivedFromTransactionsCount, 2);
  assert.equal(status.budgets[0].source, 'derived_from_transactions');
});
