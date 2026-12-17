import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeClassifiedItem,
  transactionBatchSchema,
} from '../src/mastra/agents/transactionAgent.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';
import {
  comparePeriods,
  getTransactionDetails,
  searchTransactions,
} from '../src/server/finance/transactionService.js';

function makeFixtureRepo() {
  return createInMemoryFinanceRepository({
    transactions: [
      {
        id: 'tx-1',
        userId: 'user-a',
        date: '2026-03-28',
        description: 'UPI/AMAZON PAY INDIA REF-8821',
        merchant: 'Amazon',
        category: 'Shopping',
        type: 'debit',
        amountPaise: 620000, // ₹6,200
        isRecurring: false,
        source: 'pdf',
        status: 'completed',
        hash: 'ref-8821',
      },
      {
        id: 'tx-2',
        userId: 'user-a',
        date: '2026-03-25',
        description: 'UPI/SWIGGY FOOD ORDER',
        merchant: 'Swiggy',
        category: 'Food delivery',
        type: 'debit',
        amountPaise: 145000, // ₹1,450
        isRecurring: false,
        source: 'pdf',
        status: 'completed',
        hash: 'ref-2211',
      },
      {
        id: 'tx-3',
        userId: 'user-a',
        date: '2026-03-14',
        description: 'ATM CASH WDL SBI KORAMANGALA',
        merchant: 'SBI ATM',
        category: 'Other',
        type: 'debit',
        amountPaise: 500000, // ₹5,000
        isRecurring: false,
        source: 'pdf',
        status: 'completed',
        hash: 'ref-3311',
      },
      {
        id: 'tx-4',
        userId: 'user-a',
        date: '2026-02-18',
        description: 'UPI/ZOMATO ORDER',
        merchant: 'Zomato',
        category: 'Food delivery',
        type: 'debit',
        amountPaise: 90000, // ₹900
        isRecurring: false,
        source: 'pdf',
        status: 'completed',
        hash: 'ref-4411',
      },
      {
        id: 'tx-5',
        userId: 'user-a',
        date: '2026-02-05',
        description: 'UPI/AMAZON MARKETPLACE',
        merchant: 'Amazon',
        category: 'Shopping',
        type: 'debit',
        amountPaise: 250000, // ₹2,500
        isRecurring: false,
        source: 'pdf',
        status: 'completed',
        hash: 'ref-5511',
      },
      {
        id: 'tx-other',
        userId: 'user-b',
        date: '2026-03-29',
        description: 'UPI/SECRET MERCHANT',
        merchant: 'UserBStore',
        category: 'Shopping',
        type: 'debit',
        amountPaise: 999900,
        isRecurring: false,
        source: 'pdf',
        status: 'completed',
        hash: 'ref-secret',
      },
    ],
  });
}

test('exact transaction lookup returns user record and blocks cross-user ID', async () => {
  const repo = makeFixtureRepo();
  const ok = await getTransactionDetails(repo, 'user-a', { transactionId: 'tx-1' });
  assert.equal(ok.found, true);
  assert.equal(ok.transaction.merchant, 'Amazon');
  assert.equal(ok.transaction.amountPaise, 620000);
  assert.equal(ok.transaction.paymentMode, 'UPI');

  const blocked = await getTransactionDetails(repo, 'user-a', { transactionId: 'tx-other' });
  assert.equal(blocked.found, false);
});

test('merchant, payment mode, amount threshold, and date boundary filtering work deterministically', async () => {
  const repo = makeFixtureRepo();

  const amazonRes = await searchTransactions(repo, 'user-a', { merchant: 'Amazon' });
  assert.equal(amazonRes.pagination.totalCount, 2);
  assert.equal(amazonRes.totalDebitPaise, 870000);

  const atmRes = await searchTransactions(repo, 'user-a', { paymentMode: 'ATM' });
  assert.equal(atmRes.pagination.totalCount, 1);
  assert.equal(atmRes.transactions[0].id, 'tx-3');

  const above5k = await searchTransactions(repo, 'user-a', { minAmountInr: 5000 });
  assert.equal(above5k.pagination.totalCount, 2);

  const febBoundary = await searchTransactions(repo, 'user-a', {
    startDate: '2026-02-01',
    endDate: '2026-02-28',
  });
  assert.equal(febBoundary.pagination.totalCount, 2);
  assert.equal(febBoundary.totalDebitPaise, 340000);
});

test('period comparisons compute accurate deltas and category increases', async () => {
  const repo = makeFixtureRepo();
  const cmp = await comparePeriods(repo, 'user-a', {
    periodA: { label: 'Mar 2026', startDate: '2026-03-01', endDate: '2026-03-31' },
    periodB: { label: 'Feb 2026', startDate: '2026-02-01', endDate: '2026-02-28' },
  });

  assert.equal(cmp.hasData, true);
  assert.equal(cmp.currentPeriod.spendPaise, 1265000);
  assert.equal(cmp.previousPeriod.spendPaise, 340000);
  assert.equal(cmp.spendDeltaPaise, 925000);
  assert.equal(cmp.largestIncreaseCategory.category, 'Other');
});

test('empty transaction history handles gracefully without inventing numbers', async () => {
  const emptyRepo = createInMemoryFinanceRepository();
  const res = await searchTransactions(emptyRepo, 'user-a', {});
  assert.equal(res.empty, true);
  assert.equal(res.transactions.length, 0);
  assert.equal(res.totalDebitPaise, 0);
});

test('transactionBatchSchema accepts string id & unconstrained lengths and normalizeClassifiedItem clamps fields safely', () => {
  const parsed = transactionBatchSchema.parse({
    items: [
      {
        id: '21',
        merchant: 'A'.repeat(90),
        description: 'B'.repeat(140),
        category: 'Shopping',
        isRecurring: false,
      },
    ],
  });
  assert.equal(parsed.items[0].id, '21');

  const norm = normalizeClassifiedItem(parsed.items[0], { type: 'debit' });
  assert.equal(norm.index, 21);
  assert.equal(norm.merchant.length, 60);
  assert.equal(norm.description.length, 100);
  assert.equal(norm.category, 'Shopping');
  assert.equal(norm.usedLlm, true);
});
