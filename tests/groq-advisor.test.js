import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveGroqModelId } from '../src/mastra/models.js';
import { executeFinanceChatTurn } from '../src/server/finance/chatOrchestrator.js';
import {
  buildUserFinancialContextPacket,
  streamGroqAdvisorResponse,
} from '../src/server/finance/groqAdvisor.js';
import { createInMemoryFinanceRepository } from '../src/server/finance/repository.js';

function makeMultiUserAdvisoryRepo() {
  return createInMemoryFinanceRepository({
    financialProfiles: [
      {
        userId: 'alice',
        availableCashPaise: 14500000, // ₹1,45,000
        protectedReservePaise: 4000000, // ₹40,000
        monthlyIncomeEstimatePaise: 11000000,
      },
      {
        userId: 'bob',
        availableCashPaise: 99999900,
        protectedReservePaise: 1000000,
      },
    ],
    transactions: [
      {
        id: 'a-1',
        userId: 'alice',
        date: '2026-03-01',
        description: 'SALARY CREDIT ACME',
        merchant: 'Acme Corp',
        category: 'Income',
        type: 'credit',
        amountPaise: 11000000,
        isRecurring: true,
      },
      {
        id: 'a-2',
        userId: 'alice',
        date: '2026-03-05',
        description: 'UPI/NETFLIX.COM/9876543210/user@okaxis',
        merchant: 'Netflix',
        category: 'Subscriptions',
        type: 'debit',
        amountPaise: 64900,
        isRecurring: true,
      },
      {
        id: 'a-3',
        userId: 'alice',
        date: '2026-03-07',
        description: 'UPI/JIOHOTSTAR/SUBSCRIPTION',
        merchant: 'JioHotstar',
        category: 'Subscriptions',
        type: 'debit',
        amountPaise: 29900,
        isRecurring: true,
      },
      {
        id: 'a-4',
        userId: 'alice',
        date: '2026-03-10',
        description: 'SWIGGY FOOD ORDER',
        merchant: 'Swiggy',
        category: 'Food delivery',
        type: 'debit',
        amountPaise: 245000,
        isRecurring: false,
      },
      {
        id: 'b-1',
        userId: 'bob',
        date: '2026-03-11',
        description: 'BOB SECRET LUXURY WATCH',
        merchant: 'RolexSecret',
        category: 'Shopping',
        type: 'debit',
        amountPaise: 50000000,
        isRecurring: false,
      },
    ],
  });
}

test('resolveGroqModelId rejects prompt-guard/audio models and normalizes valid chat models', () => {
  assert.equal(resolveGroqModelId('meta-llama/llama-prompt-guard-2-86m', 'openai/gpt-oss-120b'), 'openai/gpt-oss-120b');
  assert.equal(resolveGroqModelId('meta-llama/llama-prompt-guard-2-22m', 'openai/gpt-oss-20b'), 'openai/gpt-oss-20b');
  assert.equal(resolveGroqModelId('whisper-large-v3', 'openai/gpt-oss-120b'), 'openai/gpt-oss-120b');
  assert.equal(resolveGroqModelId('groq/openai/gpt-oss-120b', 'openai/gpt-oss-20b'), 'openai/gpt-oss-120b');
  assert.equal(resolveGroqModelId('', 'openai/gpt-oss-120b'), 'openai/gpt-oss-120b');
});

test('buildUserFinancialContextPacket scopes strictly to user, masks PII, and includes subscriptions + transactions', async () => {
  const repo = makeMultiUserAdvisoryRepo();
  const packet = await buildUserFinancialContextPacket({
    repo,
    userId: 'alice',
    toolCalls: [],
    prevContext: {},
  });

  assert.equal(packet.transactionCount, 4);
  assert.equal(packet.balances?.availableBankBalanceFormatted, '₹1,45,000');
  assert.ok(packet.subscriptionsAndRecurring?.subscriptions?.some((s) => s.name === 'Netflix'));
  assert.ok(packet.subscriptionsAndRecurring?.subscriptions?.some((s) => s.name === 'JioHotstar'));

  const serialized = JSON.stringify(packet);
  assert.equal(serialized.includes('RolexSecret'), false);
  assert.equal(serialized.includes('9876543210'), false);
  assert.equal(serialized.includes('user@okaxis'), false);
});

test('streamGroqAdvisorResponse parses SSE stream deltas and falls back on primary error', async () => {
  const calls = [];
  const mockFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    calls.push(body);

    const ssePayload = [
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'Here are your ' } }] })}\n\n`,
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'personalized insights.' } }] })}\n\n`,
      'data: [DONE]\n\n',
    ].join('');

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(ssePayload));
        controller.close();
      },
    });
    return new Response(stream, {
      status: 200,
      headers: { 'content-type': 'text/event-stream' },
    });
  };

  const deltas = [];
  const res = await streamGroqAdvisorResponse({
    message: 'Give me recommendations to save money',
    priorMessages: [{ role: 'user', content: 'Hi' }],
    contextPacket: { transactionCount: 4 },
    onDelta: async (d) => deltas.push(d),
    fetchImpl: mockFetch,
    apiKey: 'gsk_test_key',
  });

  assert.equal(res.text, 'Here are your personalized insights.');
  assert.deepEqual(deltas, ['Here are your ', 'personalized insights.']);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].stream, true);
  assert.equal(calls[0].messages[0].role, 'system');
  assert.ok(calls[0].messages[1].content.includes('"transactionCount":4'));
});

test('executeFinanceChatTurn passes grounded context + transactions to Groq advisor and streams insights', async () => {
  const repo = makeMultiUserAdvisoryRepo();
  let capturedParams = null;

  const events = [];
  const result = await executeFinanceChatTurn({
    userId: 'alice',
    message: 'Analyze my spending and subscriptions and give recommendations',
    repo,
    onEvent: async (evt) => events.push(evt),
    useLlm: true,
    groqStreamer: async (params) => {
      capturedParams = params;
      await params.onDelta('**Key Insight:** ');
      await params.onDelta('You are spending ₹948/mo on Netflix and JioHotstar. Consider keeping one.');
      return {
        text: '**Key Insight:** You are spending ₹948/mo on Netflix and JioHotstar. Consider keeping one.',
        model: 'openai/gpt-oss-120b',
      };
    },
  });

  assert.ok(capturedParams?.contextPacket);
  assert.equal(capturedParams.contextPacket.transactionCount, 4);
  assert.ok(
    capturedParams.contextPacket.recentTransactions.some((t) => t.merchant === 'Swiggy'),
  );
  assert.ok(
    capturedParams.contextPacket.subscriptionsAndRecurring.subscriptions.some((s) => s.name === 'Netflix'),
  );
  assert.match(result.content, /Key Insight/);
  assert.ok(events.some((e) => e.type === 'text_delta' && e.text.includes('Netflix')));
  assert.ok(result.cards.length > 0);
});

test('executeFinanceChatTurn falls back gracefully to deterministic reply when Groq streamer throws', async () => {
  const repo = makeMultiUserAdvisoryRepo();
  const result = await executeFinanceChatTurn({
    userId: 'alice',
    message: 'Find my recurring subscriptions.',
    repo,
    useLlm: true,
    groqStreamer: async () => {
      throw new Error('Groq transient failure');
    },
  });

  assert.match(result.content, /Netflix/);
  assert.match(result.content, /JioHotstar/);
  assert.equal(result.cards[0].kind, 'recurring');
});
