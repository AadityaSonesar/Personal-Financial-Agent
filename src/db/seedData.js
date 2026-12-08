import { DEFAULT_USER_ID } from '../lib/auth.js';

const tx = (date, description, merchant, category, type, amountRupees, opts = {}) => ({
  userId: DEFAULT_USER_ID,
  date,
  description,
  merchant,
  category,
  type,
  amountPaise: Math.round(amountRupees * 100),
  isRecurring: Boolean(opts.isRecurring),
  source: 'seed',
  status: opts.status ?? 'completed',
  hash: opts.hash ?? `seed-${date}-${description.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}`,
});

export const SEED_TRANSACTIONS = [
  // October 2025
  tx('2025-10-01', 'Monthly Salary Credit', 'Employer Payroll', 'Income', 'credit', 86000, { isRecurring: true }),
  tx('2025-10-05', 'Monthly Rent & Maintenance', 'Prestige Residency', 'Housing & Utilities', 'debit', 18200, { isRecurring: true }),
  tx('2025-10-12', 'Groceries & Household', 'BigBasket', 'Groceries', 'debit', 16200),
  tx('2025-10-19', 'Dining & Food Orders', 'Swiggy', 'Food delivery', 'debit', 9800),
  tx('2025-10-25', 'Fuel & Metro Commute', 'Shell / Namma Metro', 'Transport', 'debit', 8200),

  // November 2025
  tx('2025-11-01', 'Monthly Salary Credit', 'Employer Payroll', 'Income', 'credit', 88500, { isRecurring: true }),
  tx('2025-11-05', 'Monthly Rent & Maintenance', 'Prestige Residency', 'Housing & Utilities', 'debit', 17800, { isRecurring: true }),
  tx('2025-11-11', 'Groceries & Fresh Produce', 'Blinkit', 'Groceries', 'debit', 15400),
  tx('2025-11-18', 'Evening Food Delivery', 'Zomato', 'Food delivery', 'debit', 9100),
  tx('2025-11-24', 'Annual Cloud & Media Plans', 'Apple / Spotify', 'Subscriptions', 'debit', 7800, { isRecurring: true }),

  // December 2025
  tx('2025-12-01', 'Monthly Salary Credit', 'Employer Payroll', 'Income', 'credit', 91200, { isRecurring: true }),
  tx('2025-12-04', 'Monthly Rent & Utilities', 'Prestige Residency', 'Housing & Utilities', 'debit', 17600, { isRecurring: true }),
  tx('2025-12-10', 'Monthly Grocery Stockup', 'DMart', 'Groceries', 'debit', 15100),
  tx('2025-12-17', 'Holiday Food Orders', 'Swiggy', 'Food delivery', 'debit', 8800),
  tx('2025-12-23', 'Cab & Intercity Travel', 'Uber / RedBus', 'Transport', 'debit', 7400),

  // January 2026
  tx('2026-01-01', 'Monthly Salary Credit', 'Employer Payroll', 'Income', 'credit', 92000, { isRecurring: true }),
  tx('2026-01-05', 'Monthly Rent & Fiber', 'Prestige / ACT', 'Housing & Utilities', 'debit', 17400, { isRecurring: true }),
  tx('2026-01-12', 'Weekly Grocery Restock', 'BigBasket', 'Groceries', 'debit', 15800),
  tx('2026-01-19', 'Workweek Lunch Orders', 'Zomato', 'Food delivery', 'debit', 9200),
  tx('2026-01-26', 'Fuel & Cab Commutes', 'IndianOil / Uber', 'Transport', 'debit', 7000),

  // February 2026
  tx('2026-02-01', 'Monthly Salary Credit', 'Employer Payroll', 'Income', 'credit', 95000, { isRecurring: true }),
  tx('2026-02-05', 'Monthly Rent & Power', 'Prestige / BESCOM', 'Housing & Utilities', 'debit', 17200, { isRecurring: true }),
  tx('2026-02-11', 'Supermarket & Pantry', 'Blinkit', 'Groceries', 'debit', 15200),
  tx('2026-02-18', 'Dinner & Cafe Delivery', 'Swiggy', 'Food delivery', 'debit', 8600),
  tx('2026-02-24', 'Streaming & Dev Tools', 'Apple / Cloudflare', 'Subscriptions', 'debit', 7000, { isRecurring: true }),

  // March 2026 (spread across weeks + daily Mar 24–30 for 7d/1m/3m views)
  tx('2026-03-02', 'Monthly Rent & Maintenance', 'Prestige Residency', 'Housing & Utilities', 'debit', 12000, { isRecurring: true }),
  tx('2026-03-05', 'Supermarket Monthly Haul', 'BigBasket', 'Groceries', 'debit', 6450),
  tx('2026-03-08', 'Weekend Brunch Order', 'Zomato', 'Food delivery', 'debit', 1840),
  tx('2026-03-11', 'Fuel & Metro Pass', 'Shell / Namma Metro', 'Transport', 'debit', 2900),
  tx('2026-03-14', 'Fresh Produce & Dairy', 'Country Delight', 'Groceries', 'debit', 3120),
  tx('2026-03-15', 'Metro & Cab Rides', 'Uber / Namma', 'Transport', 'debit', 620),
  tx('2026-03-18', 'Freelance Advisory', 'Studio Client', 'Income', 'credit', 12500, { status: 'pending' }),
  tx('2026-03-21', 'Dinner Delivery', 'Swiggy', 'Food delivery', 'debit', 1150),
  tx('2026-03-23', 'Cloud & Media Bundle', 'Apple / Spotify', 'Subscriptions', 'debit', 899, { isRecurring: true, status: 'scheduled' }),
  tx('2026-03-24', 'Quick Pantry Order', 'Zepto', 'Groceries', 'debit', 1880),
  tx('2026-03-25', 'Electricity & Fiber', 'BESCOM / ACT', 'Housing & Utilities', 'debit', 3420, { isRecurring: true }),
  tx('2026-03-26', 'Team Lunch Order', 'Zomato', 'Food delivery', 'debit', 2350),
  tx('2026-03-27', 'Grocery Restock', 'Blinkit', 'Groceries', 'debit', 2480),
  tx('2026-03-28', 'Monthly Salary Credit', 'Employer Payroll', 'Income', 'credit', 95000, { isRecurring: true }),
  tx('2026-03-29', 'SaaS & AI Tools', 'Cloudflare / OpenAI', 'Subscriptions', 'debit', 2950, { isRecurring: true }),
  tx('2026-03-30', 'Airport Cab & Toll', 'Uber / FASTag', 'Transport', 'debit', 1450),
];

export const SEED_STATEMENT = {
  userId: DEFAULT_USER_ID,
  fileName: 'ledgermind-sample-oct25-mar26.seed',
  source: 'seed',
  periodStart: '2025-10-01',
  periodEnd: '2026-03-30',
  rowCount: SEED_TRANSACTIONS.length,
};
