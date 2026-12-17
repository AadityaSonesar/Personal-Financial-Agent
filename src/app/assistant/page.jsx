import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import '../../styles/dashboard.css';
import FinanceChatView from '../../components/FinanceChatView.jsx';
import { getAuthenticatedUser } from '../../lib/auth.js';
import { getTransactionsPage } from '../../lib/dashboardData.js';
import { getAccountBalances } from '../../server/finance/cashflowService.js';
import { getDefaultFinanceRepository } from '../../server/finance/repository.js';
import { getSavingsGoals } from '../../server/finance/savingsService.js';

export const metadata = {
  title: 'AI Assistant — LedgerMind',
  description:
    'Ask natural-language questions about your spending, budgets, affordability, recurring payments, and cash flow.',
};

export default async function AssistantPage() {
  await connection();

  const session = await getAuthenticatedUser().catch(() => null);
  if (!session?.userId) {
    redirect('/login?next=/assistant');
  }

  const userId = session.userId;
  const repo = getDefaultFinanceRepository();

  let threads = [];
  let initialMessages = [];
  let balances = null;
  let goals = [];
  let hasTransactions = false;

  try {
    const [loadedThreads, loadedBalances, loadedGoals, txCheck] = await Promise.all([
      repo.listChatThreads(userId),
      getAccountBalances(repo, userId),
      getSavingsGoals(repo, userId),
      getTransactionsPage({ userId, page: 1, limit: 1 }),
    ]);
    threads = loadedThreads || [];
    balances = loadedBalances;
    goals = loadedGoals?.goals || [];
    hasTransactions = Boolean(txCheck?.ok && txCheck?.hasData);
    if (threads[0]?.id) {
      initialMessages = await repo.getChatMessages(userId, threads[0].id);
    }
  } catch (err) {
    console.warn('[AssistantPage] Could not preload chat state:', err?.message || err);
  }

  return (
    <FinanceChatView
      user={{ uid: session.userId, email: session.email, name: session.name }}
      hasTransactions={hasTransactions}
      initialThreads={threads}
      initialMessages={initialMessages}
      initialThreadId={threads[0]?.id ?? null}
      initialBalances={balances}
      initialGoals={goals}
    />
  );
}
