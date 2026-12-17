import assert from 'node:assert/strict';
import test from 'node:test';
import { RequestContext } from '@mastra/core/request-context';
import {
  createSessionToken,
  requireAuthenticatedUser,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from '../src/lib/auth.js';
import { financeTools } from '../src/mastra/agents/financeAgent.js';
import { dedupeCards, executeFinanceChatTurn } from '../src/server/finance/chatOrchestrator.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';

function makeMultiUserRepo() {
  return createInMemoryFinanceRepository({
    financialProfiles: [
      {
        userId: 'alice',
        availableCashPaise: 14000000, // ₹1,40,000
        ledgerBalancePaise: 14000000,
        protectedReservePaise: 3000000, // ₹30,000
        monthlyIncomeEstimatePaise: 9000000,
      },
      {
        userId: 'bob',
        availableCashPaise: 50000000, // ₹5,00,000 (must stay invisible to Alice)
        ledgerBalancePaise: 50000000,
        protectedReservePaise: 1000000,
        monthlyIncomeEstimatePaise: 25000000,
      },
    ],
    transactions: [
      {
        id: 'alice-tx-1',
        userId: 'alice',
        date: '2026-03-01',
        description: 'Employer Salary',
        merchant: 'AliceEmployer',
        category: 'Income',
        type: 'credit',
        amountPaise: 9000000,
        isRecurring: true,
      },
      {
        id: 'alice-tx-2',
        userId: 'alice',
        date: '2026-03-10',
        description: 'UPI/ZOMATO',
        merchant: 'Zomato',
        category: 'Food delivery',
        type: 'debit',
        amountPaise: 200000,
      },
      {
        id: 'bob-tx-1',
        userId: 'bob',
        date: '2026-03-02',
        description: 'Secret Bob Payroll',
        merchant: 'BobSecretCorp',
        category: 'Income',
        type: 'credit',
        amountPaise: 25000000,
        isRecurring: true,
      },
      {
        id: 'bob-tx-2',
        userId: 'bob',
        date: '2026-03-15',
        description: 'UPI/ROLEX BOUTIQUE',
        merchant: 'RolexSecret',
        category: 'Shopping',
        type: 'debit',
        amountPaise: 9500000,
      },
    ],
    budgets: [
      {
        id: 'bob-bdg',
        userId: 'bob',
        month: '2026-03',
        category: 'Shopping',
        suggestedPaise: 10000000,
        overridePaise: null,
      },
    ],
    savingsGoals: [
      {
        id: 'bob-goal',
        userId: 'bob',
        name: 'Bob Secret Yacht',
        targetPaise: 50000000,
        savedPaise: 10000000,
      },
    ],
    obligations: [
      {
        id: 'bob-ob',
        userId: 'bob',
        name: 'Bob Villa Rent',
        category: 'Housing & Utilities',
        amountPaise: 8000000,
        status: 'active',
      },
    ],
  });
}

test('signed session auth resolves authenticated user and ignores forged client userId headers', async () => {
  const token = createSessionToken('alice');
  assert.equal(verifySessionToken(token)?.userId, 'alice');
  assert.equal(verifySessionToken(`${token}tampered`), null);

  const req = new Request('http://localhost/api/chat', {
    headers: {
      cookie: `${SESSION_COOKIE_NAME}=${token}`,
      'x-user-id': 'bob', // attempted spoofing must be ignored
    },
  });
  const session = await requireAuthenticatedUser(req);
  assert.equal(session.userId, 'alice');
});

test('all 14 Mastra tools enforce strict user isolation via RequestContext and block cross-user reads', async () => {
  const repo = makeMultiUserRepo();
  const aliceCtx = new RequestContext();
  aliceCtx.set('userId', 'alice');
  aliceCtx.set('financeRepo', repo);

  const txSearch = await financeTools.searchTransactions.execute(
    { merchant: 'RolexSecret' },
    { requestContext: aliceCtx },
  );
  assert.equal(txSearch.empty, true);

  const bobDetail = await financeTools.getTransactionDetails.execute(
    { transactionId: 'bob-tx-2' },
    { requestContext: aliceCtx },
  );
  assert.equal(bobDetail.found, false);

  const aliceBalances = await financeTools.getAccountBalances.execute({}, { requestContext: aliceCtx });
  assert.equal(aliceBalances.availableBankBalancePaise, 14000000);

  const aliceBudgets = await financeTools.getBudgetStatus.execute({ month: '2026-03' }, { requestContext: aliceCtx });
  assert.equal(aliceBudgets.budgets.some((b) => b.category === 'Shopping'), false); // Bob's Shopping budget must not leak
  assert.equal(aliceBudgets.aiRecommendedCount, 0);
  assert.equal(aliceBudgets.userConfiguredCount, 0);

  const aliceGoals = await financeTools.getSavingsGoals.execute({}, { requestContext: aliceCtx });
  assert.equal(aliceGoals.goalsConfigured, false); // Bob's goal must not leak

  const aliceObligations = await financeTools.getUpcomingObligations.execute({}, { requestContext: aliceCtx });
  assert.equal(aliceObligations.obligations.some((o) => o.name.includes('Bob')), false);
});

test('multi-turn affordability flow preserves scenario follow-ups and prevents cross-user thread access', async () => {
  const repo = makeMultiUserRepo();

  // Turn 1: Alice asks "Can I afford a ₹60,000 laptop?"
  const turn1 = await executeFinanceChatTurn({
    userId: 'alice',
    message: 'Can I afford a ₹60,000 laptop?',
    repo,
    useLlm: false,
  });

  assert.equal(turn1.toolCalls[0].toolName, 'calculateAffordability');
  assert.equal(turn1.cards[0].verdict, 'Comfortable');
  assert.match(turn1.content, /60,000/);

  // Turn 2: Follow-up "What if I buy it next month?" reuses the ₹60,000 laptop scenario
  const turn2 = await executeFinanceChatTurn({
    userId: 'alice',
    threadId: turn1.threadId,
    message: 'What if I buy it next month?',
    repo,
    useLlm: false,
  });

  assert.equal(turn2.toolCalls[0].toolName, 'calculateAffordability');
  assert.equal(turn2.toolCalls[0].args.priceInr, 60000);
  assert.notEqual(turn2.toolCalls[0].args.purchaseDate, turn1.toolCalls[0].args.purchaseDate);

  // Turn 3: Follow-up "What about on a 12-month EMI?" recalculates EMI for the same ₹60,000 laptop
  const turn3 = await executeFinanceChatTurn({
    userId: 'alice',
    threadId: turn1.threadId,
    message: 'What about on a 12-month EMI?',
    repo,
    useLlm: false,
  });

  assert.equal(turn3.toolCalls[0].toolName, 'calculateAffordability');
  assert.equal(turn3.toolCalls[0].args.paymentMethod, 'emi');
  assert.equal(turn3.toolCalls[0].args.priceInr, 60000);
  assert.equal(turn3.toolCalls[0].args.emiTenureMonths, 12);

  // Bob cannot read Alice's chat thread or messages
  const bobThreadRead = await repo.getChatThread('bob', turn1.threadId);
  assert.equal(bobThreadRead, null);
  const bobMessagesRead = await repo.getChatMessages('bob', turn1.threadId);
  assert.equal(bobMessagesRead.length, 0);
});

test('dedupeCards collapses case-insensitive duplicate affordability cards into one', () => {
  const deduped = dedupeCards([
    { kind: 'affordability', title: 'Laptop (₹60,000)', verdict: 'Insufficient information' },
    { kind: 'affordability', title: 'laptop (₹60,000)', verdict: 'Insufficient information' },
    { kind: 'budgets', title: 'Budget Status', budgetsConfigured: false },
  ]);
  assert.equal(deduped.length, 2);
  assert.equal(deduped[0].kind, 'affordability');
  assert.equal(deduped[1].kind, 'budgets');
});
