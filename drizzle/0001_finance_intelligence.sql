-- Personal Finance Intelligence Agent extension tables & Row-Level Security policies

CREATE TABLE IF NOT EXISTS financial_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL DEFAULT 'demo-user',
  available_cash_paise bigint,
  ledger_balance_paise bigint,
  protected_reserve_paise bigint,
  monthly_income_estimate_paise bigint,
  currency text NOT NULL DEFAULT 'INR',
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS financial_profiles_user_idx ON financial_profiles (user_id);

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
);

CREATE INDEX IF NOT EXISTS savings_goals_user_status_idx ON savings_goals (user_id, status);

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
);

CREATE INDEX IF NOT EXISTS obligations_user_status_idx ON obligations (user_id, status);

CREATE TABLE IF NOT EXISTS chat_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL DEFAULT 'demo-user',
  title text NOT NULL DEFAULT 'New conversation',
  context_json text,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS chat_threads_user_updated_idx ON chat_threads (user_id, updated_at);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL,
  user_id text NOT NULL DEFAULT 'demo-user',
  role text NOT NULL,
  content text NOT NULL,
  tool_calls_json text,
  cards_json text,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS chat_messages_user_thread_idx ON chat_messages (user_id, thread_id, created_at);

-- PostgreSQL Row-Level Security (enforces isolation when app.current_user_id session setting is set)
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE obligations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'transactions',
    'budgets',
    'decisions',
    'merchant_rules',
    'statements',
    'financial_profiles',
    'savings_goals',
    'obligations',
    'chat_threads',
    'chat_messages'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS user_isolation_policy ON %I', tbl);
    EXECUTE format(
      'CREATE POLICY user_isolation_policy ON %I USING (current_setting(''app.current_user_id'', true) IS NULL OR current_setting(''app.current_user_id'', true) = '''' OR user_id = current_setting(''app.current_user_id'', true)) WITH CHECK (current_setting(''app.current_user_id'', true) IS NULL OR current_setting(''app.current_user_id'', true) = '''' OR user_id = current_setting(''app.current_user_id'', true))',
      tbl
    );
  END LOOP;
END $$;
