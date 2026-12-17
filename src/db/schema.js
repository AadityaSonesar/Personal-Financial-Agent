import {
  bigint,
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const transactions = pgTable(
  'transactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    date: date('date').notNull(),
    description: text('description'),
    merchant: text('merchant'),
    category: text('category'),
    type: text('type').notNull(),
    amountPaise: bigint('amount_paise', { mode: 'number' }).notNull(),
    isRecurring: boolean('is_recurring').default(false).notNull(),
    source: text('source').notNull(),
    status: text('status').default('completed').notNull(),
    hash: text('hash').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('transactions_user_hash_idx').on(t.userId, t.hash),
    index('transactions_user_date_idx').on(t.userId, t.date),
  ],
);

export const budgets = pgTable(
  'budgets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    month: text('month').notNull(),
    category: text('category').notNull(),
    suggestedPaise: bigint('suggested_paise', { mode: 'number' }).notNull(),
    overridePaise: bigint('override_paise', { mode: 'number' }),
    rationale: text('rationale'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('budgets_user_month_category_idx').on(t.userId, t.month, t.category),
  ],
);

export const decisions = pgTable('decisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().default('demo-user'),
  month: text('month').notNull(),
  title: text('title').notNull(),
  impactPaise: bigint('impact_paise', { mode: 'number' }).notNull(),
  reason: text('reason'),
  status: text('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const merchantRules = pgTable(
  'merchant_rules',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    pattern: text('pattern').notNull(),
    merchant: text('merchant').notNull(),
    category: text('category').notNull(),
    source: text('source').default('rule').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('merchant_rules_user_pattern_idx').on(t.userId, t.pattern),
  ],
);

export const statements = pgTable('statements', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().default('demo-user'),
  fileName: text('file_name').notNull(),
  source: text('source').notNull(),
  periodStart: date('period_start'),
  periodEnd: date('period_end'),
  rowCount: integer('row_count').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const financialProfiles = pgTable(
  'financial_profiles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    availableCashPaise: bigint('available_cash_paise', { mode: 'number' }),
    ledgerBalancePaise: bigint('ledger_balance_paise', { mode: 'number' }),
    protectedReservePaise: bigint('protected_reserve_paise', { mode: 'number' }),
    monthlyIncomeEstimatePaise: bigint('monthly_income_estimate_paise', { mode: 'number' }),
    currency: text('currency').default('INR').notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('financial_profiles_user_idx').on(t.userId)],
);

export const savingsGoals = pgTable(
  'savings_goals',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    name: text('name').notNull(),
    targetPaise: bigint('target_paise', { mode: 'number' }).notNull(),
    savedPaise: bigint('saved_paise', { mode: 'number' }).default(0).notNull(),
    monthlyContributionPaise: bigint('monthly_contribution_paise', { mode: 'number' }),
    targetDate: date('target_date'),
    priority: text('priority').default('medium').notNull(),
    status: text('status').default('active').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('savings_goals_user_status_idx').on(t.userId, t.status)],
);

export const obligations = pgTable(
  'obligations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    name: text('name').notNull(),
    category: text('category').default('Other').notNull(),
    amountPaise: bigint('amount_paise', { mode: 'number' }).notNull(),
    dueDay: integer('due_day'),
    nextDueDate: date('next_due_date'),
    frequency: text('frequency').default('monthly').notNull(),
    isEmi: boolean('is_emi').default(false).notNull(),
    interestRateBps: integer('interest_rate_bps'),
    remainingMonths: integer('remaining_months'),
    status: text('status').default('active').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('obligations_user_status_idx').on(t.userId, t.status)],
);

export const chatThreads = pgTable(
  'chat_threads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().default('demo-user'),
    title: text('title').default('New conversation').notNull(),
    contextJson: text('context_json'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('chat_threads_user_updated_idx').on(t.userId, t.updatedAt)],
);

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id').notNull(),
    userId: text('user_id').notNull().default('demo-user'),
    role: text('role').notNull(),
    content: text('content').notNull(),
    toolCallsJson: text('tool_calls_json'),
    cardsJson: text('cards_json'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('chat_messages_user_thread_idx').on(t.userId, t.threadId, t.createdAt)],
);
