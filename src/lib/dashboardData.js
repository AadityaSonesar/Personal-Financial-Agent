import { desc, eq } from 'drizzle-orm';
import { connection } from 'next/server';
import { db } from '../db/index.js';
import { budgets, decisions, transactions } from '../db/schema.js';
import {
  buildDeterministicHabits,
  computeBudgetStatus,
  computeFinancialMetrics,
} from '../server/finance/metrics.js';
import { DEFAULT_USER_ID } from './auth.js';
import { buildDashboardViewModel } from './dashboardViewModel.js';

function extractErrorChain(err) {
  const parts = [];
  const queue = [err];
  const seen = new Set();

  while (queue.length > 0 && seen.size < 8) {
    const cur = queue.shift();
    if (!cur || typeof cur !== 'object' || seen.has(cur)) continue;
    seen.add(cur);
    if (cur.code) parts.push(String(cur.code));
    if (cur.message) parts.push(String(cur.message));
    if (cur.cause) queue.push(cur.cause);
    if (cur.sourceError) queue.push(cur.sourceError);
  }

  return parts.join(' ');
}

export async function getDashboardData(userId = DEFAULT_USER_ID) {
  await connection();

  try {
    const [rows, budgetRows, decisionRows] = await Promise.all([
      db
        .select({
          id: transactions.id,
          date: transactions.date,
          description: transactions.description,
          merchant: transactions.merchant,
          category: transactions.category,
          type: transactions.type,
          amountPaise: transactions.amountPaise,
          isRecurring: transactions.isRecurring,
          source: transactions.source,
          status: transactions.status,
        })
        .from(transactions)
        .where(eq(transactions.userId, userId))
        .orderBy(desc(transactions.date), desc(transactions.createdAt)),
      db
        .select({
          id: budgets.id,
          month: budgets.month,
          category: budgets.category,
          suggestedPaise: budgets.suggestedPaise,
          overridePaise: budgets.overridePaise,
          rationale: budgets.rationale,
        })
        .from(budgets)
        .where(eq(budgets.userId, userId)),
      db
        .select({
          id: decisions.id,
          month: decisions.month,
          title: decisions.title,
          impactPaise: decisions.impactPaise,
          reason: decisions.reason,
          status: decisions.status,
          createdAt: decisions.createdAt,
        })
        .from(decisions)
        .where(eq(decisions.userId, userId))
        .orderBy(desc(decisions.createdAt)),
    ]);

    const viewModel = buildDashboardViewModel(rows);
    const metrics = computeFinancialMetrics(rows);
    const habits = buildDeterministicHabits(metrics);
    const latestMonth = metrics.latestMonth;

    const spentByCategory = new Map(
      (metrics.categoryBreakdown || []).map((c) => [c.category, c.latestMonthPaise]),
    );

    const monthBudgets = latestMonth
      ? budgetRows
          .filter((b) => b.month === latestMonth)
          .map((b) => {
            const spentPaise = spentByCategory.get(b.category) ?? 0;
            const capPaise = b.overridePaise ?? b.suggestedPaise;
            const pctUsed = capPaise > 0 ? Math.round((spentPaise / capPaise) * 100) : 0;
            return {
              id: b.id,
              month: b.month,
              category: b.category,
              spentPaise,
              suggestedPaise: b.suggestedPaise,
              overridePaise: b.overridePaise,
              capPaise,
              pctUsed,
              status: computeBudgetStatus(spentPaise, capPaise),
              rationale: b.rationale || '',
            };
          })
          .sort((a, b) => b.spentPaise - a.spentPaise)
      : [];

    const monthDecisions = latestMonth
      ? decisionRows
          .filter((d) => d.month === latestMonth)
          .map((d) => ({
            id: d.id,
            month: d.month,
            title: d.title,
            impactPaise: d.impactPaise,
            reason: d.reason || '',
            status: d.status,
          }))
      : [];

    return {
      ok: true,
      ...viewModel,
      latestMonth,
      habits,
      recurringLeaks: metrics.recurringLeaks,
      budgets: monthBudgets,
      decisions: monthDecisions,
    };
  } catch (err) {
    const chain = extractErrorChain(err);
    const isDns = chain.includes('ENOTFOUND') || chain.includes('getaddrinfo');

    console.warn('[dashboardData] Neon unreachable:', isDns ? 'DNS_ENOTFOUND' : (err?.code || err?.message));

    return {
      ok: false,
      hasData: false,
      errorCode: isDns ? 'DNS_ENOTFOUND' : 'DB_ERROR',
      message: isDns
        ? 'Your local Wi-Fi DNS cannot resolve the Neon database host (*.aws.neon.tech).'
        : 'Unable to connect to Neon PostgreSQL.',
    };
  }
}
