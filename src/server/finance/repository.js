import { randomUUID } from 'node:crypto';
import { and, asc, desc, eq, gte, ilike, lte, or, sql } from 'drizzle-orm';
import {
  budgets,
  chatMessages,
  chatThreads,
  decisions,
  financialProfiles,
  obligations,
  savingsGoals,
  transactions,
} from '../../db/schema.js';
import { inferPaymentMode, toIsoDate } from './formatters.js';

export function assertUserId(userId) {
  if (!userId || typeof userId !== 'string' || !userId.trim()) {
    throw new Error('Authenticated userId is required for all financial operations.');
  }
  return userId.trim();
}

async function loadDefaultDb() {
  const mod = await import('../../db/index.js');
  return mod.db;
}

let extensionTablesPromise = null;

async function ensureFinanceIntelligenceTables(db) {
  if (!extensionTablesPromise) {
    extensionTablesPromise = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS financial_profiles (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id text NOT NULL DEFAULT 'demo-user',
          available_cash_paise bigint,
          ledger_balance_paise bigint,
          protected_reserve_paise bigint,
          monthly_income_estimate_paise bigint,
          currency text NOT NULL DEFAULT 'INR',
          updated_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE UNIQUE INDEX IF NOT EXISTS financial_profiles_user_idx
        ON financial_profiles (user_id)
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS savings_goals (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id text NOT NULL DEFAULT 'demo-user',
          name text NOT NULL,
          target_paise bigint NOT NULL,
          saved_paise bigint NOT NULL DEFAULT 0,
          monthly_contribution_paise bigint,
          target_date date,
          priority text NOT NULL DEFAULT 'medium',
          status text NOT NULL DEFAULT 'active',
          created_at timestamp NOT NULL DEFAULT now(),
          updated_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS savings_goals_user_status_idx
        ON savings_goals (user_id, status)
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS obligations (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id text NOT NULL DEFAULT 'demo-user',
          name text NOT NULL,
          category text NOT NULL DEFAULT 'Other',
          amount_paise bigint NOT NULL,
          due_day integer,
          next_due_date date,
          frequency text NOT NULL DEFAULT 'monthly',
          is_emi boolean NOT NULL DEFAULT false,
          interest_rate_bps integer,
          remaining_months integer,
          status text NOT NULL DEFAULT 'active',
          created_at timestamp NOT NULL DEFAULT now(),
          updated_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS obligations_user_status_idx
        ON obligations (user_id, status)
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS chat_threads (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id text NOT NULL DEFAULT 'demo-user',
          title text NOT NULL DEFAULT 'New conversation',
          context_json text,
          created_at timestamp NOT NULL DEFAULT now(),
          updated_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS chat_threads_user_updated_idx
        ON chat_threads (user_id, updated_at)
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS chat_messages (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          thread_id uuid NOT NULL,
          user_id text NOT NULL DEFAULT 'demo-user',
          role text NOT NULL,
          content text NOT NULL,
          tool_calls_json text,
          cards_json text,
          created_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS chat_messages_user_thread_idx
        ON chat_messages (user_id, thread_id, created_at)
      `);
    })().catch((err) => {
      extensionTablesPromise = null;
      throw err;
    });
  }
  return extensionTablesPromise;
}

export function createDrizzleFinanceRepository(dbInstance = null) {
  const resolveDb = async () => dbInstance || (await loadDefaultDb());
  const resolveExtendedDb = async () => {
    const db = await resolveDb();
    await ensureFinanceIntelligenceTables(db);
    return db;
  };

  return {
    async queryTransactions(userId, filters = {}) {
      const uid = assertUserId(userId);
      const db = await resolveDb();
      const clauses = [eq(transactions.userId, uid)];

      if (filters.transactionId) {
        clauses.push(eq(transactions.id, filters.transactionId));
      }
      if (filters.merchant) {
        const pat = `%${filters.merchant.trim()}%`;
        clauses.push(or(ilike(transactions.merchant, pat), ilike(transactions.description, pat)));
      }
      if (filters.category) {
        clauses.push(ilike(transactions.category, filters.category.trim()));
      }
      if (filters.type && filters.type !== 'all') {
        clauses.push(eq(transactions.type, filters.type));
      }
      if (Number.isFinite(filters.minAmountPaise)) {
        clauses.push(gte(transactions.amountPaise, Math.round(filters.minAmountPaise)));
      }
      if (Number.isFinite(filters.maxAmountPaise)) {
        clauses.push(lte(transactions.amountPaise, Math.round(filters.maxAmountPaise)));
      }
      if (filters.startDate) {
        clauses.push(gte(transactions.date, toIsoDate(filters.startDate)));
      }
      if (filters.endDate) {
        clauses.push(lte(transactions.date, toIsoDate(filters.endDate)));
      }
      if (filters.reference) {
        const pat = `%${filters.reference.trim()}%`;
        clauses.push(or(ilike(transactions.hash, pat), ilike(transactions.description, pat)));
      }
      if (filters.keyword) {
        const pat = `%${filters.keyword.trim()}%`;
        clauses.push(
          or(
            ilike(transactions.description, pat),
            ilike(transactions.merchant, pat),
            ilike(transactions.category, pat),
          ),
        );
      }

      const orderCols =
        filters.sort === 'oldest'
          ? [asc(transactions.date), asc(transactions.createdAt)]
          : filters.sort === 'amount_desc'
            ? [desc(transactions.amountPaise), desc(transactions.date)]
            : filters.sort === 'amount_asc'
              ? [asc(transactions.amountPaise), desc(transactions.date)]
              : [desc(transactions.date), desc(transactions.createdAt)];

      const rows = await db
        .select({
          id: transactions.id,
          userId: transactions.userId,
          date: transactions.date,
          description: transactions.description,
          merchant: transactions.merchant,
          category: transactions.category,
          type: transactions.type,
          amountPaise: transactions.amountPaise,
          isRecurring: transactions.isRecurring,
          source: transactions.source,
          status: transactions.status,
          hash: transactions.hash,
          createdAt: transactions.createdAt,
        })
        .from(transactions)
        .where(and(...clauses))
        .orderBy(...orderCols);

      return rows;
    },

    async getTransactionById(userId, transactionId) {
      const uid = assertUserId(userId);
      const db = await resolveDb();
      const rows = await db
        .select()
        .from(transactions)
        .where(and(eq(transactions.userId, uid), eq(transactions.id, transactionId)))
        .limit(1);
      return rows[0] ?? null;
    },

    async getAllUserTransactions(userId, range = {}) {
      return this.queryTransactions(userId, {
        startDate: range.startDate,
        endDate: range.endDate,
        sort: 'newest',
      });
    },

    async getUserBudgets(userId, { month, category } = {}) {
      const uid = assertUserId(userId);
      const db = await resolveDb();
      const clauses = [eq(budgets.userId, uid)];
      if (month) clauses.push(eq(budgets.month, month));
      if (category) clauses.push(ilike(budgets.category, category.trim()));
      return db.select().from(budgets).where(and(...clauses));
    },

    async getUserDecisions(userId, { month } = {}) {
      const uid = assertUserId(userId);
      const db = await resolveDb();
      const clauses = [eq(decisions.userId, uid)];
      if (month) clauses.push(eq(decisions.month, month));
      return db.select().from(decisions).where(and(...clauses)).orderBy(desc(decisions.createdAt));
    },

    async getFinancialProfile(userId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .select()
        .from(financialProfiles)
        .where(eq(financialProfiles.userId, uid))
        .limit(1);
      return rows[0] ?? null;
    },

    async upsertFinancialProfile(userId, patch) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const now = new Date();
      const existing = await this.getFinancialProfile(uid);
      const values = {
        userId: uid,
        availableCashPaise:
          patch.availableCashPaise !== undefined
            ? patch.availableCashPaise
            : (existing?.availableCashPaise ?? null),
        ledgerBalancePaise:
          patch.ledgerBalancePaise !== undefined
            ? patch.ledgerBalancePaise
            : (existing?.ledgerBalancePaise ?? null),
        protectedReservePaise:
          patch.protectedReservePaise !== undefined
            ? patch.protectedReservePaise
            : (existing?.protectedReservePaise ?? null),
        monthlyIncomeEstimatePaise:
          patch.monthlyIncomeEstimatePaise !== undefined
            ? patch.monthlyIncomeEstimatePaise
            : (existing?.monthlyIncomeEstimatePaise ?? null),
        currency: 'INR',
        updatedAt: now,
      };

      const rows = await db
        .insert(financialProfiles)
        .values(values)
        .onConflictDoUpdate({
          target: [financialProfiles.userId],
          set: {
            availableCashPaise: values.availableCashPaise,
            ledgerBalancePaise: values.ledgerBalancePaise,
            protectedReservePaise: values.protectedReservePaise,
            monthlyIncomeEstimatePaise: values.monthlyIncomeEstimatePaise,
            updatedAt: now,
          },
        })
        .returning();

      return rows[0];
    },

    async getSavingsGoals(userId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      return db
        .select()
        .from(savingsGoals)
        .where(eq(savingsGoals.userId, uid))
        .orderBy(desc(savingsGoals.createdAt));
    },

    async createSavingsGoal(userId, goal) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .insert(savingsGoals)
        .values({
          userId: uid,
          name: goal.name,
          targetPaise: Math.round(goal.targetPaise),
          savedPaise: Math.round(goal.savedPaise ?? 0),
          monthlyContributionPaise:
            goal.monthlyContributionPaise != null ? Math.round(goal.monthlyContributionPaise) : null,
          targetDate: goal.targetDate || null,
          priority: goal.priority || 'medium',
          status: goal.status || 'active',
        })
        .returning();
      return rows[0];
    },

    async deleteSavingsGoal(userId, goalId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .delete(savingsGoals)
        .where(and(eq(savingsGoals.userId, uid), eq(savingsGoals.id, goalId)))
        .returning();
      return rows[0] ?? null;
    },

    async getObligations(userId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      return db
        .select()
        .from(obligations)
        .where(and(eq(obligations.userId, uid), eq(obligations.status, 'active')))
        .orderBy(asc(obligations.dueDay));
    },

    async createObligation(userId, ob) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .insert(obligations)
        .values({
          userId: uid,
          name: ob.name,
          category: ob.category || 'Other',
          amountPaise: Math.round(ob.amountPaise),
          dueDay: ob.dueDay ?? null,
          nextDueDate: ob.nextDueDate || null,
          frequency: ob.frequency || 'monthly',
          isEmi: Boolean(ob.isEmi),
          interestRateBps: ob.interestRateBps ?? null,
          remainingMonths: ob.remainingMonths ?? null,
          status: ob.status || 'active',
        })
        .returning();
      return rows[0];
    },

    async deleteObligation(userId, obligationId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .delete(obligations)
        .where(and(eq(obligations.userId, uid), eq(obligations.id, obligationId)))
        .returning();
      return rows[0] ?? null;
    },

    async listChatThreads(userId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      return db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.userId, uid))
        .orderBy(desc(chatThreads.updatedAt));
    },

    async getChatThread(userId, threadId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .select()
        .from(chatThreads)
        .where(and(eq(chatThreads.userId, uid), eq(chatThreads.id, threadId)))
        .limit(1);
      return rows[0] ?? null;
    },

    async createChatThread(userId, { title = 'New conversation', contextJson = null } = {}) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const rows = await db
        .insert(chatThreads)
        .values({
          userId: uid,
          title: String(title || 'New conversation').slice(0, 120),
          contextJson,
        })
        .returning();
      return rows[0];
    },

    async updateChatThread(userId, threadId, patch) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const updateSet = { updatedAt: new Date() };
      if (patch.title !== undefined) updateSet.title = String(patch.title).slice(0, 120);
      if (patch.contextJson !== undefined) updateSet.contextJson = patch.contextJson;

      const rows = await db
        .update(chatThreads)
        .set(updateSet)
        .where(and(eq(chatThreads.userId, uid), eq(chatThreads.id, threadId)))
        .returning();
      return rows[0] ?? null;
    },

    async deleteChatThread(userId, threadId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      await db
        .delete(chatMessages)
        .where(and(eq(chatMessages.userId, uid), eq(chatMessages.threadId, threadId)));
      const rows = await db
        .delete(chatThreads)
        .where(and(eq(chatThreads.userId, uid), eq(chatThreads.id, threadId)))
        .returning();
      return rows[0] ?? null;
    },

    async getChatMessages(userId, threadId) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      return db
        .select()
        .from(chatMessages)
        .where(and(eq(chatMessages.userId, uid), eq(chatMessages.threadId, threadId)))
        .orderBy(asc(chatMessages.createdAt));
    },

    async appendChatMessage(userId, msg) {
      const uid = assertUserId(userId);
      const db = await resolveExtendedDb();
      const thread = await this.getChatThread(uid, msg.threadId);
      if (!thread) {
        throw new Error('Chat thread not found for authenticated user.');
      }
      const rows = await db
        .insert(chatMessages)
        .values({
          threadId: msg.threadId,
          userId: uid,
          role: msg.role,
          content: msg.content,
          toolCallsJson: msg.toolCallsJson ?? null,
          cardsJson: msg.cardsJson ?? null,
        })
        .returning();
      await db
        .update(chatThreads)
        .set({ updatedAt: new Date() })
        .where(and(eq(chatThreads.userId, uid), eq(chatThreads.id, msg.threadId)));
      return rows[0];
    },
  };
}

let cachedDefaultRepo = null;
export function getDefaultFinanceRepository() {
  if (!cachedDefaultRepo) {
    cachedDefaultRepo = createDrizzleFinanceRepository();
  }
  return cachedDefaultRepo;
}

/**
 * Deterministic in-memory repository implementing strict userId scoping for unit & isolation tests.
 */
export function createInMemoryFinanceRepository(initial = {}) {
  const state = {
    transactions: [...(initial.transactions || [])],
    budgets: [...(initial.budgets || [])],
    decisions: [...(initial.decisions || [])],
    financialProfiles: [...(initial.financialProfiles || [])],
    savingsGoals: [...(initial.savingsGoals || [])],
    obligations: [...(initial.obligations || [])],
    chatThreads: [...(initial.chatThreads || [])],
    chatMessages: [...(initial.chatMessages || [])],
  };

  return {
    state,

    async queryTransactions(userId, filters = {}) {
      const uid = assertUserId(userId);
      let rows = state.transactions.filter((t) => t.userId === uid);

      if (filters.transactionId) {
        rows = rows.filter((t) => t.id === filters.transactionId);
      }
      if (filters.merchant) {
        const q = filters.merchant.trim().toLowerCase();
        rows = rows.filter(
          (t) =>
            String(t.merchant || '').toLowerCase().includes(q) ||
            String(t.description || '').toLowerCase().includes(q),
        );
      }
      if (filters.category) {
        const q = filters.category.trim().toLowerCase();
        rows = rows.filter((t) => String(t.category || '').toLowerCase() === q);
      }
      if (filters.type && filters.type !== 'all') {
        rows = rows.filter((t) => String(t.type || '').toLowerCase() === filters.type);
      }
      if (Number.isFinite(filters.minAmountPaise)) {
        rows = rows.filter((t) => Number(t.amountPaise) >= Math.round(filters.minAmountPaise));
      }
      if (Number.isFinite(filters.maxAmountPaise)) {
        rows = rows.filter((t) => Number(t.amountPaise) <= Math.round(filters.maxAmountPaise));
      }
      if (filters.startDate) {
        const s = toIsoDate(filters.startDate);
        rows = rows.filter((t) => toIsoDate(t.date) >= s);
      }
      if (filters.endDate) {
        const e = toIsoDate(filters.endDate);
        rows = rows.filter((t) => toIsoDate(t.date) <= e);
      }
      if (filters.paymentMode) {
        const wanted = filters.paymentMode.trim().toLowerCase();
        rows = rows.filter((t) => {
          const mode = inferPaymentMode(t.description, t.source);
          return mode && mode.toLowerCase() === wanted;
        });
      }
      if (filters.reference) {
        const q = filters.reference.trim().toLowerCase();
        rows = rows.filter(
          (t) =>
            String(t.hash || '').toLowerCase().includes(q) ||
            String(t.description || '').toLowerCase().includes(q),
        );
      }
      if (filters.keyword) {
        const q = filters.keyword.trim().toLowerCase();
        rows = rows.filter(
          (t) =>
            String(t.description || '').toLowerCase().includes(q) ||
            String(t.merchant || '').toLowerCase().includes(q) ||
            String(t.category || '').toLowerCase().includes(q),
        );
      }

      const sorted = [...rows].sort((a, b) => {
        if (filters.sort === 'oldest') return toIsoDate(a.date).localeCompare(toIsoDate(b.date));
        if (filters.sort === 'amount_desc') return Number(b.amountPaise) - Number(a.amountPaise);
        if (filters.sort === 'amount_asc') return Number(a.amountPaise) - Number(b.amountPaise);
        return toIsoDate(b.date).localeCompare(toIsoDate(a.date));
      });

      return sorted;
    },

    async getTransactionById(userId, transactionId) {
      const uid = assertUserId(userId);
      return state.transactions.find((t) => t.userId === uid && t.id === transactionId) ?? null;
    },

    async getAllUserTransactions(userId, range = {}) {
      return this.queryTransactions(userId, {
        startDate: range.startDate,
        endDate: range.endDate,
        sort: 'newest',
      });
    },

    async getUserBudgets(userId, { month, category } = {}) {
      const uid = assertUserId(userId);
      return state.budgets.filter((b) => {
        if (b.userId !== uid) return false;
        if (month && b.month !== month) return false;
        if (category && String(b.category || '').toLowerCase() !== category.trim().toLowerCase()) {
          return false;
        }
        return true;
      });
    },

    async getUserDecisions(userId, { month } = {}) {
      const uid = assertUserId(userId);
      return state.decisions.filter((d) => d.userId === uid && (!month || d.month === month));
    },

    async getFinancialProfile(userId) {
      const uid = assertUserId(userId);
      return state.financialProfiles.find((p) => p.userId === uid) ?? null;
    },

    async upsertFinancialProfile(userId, patch) {
      const uid = assertUserId(userId);
      const existing = state.financialProfiles.find((p) => p.userId === uid);
      if (existing) {
        Object.assign(existing, patch, { updatedAt: new Date() });
        return existing;
      }
      const created = {
        id: randomUUID(),
        userId: uid,
        availableCashPaise: patch.availableCashPaise ?? null,
        ledgerBalancePaise: patch.ledgerBalancePaise ?? null,
        protectedReservePaise: patch.protectedReservePaise ?? null,
        monthlyIncomeEstimatePaise: patch.monthlyIncomeEstimatePaise ?? null,
        currency: 'INR',
        updatedAt: new Date(),
      };
      state.financialProfiles.push(created);
      return created;
    },

    async getSavingsGoals(userId) {
      const uid = assertUserId(userId);
      return state.savingsGoals.filter((g) => g.userId === uid);
    },

    async createSavingsGoal(userId, goal) {
      const uid = assertUserId(userId);
      const row = {
        id: goal.id || randomUUID(),
        userId: uid,
        name: goal.name,
        targetPaise: Math.round(goal.targetPaise),
        savedPaise: Math.round(goal.savedPaise ?? 0),
        monthlyContributionPaise: goal.monthlyContributionPaise ?? null,
        targetDate: goal.targetDate || null,
        priority: goal.priority || 'medium',
        status: goal.status || 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.savingsGoals.push(row);
      return row;
    },

    async deleteSavingsGoal(userId, goalId) {
      const uid = assertUserId(userId);
      const idx = state.savingsGoals.findIndex((g) => g.userId === uid && g.id === goalId);
      if (idx === -1) return null;
      return state.savingsGoals.splice(idx, 1)[0];
    },

    async getObligations(userId) {
      const uid = assertUserId(userId);
      return state.obligations.filter((o) => o.userId === uid && (o.status ?? 'active') === 'active');
    },

    async createObligation(userId, ob) {
      const uid = assertUserId(userId);
      const row = {
        id: ob.id || randomUUID(),
        userId: uid,
        name: ob.name,
        category: ob.category || 'Other',
        amountPaise: Math.round(ob.amountPaise),
        dueDay: ob.dueDay ?? null,
        nextDueDate: ob.nextDueDate || null,
        frequency: ob.frequency || 'monthly',
        isEmi: Boolean(ob.isEmi),
        interestRateBps: ob.interestRateBps ?? null,
        remainingMonths: ob.remainingMonths ?? null,
        status: ob.status || 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.obligations.push(row);
      return row;
    },

    async deleteObligation(userId, obligationId) {
      const uid = assertUserId(userId);
      const idx = state.obligations.findIndex((o) => o.userId === uid && o.id === obligationId);
      if (idx === -1) return null;
      return state.obligations.splice(idx, 1)[0];
    },

    async listChatThreads(userId) {
      const uid = assertUserId(userId);
      return state.chatThreads
        .filter((t) => t.userId === uid)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    },

    async getChatThread(userId, threadId) {
      const uid = assertUserId(userId);
      return state.chatThreads.find((t) => t.userId === uid && t.id === threadId) ?? null;
    },

    async createChatThread(userId, { title = 'New conversation', contextJson = null } = {}) {
      const uid = assertUserId(userId);
      const now = new Date();
      const thread = {
        id: randomUUID(),
        userId: uid,
        title,
        contextJson,
        createdAt: now,
        updatedAt: now,
      };
      state.chatThreads.push(thread);
      return thread;
    },

    async updateChatThread(userId, threadId, patch) {
      const uid = assertUserId(userId);
      const t = state.chatThreads.find((x) => x.userId === uid && x.id === threadId);
      if (!t) return null;
      if (patch.title !== undefined) t.title = patch.title;
      if (patch.contextJson !== undefined) t.contextJson = patch.contextJson;
      t.updatedAt = new Date();
      return t;
    },

    async deleteChatThread(userId, threadId) {
      const uid = assertUserId(userId);
      const idx = state.chatThreads.findIndex((t) => t.userId === uid && t.id === threadId);
      if (idx === -1) return null;
      state.chatMessages = state.chatMessages.filter(
        (m) => !(m.userId === uid && m.threadId === threadId),
      );
      return state.chatThreads.splice(idx, 1)[0];
    },

    async getChatMessages(userId, threadId) {
      const uid = assertUserId(userId);
      return state.chatMessages
        .filter((m) => m.userId === uid && m.threadId === threadId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    },

    async appendChatMessage(userId, msg) {
      const uid = assertUserId(userId);
      const thread = state.chatThreads.find((t) => t.userId === uid && t.id === msg.threadId);
      if (!thread) {
        throw new Error('Chat thread not found for authenticated user.');
      }
      const now = new Date();
      const row = {
        id: randomUUID(),
        threadId: msg.threadId,
        userId: uid,
        role: msg.role,
        content: msg.content,
        toolCallsJson: msg.toolCallsJson ?? null,
        cardsJson: msg.cardsJson ?? null,
        createdAt: now,
      };
      state.chatMessages.push(row);
      thread.updatedAt = now;
      return row;
    },
  };
}
