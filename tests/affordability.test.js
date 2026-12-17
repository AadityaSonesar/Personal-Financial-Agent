import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAffordability } from '../src/server/finance/affordabilityService.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';

function makeAffordabilityRepo({ availableCashPaise = 15000000, protectedReservePaise = 3000000, hasProfile = true } = {}) {
  return createInMemoryFinanceRepository({
    financialProfiles: hasProfile
      ? [
          {
            userId: 'user-a',
            availableCashPaise,
            ledgerBalancePaise: availableCashPaise,
            protectedReservePaise,
            monthlyIncomeEstimatePaise: 9500000, // ₹95,000/mo
          },
        ]
      : [],
    transactions: [
      {
        id: 'a1',
        userId: 'user-a',
        date: '2026-02-01',
        description: 'Monthly Salary Credit',
        merchant: 'Employer Payroll',
        category: 'Income',
        type: 'credit',
        amountPaise: 9500000,
        isRecurring: true,
      },
      {
        id: 'a2',
        userId: 'user-a',
        date: '2026-02-05',
        description: 'Monthly Rent',
        merchant: 'Prestige Residency',
        category: 'Housing & Utilities',
        type: 'debit',
        amountPaise: 2000000,
        isRecurring: true,
      },
      {
        id: 'a3',
        userId: 'user-a',
        date: '2026-03-01',
        description: 'Monthly Salary Credit',
        merchant: 'Employer Payroll',
        category: 'Income',
        type: 'credit',
        amountPaise: 9500000,
        isRecurring: true,
      },
      {
        id: 'a4',
        userId: 'user-a',
        date: '2026-03-05',
        description: 'Monthly Rent',
        merchant: 'Prestige Residency',
        category: 'Housing & Utilities',
        type: 'debit',
        amountPaise: 2000000,
        isRecurring: true,
      },
      {
        id: 'a5',
        userId: 'user-a',
        date: '2026-03-10',
        description: 'Groceries',
        merchant: 'BigBasket',
        category: 'Groceries',
        type: 'debit',
        amountPaise: 1000000,
      },
    ],
    obligations: [
      {
        id: 'ob-1',
        userId: 'user-a',
        name: 'Prestige Residency', // overlaps recurring merchant -> must NOT double-count!
        category: 'Housing & Utilities',
        amountPaise: 2000000,
        dueDay: 5,
        status: 'active',
      },
      {
        id: 'ob-2',
        userId: 'user-a',
        name: 'Internet Bill',
        category: 'Housing & Utilities',
        amountPaise: 120000, // ₹1,200 unpaid obligation
        dueDay: 20,
        status: 'active',
      },
    ],
    savingsGoals: [
      {
        id: 'g-1',
        userId: 'user-a',
        name: 'Emergency Top-Up',
        targetPaise: 20000000,
        savedPaise: 5000000,
        monthlyContributionPaise: 1000000, // ₹10,000/mo
      },
    ],
  });
}

test('₹60,000 laptop upfront is Comfortable when cash after reserves, obligations & goals exceeds price + buffer', async () => {
  // ₹1,50,000 balance - ₹30,000 reserve - ₹1,200 unpaid Internet Bill - ₹10,000 goal commitment = ₹1,08,800 available
  // Note: Prestige Residency already paid in March, and ob-1 is deduplicated with recurring!
  const repo = makeAffordabilityRepo({ availableCashPaise: 15000000, protectedReservePaise: 3000000 });
  const res = await calculateAffordability(repo, 'user-a', {
    itemName: 'Laptop',
    priceInr: 60000,
    paymentMethod: 'upfront',
  });

  assert.equal(res.verdict, 'Comfortable');
  assert.equal(res.breakdown.availableForPurchasePaise, 10880000); // ₹1,08,800
  assert.equal(res.breakdown.remainingCashAfterPurchasePaise, 4880000); // ₹48,800
});

test('upfront affordability reports Not currently affordable when cash is insufficient', async () => {
  const repo = makeAffordabilityRepo({ availableCashPaise: 7000000, protectedReservePaise: 3000000 });
  const res = await calculateAffordability(repo, 'user-a', {
    itemName: 'Laptop',
    priceInr: 60000,
    paymentMethod: 'upfront',
  });

  assert.equal(res.verdict, 'Not currently affordable');
  assert.ok(res.breakdown.availableForPurchasePaise < 6000000);
});

test('no configured balance uses transaction-derived cash when transactions exist, and Insufficient information only when empty', async () => {
  // Repo has transactions (₹1,90,000 salary - ₹50,000 expenses = ₹1,40,000 net cash), no explicit profile
  const repoWithTxsOnly = makeAffordabilityRepo({ hasProfile: false });
  const resFromTxs = await calculateAffordability(repoWithTxsOnly, 'user-a', {
    itemName: 'Laptop',
    priceInr: 60000,
    paymentMethod: 'upfront',
  });

  assert.equal(resFromTxs.breakdown.balanceSource, 'derived_from_transactions');
  assert.equal(resFromTxs.breakdown.effectiveCashPaise, 14000000);
  assert.notEqual(resFromTxs.verdict, 'Insufficient information');

  // Empty repo (neither profile balance nor transactions) yields Insufficient information
  const emptyRepo = createInMemoryFinanceRepository();
  const resEmpty = await calculateAffordability(emptyRepo, 'user-a', {
    itemName: 'Laptop',
    priceInr: 60000,
    paymentMethod: 'upfront',
  });
  assert.equal(resEmpty.verdict, 'Insufficient information');
  assert.equal(resEmpty.breakdown.effectiveCashPaise, null);
  assert.equal(resEmpty.breakdown.balanceSource, null);
});

test('EMI affordability calculates reducing-balance EMI, total repayment, and DTI accurately', async () => {
  const repo = makeAffordabilityRepo({ availableCashPaise: 15000000, protectedReservePaise: 3000000 });
  const res = await calculateAffordability(repo, 'user-a', {
    itemName: 'Laptop',
    priceInr: 60000,
    paymentMethod: 'emi',
    emiTenureMonths: 12,
    annualInterestRatePct: 12,
    processingFeeInr: 500,
  });

  assert.equal(res.verdict, 'Comfortable');
  assert.ok(res.emiDetails);
  assert.equal(res.emiDetails.isEstimatedRate, false);
  // Standard EMI on ₹60,000 at 12% p.a. for 12m is ~₹5,331/mo
  assert.ok(res.emiDetails.monthlyEmiPaise >= 530000 && res.emiDetails.monthlyEmiPaise <= 536000);
  assert.ok(res.emiDetails.totalRepaymentPaise > 6000000);
});
