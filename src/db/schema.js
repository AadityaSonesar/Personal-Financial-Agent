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
