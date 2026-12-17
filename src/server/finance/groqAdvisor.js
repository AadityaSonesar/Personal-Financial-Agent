import { maskPii } from '../../lib/piiMasking.js';
import { GROQ_CHAT_MODEL_ID, GROQ_FAST_MODEL_ID } from '../../mastra/models.js';
import { getSpendingSummary } from './analyticsService.js';
import { getBudgetStatus } from './budgetService.js';
import { getAccountBalances, getCashFlowSummary } from './cashflowService.js';
import { formatINR, inferPaymentMode, toIsoDate } from './formatters.js';
import { getRecurringPayments } from './recurringService.js';
import { assertUserId } from './repository.js';
import { getSavingsGoals } from './savingsService.js';

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const ADVISOR_SYSTEM_PROMPT = `You are LedgerMind's Personal Finance Advisor. Your job is to turn the user's grounded financial data and transactions into clear, insightful, practical natural-language guidance and actionable recommendations — never just dumping raw fetched lists.

RESPONSE STYLE & STRUCTURE:
1. Lead with a direct answer or key takeaway tailored to the user's question.
2. Explain *why* using verified patterns from their transactions, cash flow, category breakdown, budgets, balances, goals, and subscriptions (always cite exact INR / ₹ amounts with Indian numbering commas like ₹1,23,456 and state the date range covered).
3. Provide concrete, realistic recommendations and next steps — such as specific categories/merchants to trim, unused or overlapping subscriptions to audit, monthly savings targets, budget headroom/overrun fixes, or upfront vs. EMI trade-offs.
4. Keep formatting clean and scannable with short paragraphs and concise bullet points.

STRICT GROUNDING & SAFETY RULES:
- ONLY cite balances, transactions, merchants, budgets, subscriptions, or dates present in the provided [Grounded User Financial Context]. NEVER invent or guess numbers, merchants, or loan principal balances.
- For subscription questions, list EVERY individual named subscription service present in the context (e.g., Netflix, JioHotstar, Spotify) along with amounts, cadence/last paid date, and practical audit advice — never return only an aggregate category total.
- For unusual/anomaly findings, label them strictly as unusual activity worth reviewing — NEVER as confirmed fraud.
- Distinguish clearly between historical facts, configured/transaction-derived figures, and estimated projections or assumptions.
- Never output raw PII (account numbers, PAN, Aadhaar, UPI IDs, phone numbers, emails).
- Never recommend buying/selling specific stocks, crypto, or mutual funds.
- If the user has 0 transactions recorded, warmly acknowledge that no bank statements are imported yet, answer any general question helpfully, and suggest using **Import financial data** to unlock tailored advice.`;

function compactTransaction(tx) {
  const merchant = maskPii(String(tx.merchant || 'Merchant')).maskedText.trim().slice(0, 60);
  const rawDesc = String(tx.description || '').trim();
  const description = rawDesc
    ? maskPii(rawDesc).maskedText.trim().slice(0, 90)
    : merchant;
  const amountPaise = Math.round(Number(tx.amountPaise) || 0);
  return {
    date: toIsoDate(tx.date),
    merchant,
    description,
    category: tx.category || 'Other',
    type: String(tx.type || 'debit').toLowerCase() === 'credit' ? 'credit' : 'debit',
    amountFormatted: tx.amountFormatted || formatINR(amountPaise),
    paymentMode: tx.paymentMode || inferPaymentMode(tx.description, tx.source) || null,
  };
}

function serializeToolResultForContext(toolName, result) {
  if (!result || typeof result !== 'object') return null;

  if (toolName === 'searchTransactions' && Array.isArray(result.transactions)) {
    return {
      totalMatching: result.pagination?.totalCount ?? result.transactions.length,
      dateRange: result.dateRange || null,
      totalDebitFormatted: result.totalDebitFormatted,
      totalCreditFormatted: result.totalCreditFormatted,
      sampleTransactions: result.transactions.slice(0, 15).map(compactTransaction),
    };
  }

  return result;
}

export async function buildUserFinancialContextPacket({
  repo,
  userId,
  toolCalls = [],
  prevContext = {},
}) {
  const uid = assertUserId(userId);

  const [allTxs, balances, cashFlow, spending, budgets, recurring, goals] = await Promise.all([
    repo.getAllUserTransactions(uid).catch(() => []),
    getAccountBalances(repo, uid).catch(() => null),
    getCashFlowSummary(repo, uid).catch(() => null),
    getSpendingSummary(repo, uid, { granularity: 'monthly' }).catch(() => null),
    getBudgetStatus(repo, uid, {}).catch(() => null),
    getRecurringPayments(repo, uid).catch(() => null),
    getSavingsGoals(repo, uid).catch(() => null),
  ]);

  const txMap = new Map();
  const pushTx = (tx) => {
    if (!tx) return;
    const item = compactTransaction(tx);
    const key = `${item.date}|${item.merchant}|${item.type}|${item.amountFormatted}|${item.description}`;
    if (!txMap.has(key)) txMap.set(key, item);
  };

  for (const tx of (allTxs || []).slice(0, 35)) {
    pushTx(tx);
  }
  for (const tc of toolCalls) {
    if (tc?.toolName === 'searchTransactions' && Array.isArray(tc.result?.transactions)) {
      for (const tx of tc.result.transactions.slice(0, 20)) {
        if (txMap.size >= 45) break;
        pushTx(tx);
      }
    }
  }

  const sortedDates = (allTxs || []).map((t) => toIsoDate(t.date)).filter(Boolean).sort();

  return {
    transactionCount: allTxs?.length ?? 0,
    dateSpan:
      sortedDates.length > 0
        ? { earliest: sortedDates[0], latest: sortedDates[sortedDates.length - 1] }
        : null,
    balances: balances
      ? {
          balancesConfigured: balances.balancesConfigured,
          balanceSource: balances.balanceSource,
          availableBankBalanceFormatted: balances.availableBankBalanceFormatted,
          effectiveAvailableCashFormatted: balances.effectiveAvailableCashFormatted,
          ledgerBalanceFormatted: balances.ledgerBalanceFormatted,
          protectedReserveFormatted: balances.protectedReserveFormatted,
          monthlyIncomeEstimateFormatted: balances.monthlyIncomeEstimateFormatted,
          note: balances.note,
        }
      : null,
    cashFlow: cashFlow?.hasData
      ? {
          periodLabel: cashFlow.periodLabel,
          totalIncomeFormatted: cashFlow.totalIncomeFormatted,
          totalExpensesFormatted: cashFlow.totalExpensesFormatted,
          netCashFlowFormatted: cashFlow.netCashFlowFormatted,
          savingsRatePct: cashFlow.savingsRatePct,
          isNegativeCashFlow: cashFlow.isNegativeCashFlow,
          upcomingObligationsFormatted: cashFlow.upcomingObligationsFormatted,
          estimatedMonthEndBalanceFormatted: cashFlow.estimatedMonthEndBalanceFormatted || null,
          caveat: cashFlow.caveat || null,
        }
      : null,
    topCategories: (spending?.categoryBreakdown || []).slice(0, 8).map((c) => ({
      category: c.category,
      amountFormatted: c.amountFormatted,
      sharePct: c.sharePct,
      txCount: c.txCount,
    })),
    budgets: budgets?.budgetsConfigured
      ? {
          monthLabel: budgets.monthLabel,
          source: budgets.budgets?.[0]?.sourceLabel || null,
          items: (budgets.budgets || []).slice(0, 8).map((b) => ({
            category: b.category,
            budgetAmountFormatted: b.budgetAmountFormatted,
            actualSpendingFormatted: b.actualSpendingFormatted,
            remainingBudgetFormatted: b.remainingBudgetFormatted,
            utilizationPct: b.utilizationPct,
            isExceeded: b.isExceeded,
          })),
        }
      : null,
    subscriptionsAndRecurring: recurring?.hasData
      ? {
          subscriptionTotalFormatted: recurring.subscriptionTotalFormatted,
          totalMonthlyRecurringFormatted: recurring.totalMonthlyRecurringFormatted,
          totalMonthlyEmiFormatted: recurring.totalMonthlyEmiFormatted,
          subscriptions: (recurring.subscriptions || []).slice(0, 10).map((s) => ({
            name: s.merchant,
            amountFormatted: s.avgAmountFormatted,
            cadence: s.cadence,
            monthsSeen: s.monthsSeen,
            lastPaidDate: s.lastPaidDate || null,
            confidence: s.confidence,
          })),
          otherRecurring: (recurring.recurringPayments || [])
            .filter((r) => r.kind !== 'subscription')
            .slice(0, 8)
            .map((r) => ({
              name: r.merchant,
              kind: r.kind,
              amountFormatted: r.avgAmountFormatted,
              cadence: r.cadence,
              lastPaidDate: r.lastPaidDate || null,
              confidence: r.confidence,
            })),
        }
      : null,
    savingsGoals: goals
      ? {
          goalsConfigured: goals.goalsConfigured,
          inferredMonthlySavings: goals.inferredMonthlySavings || null,
          goals: (goals.goals || []).slice(0, 6),
        }
      : null,
    activeScenario: prevContext?.activeScenario || null,
    recentTransactions: Array.from(txMap.values()),
    currentTurnCalculations: (toolCalls || []).map((tc) => ({
      tool: tc.toolName,
      args: tc.args,
      result: serializeToolResultForContext(tc.toolName, tc.result),
    })),
  };
}

async function runSingleGroqStream({
  apiKey,
  modelId,
  messages,
  useReasoningEffort,
  onDelta,
  fetchImpl,
}) {
  const payload = {
    model: modelId,
    messages,
    stream: true,
    temperature: 0.35,
    max_completion_tokens: 1800,
    ...(useReasoningEffort && modelId.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
  };

  const res = await fetchImpl(GROQ_CHAT_COMPLETIONS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`Groq API ${res.status} (${modelId}): ${errBody.slice(0, 200)}`);
  }

  let text = '';
  const contentType = res.headers?.get?.('content-type') || '';

  if (contentType.includes('application/json') && !res.body) {
    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content || '';
    if (content) {
      text = content;
      await onDelta?.(content);
    }
    return text;
  }

  const reader = res.body?.getReader?.();
  if (!reader) {
    const raw = await res.text();
    const parsed = JSON.parse(raw);
    const content = parsed?.choices?.[0]?.message?.content || '';
    if (content) {
      text = content;
      await onDelta?.(content);
    }
    return text;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  const processLine = async (rawLine) => {
    const line = rawLine.trim();
    if (!line || !line.startsWith('data:')) return;
    const dataStr = line.slice(5).trim();
    if (!dataStr || dataStr === '[DONE]') return;
    let parsed;
    try {
      parsed = JSON.parse(dataStr);
    } catch {
      return;
    }
    const delta = parsed?.choices?.[0]?.delta?.content;
    if (typeof delta === 'string' && delta.length > 0) {
      text += delta;
      await onDelta?.(delta);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      await processLine(line);
    }
  }

  if (buffer.trim()) {
    await processLine(buffer);
  }

  return text;
}

export async function streamGroqAdvisorResponse({
  message,
  priorMessages = [],
  contextPacket,
  onDelta,
  fetchImpl = fetch,
  apiKey = process.env.GROQ_API_KEY,
}) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('GROQ_API_KEY is not configured.');
  }

  const history = (priorMessages || [])
    .slice(-8)
    .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
    .map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: maskPii(m.content).maskedText.slice(0, 800),
    }));

  const messages = [
    { role: 'system', content: ADVISOR_SYSTEM_PROMPT },
    {
      role: 'system',
      content: `[Grounded User Financial Context — Strictly Private to This User]\n${JSON.stringify(contextPacket)}`,
    },
    ...history,
    { role: 'user', content: String(message || '').trim() },
  ];

  const primaryModel = GROQ_CHAT_MODEL_ID;
  const fallbackModel = GROQ_FAST_MODEL_ID;

  try {
    const text = await runSingleGroqStream({
      apiKey: cleanKey,
      modelId: primaryModel,
      messages,
      useReasoningEffort: true,
      onDelta,
      fetchImpl,
    });
    if (text.trim()) {
      return { text, model: primaryModel };
    }
    throw new Error(`Groq primary model ${primaryModel} returned empty content.`);
  } catch (primaryErr) {
    if (fallbackModel && fallbackModel !== primaryModel) {
      const text = await runSingleGroqStream({
        apiKey: cleanKey,
        modelId: fallbackModel,
        messages,
        useReasoningEffort: false,
        onDelta,
        fetchImpl,
      });
      if (text.trim()) {
        return { text, model: fallbackModel };
      }
    }
    throw primaryErr;
  }
}
