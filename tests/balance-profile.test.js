import assert from 'node:assert/strict';
import test from 'node:test';
import { RequestContext } from '@mastra/core/request-context';
import { extractClosingBalanceFromStatement } from '../src/lib/piiMasking.js';
import { financeTools } from '../src/mastra/agents/financeAgent.js';
import { executeFinanceChatTurn } from '../src/server/finance/chatOrchestrator.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';

test('extractClosingBalanceFromStatement extracts explicit closing balance line or latest row balance, never inventing when absent', () => {
  const fromSummary = extractClosingBalanceFromStatement({
    maskedText: 'Account Summary\nOpening Balance: ₹45,000.00\nClosing Balance : ₹1,24,500.50\n',
    rows: [],
  });
  assert.equal(fromSummary.closingBalancePaise, 12450050);
  assert.equal(fromSummary.source, 'summary_line');

  const fromRows = extractClosingBalanceFromStatement({
    maskedText: '01/03/2026 Swiggy 500.00 84,500.00\n15/03/2026 BigBasket 1,200.00 83,300.00',
    rows: [
      { date: '2026-03-01', amountPaise: 50000, type: 'debit', balancePaise: 8450000 },
      { date: '2026-03-15', amountPaise: 120000, type: 'debit', balancePaise: 8330000 },
    ],
  });
  assert.equal(fromRows.closingBalancePaise, 8330000);
  assert.equal(fromRows.source, 'latest_row_balance');

  const noneFound = extractClosingBalanceFromStatement({
    maskedText: 'No closing figures listed here.',
    rows: [{ date: '2026-03-01', amountPaise: 50000, type: 'debit', balancePaise: null }],
  });
  assert.equal(noneFound.closingBalancePaise, null);
  assert.equal(noneFound.source, null);
});

test('updateFinancialProfileTool enforces RequestContext user isolation across users', async () => {
  const repo = createInMemoryFinanceRepository({
    financialProfiles: [
      {
        userId: 'bob',
        availableCashPaise: 9000000,
        ledgerBalancePaise: 9000000,
        protectedReservePaise: 2000000,
      },
    ],
  });

  const aliceCtx = new RequestContext();
  aliceCtx.set('userId', 'alice');
  aliceCtx.set('financeRepo', repo);

  const saved = await financeTools.updateFinancialProfile.execute(
    {
      availableBankBalanceInr: 150000,
      protectedReserveInr: 30000,
      userId: 'bob', // attempted model override must be ignored
    },
    { requestContext: aliceCtx },
  );

  assert.equal(saved.availableBankBalancePaise, 15000000);
  assert.equal(saved.protectedReservePaise, 3000000);

  const bobProfile = await repo.getFinancialProfile('bob');
  assert.equal(bobProfile.availableCashPaise, 9000000);
  assert.equal(bobProfile.protectedReservePaise, 2000000);
});

test('providing bank balance & reserve in chat saves profile and immediately recalculates active laptop scenario', async () => {
  const repo = createInMemoryFinanceRepository({
    transactions: [
      {
        id: 't1',
        userId: 'alice',
        date: '2026-03-01',
        description: 'Employer Salary',
        merchant: 'Employer',
        category: 'Income',
        type: 'credit',
        amountPaise: 9500000,
        isRecurring: true,
      },
      {
        id: 't2',
        userId: 'alice',
        date: '2026-03-05',
        description: 'Groceries',
        merchant: 'BigBasket',
        category: 'Groceries',
        type: 'debit',
        amountPaise: 4500000, // ₹45,000 -> net cash from txns = ₹50,000
      },
    ],
  });

  // Turn 1: no explicit bank balance -> automatically derives ₹50,000 net cash from salary - groceries -> Not currently affordable
  const turn1 = await executeFinanceChatTurn({
    userId: 'alice',
    message: 'Can I afford a ₹60,000 laptop?',
    repo,
    useLlm: false,
  });
  assert.equal(turn1.cards[0].kind, 'affordability');
  assert.equal(turn1.cards[0].balanceSource, 'derived_from_transactions');
  assert.equal(turn1.cards[0].effectiveCashPaise, 5000000);
  assert.equal(turn1.cards[0].verdict, 'Not currently affordable');

  // Turn 2: user states explicit balance & reserve -> saves profile + recalculates -> Comfortable!
  const turn2 = await executeFinanceChatTurn({
    userId: 'alice',
    threadId: turn1.threadId,
    message: 'My bank balance is ₹1,50,000 and my reserve is ₹30,000',
    repo,
    useLlm: false,
  });

  assert.ok(turn2.toolCalls.some((t) => t.toolName === 'updateFinancialProfile'));
  assert.ok(turn2.toolCalls.some((t) => t.toolName === 'calculateAffordability'));
  const affCard = turn2.cards.find((c) => c.kind === 'affordability');
  assert.ok(affCard);
  assert.equal(affCard.verdict, 'Comfortable');
  assert.equal(affCard.balanceSource, 'configured_or_pdf');
  assert.equal(affCard.availableBankBalancePaise, 15000000);
  assert.equal(affCard.protectedReservesPaise, 3000000);
});
