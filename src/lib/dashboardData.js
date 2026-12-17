import { and, asc, count, desc, eq, ilike, or } from 'drizzle-orm';
import { connection } from 'next/server';
import { db } from '../db/index.js';
import { budgets, decisions, transactions } from '../db/schema.js';
import {
  buildDeterministicHabits,
  computeBudgetStatus,
  computeFinancialMetrics,
} from '../server/finance/metrics.js';
import { getAccountBalances } from '../server/finance/cashflowService.js';
import { getDefaultFinanceRepository } from '../server/finance/repository.js';
import { assertAuthenticatedUserId } from './auth.js';
import { buildDashboardViewModel } from './dashboardViewModel.js';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthLabel(ym) {
  if (!ym || typeof ym !== 'string' || !ym.includes('-')) return '';
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_SHORT[(m || 1) - 1]} ${y}`;
}

function formatDisplayDate(val) {
  const iso = val instanceof Date ? val.toISOString().slice(0, 10) : String(val ?? '').slice(0, 10);
  const [y, m, d] = iso.split('-');
  return { iso, display: y && m && d ? `${d}/${m}/${y}` : iso };
}

function capitalize(str) {
  const s = String(str ?? '').trim();
  return s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : 'Completed';
}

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

function buildDbErrorResponse(err) {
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

function formatInsightsArtifacts(metrics, budgetRows, decisionRows) {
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

  return { monthBudgets, monthDecisions };
}

export async function getDashboardData(userId) {
  const safeUserId = assertAuthenticatedUserId(userId);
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
        .where(eq(transactions.userId, safeUserId))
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
        .where(eq(budgets.userId, safeUserId)),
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
        .where(eq(decisions.userId, safeUserId))
        .orderBy(desc(decisions.createdAt)),
    ]);

    const viewModel = buildDashboardViewModel(rows);
    const metrics = computeFinancialMetrics(rows);
    const habits = buildDeterministicHabits(metrics);
    const { monthBudgets, monthDecisions } = formatInsightsArtifacts(metrics, budgetRows, decisionRows);

    return {
      ok: true,
      ...viewModel,
      latestMonth: metrics.latestMonth,
      habits,
      recurringLeaks: metrics.recurringLeaks,
      budgets: monthBudgets,
      decisions: monthDecisions,
    };
  } catch (err) {
    return buildDbErrorResponse(err);
  }
}

export async function getOverviewData(userId) {
  const safeUserId = assertAuthenticatedUserId(userId);
  await connection();

  try {
    const [rows, balances] = await Promise.all([
      db
        .select({
          date: transactions.date,
          description: transactions.description,
          merchant: transactions.merchant,
          category: transactions.category,
          type: transactions.type,
          amountPaise: transactions.amountPaise,
          status: transactions.status,
        })
        .from(transactions)
        .where(eq(transactions.userId, safeUserId))
        .orderBy(desc(transactions.date), desc(transactions.createdAt)),
      getAccountBalances(getDefaultFinanceRepository(), safeUserId).catch(() => null),
    ]);

    const viewModel = buildDashboardViewModel(rows, { includeTransactions: false });

    return {
      ok: true,
      ...viewModel,
      balances,
    };
  } catch (err) {
    return buildDbErrorResponse(err);
  }
}

export async function getInsightsData(userId) {
  const safeUserId = assertAuthenticatedUserId(userId);
  await connection();

  try {
    const [rows, budgetRows, decisionRows] = await Promise.all([
      db
        .select({
          date: transactions.date,
          merchant: transactions.merchant,
          category: transactions.category,
          type: transactions.type,
          amountPaise: transactions.amountPaise,
          isRecurring: transactions.isRecurring,
        })
        .from(transactions)
        .where(eq(transactions.userId, safeUserId)),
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
        .where(eq(budgets.userId, safeUserId)),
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
        .where(eq(decisions.userId, safeUserId))
        .orderBy(desc(decisions.createdAt)),
    ]);

    const metrics = computeFinancialMetrics(rows);
    const habits = buildDeterministicHabits(metrics);
    const { monthBudgets, monthDecisions } = formatInsightsArtifacts(metrics, budgetRows, decisionRows);
    const recurringMonthlyPaise = (metrics.recurringLeaks || []).reduce(
      (sum, item) => sum + (Number(item.monthlyEstimatePaise) || 0),
      0,
    );

    const latest = metrics.latestSummary;
    const prev = metrics.previousSummary;

    const snapshot = latest
      ? {
          monthLabel: formatMonthLabel(metrics.latestMonth),
          previousMonthLabel: prev ? formatMonthLabel(prev.month) : null,
          incomePaise: latest.incomePaise,
          expensePaise: latest.expensePaise,
          netPaise: latest.netPaise,
          savingsRatePct: latest.savingsRatePct,
          healthScore: latest.healthScore,
          expenseDeltaPct: metrics.expenseDeltaPct,
          incomeDeltaPct: metrics.incomeDeltaPct,
          recurringMonthlyPaise,
          topCategory: metrics.categoryBreakdown?.[0] || null,
        }
      : null;

    return {
      ok: true,
      hasData: metrics.hasData,
      totalCount: rows.length,
      latestMonth: metrics.latestMonth,
      snapshot,
      habits,
      recurringLeaks: metrics.recurringLeaks || [],
      topMerchants: (metrics.topMerchants || []).slice(0, 6),
      budgets: monthBudgets,
      decisions: monthDecisions,
    };
  } catch (err) {
    return buildDbErrorResponse(err);
  }
}

export async function getTransactionsPage({
  userId,
  page = 1,
  limit = 50,
  search = '',
  category = 'All',
  sort = 'newest',
} = {}) {
  const safeUserId = assertAuthenticatedUserId(userId);
  await connection();

  try {
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 50));
    let safePage = Math.max(1, Number(page) || 1);
    const trimmedSearch = String(search ?? '').trim();
    const safeCategory = String(category ?? 'All').trim() || 'All';

    const filters = [eq(transactions.userId, safeUserId)];
    if (safeCategory !== 'All') {
      filters.push(eq(transactions.category, safeCategory));
    }
    if (trimmedSearch.length > 0) {
      const pattern = `%${trimmedSearch}%`;
      filters.push(
        or(
          ilike(transactions.description, pattern),
          ilike(transactions.merchant, pattern),
          ilike(transactions.category, pattern),
        ),
      );
    }

    const whereClause = and(...filters);

    const orderCols =
      sort === 'high'
        ? [desc(transactions.amountPaise), desc(transactions.date)]
        : sort === 'low'
          ? [asc(transactions.amountPaise), desc(transactions.date)]
          : [desc(transactions.date), desc(transactions.createdAt)];

    const [filteredCountRes, totalCountRes, categoryRows, initialRows] = await Promise.all([
      db.select({ total: count() }).from(transactions).where(whereClause),
      db.select({ total: count() }).from(transactions).where(eq(transactions.userId, safeUserId)),
      db
        .selectDistinct({ category: transactions.category })
        .from(transactions)
        .where(eq(transactions.userId, safeUserId)),
      db
        .select({
          id: transactions.id,
          date: transactions.date,
          description: transactions.description,
          merchant: transactions.merchant,
          category: transactions.category,
          type: transactions.type,
          amountPaise: transactions.amountPaise,
          status: transactions.status,
        })
        .from(transactions)
        .where(whereClause)
        .orderBy(...orderCols)
        .limit(safeLimit)
        .offset((safePage - 1) * safeLimit),
    ]);

    const totalCount = Number(filteredCountRes[0]?.total ?? 0);
    const totalAllCount = Number(totalCountRes[0]?.total ?? 0);
    const totalPages = Math.max(1, Math.ceil(totalCount / safeLimit));

    let rawRows = initialRows;
    if (safePage > totalPages) {
      safePage = totalPages;
      rawRows = await db
        .select({
          id: transactions.id,
          date: transactions.date,
          description: transactions.description,
          merchant: transactions.merchant,
          category: transactions.category,
          type: transactions.type,
          amountPaise: transactions.amountPaise,
          status: transactions.status,
        })
        .from(transactions)
        .where(whereClause)
        .orderBy(...orderCols)
        .limit(safeLimit)
        .offset((safePage - 1) * safeLimit);
    }

    const categories = categoryRows
      .map((c) => c.category)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    const items = rawRows.map((r) => {
      const { iso, display } = formatDisplayDate(r.date);
      const isCredit = String(r.type ?? '').toLowerCase() === 'credit';
      return {
        id: String(r.id),
        date: display,
        iso,
        desc: r.description || r.merchant || 'Transaction',
        category: r.category || 'Uncategorized',
        type: isCredit ? 'Credit' : 'Debit',
        amount: Math.round(Number(r.amountPaise ?? 0) / 100),
        party: r.merchant || '—',
        status: capitalize(r.status || 'completed'),
      };
    });

    return {
      ok: true,
      hasData: totalAllCount > 0,
      transactions: items,
      categories,
      pagination: {
        page: safePage,
        limit: safeLimit,
        totalCount,
        totalAllCount,
        totalPages,
        hasPrev: safePage > 1,
        hasNext: safePage < totalPages,
      },
    };
  } catch (err) {
    return buildDbErrorResponse(err);
  }
}
