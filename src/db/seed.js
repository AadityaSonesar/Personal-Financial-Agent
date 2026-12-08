import { and, eq, sql } from 'drizzle-orm';
import { DEFAULT_USER_ID } from '../lib/auth.js';
import { SEED_STATEMENT, SEED_TRANSACTIONS } from './seedData.js';

try {
  process.loadEnvFile('.env.local');
} catch {
  // .env.local may already be loaded via --env-file-if-exists or environment variables
}

const { db } = await import('./index.js');
const { statements, transactions } = await import('./schema.js');

await db
  .insert(transactions)
  .values(SEED_TRANSACTIONS)
  .onConflictDoNothing({ target: [transactions.userId, transactions.hash] });

const existingStatement = await db
  .select({ id: statements.id })
  .from(statements)
  .where(
    and(
      eq(statements.userId, DEFAULT_USER_ID),
      eq(statements.fileName, SEED_STATEMENT.fileName),
    ),
  )
  .limit(1);

if (existingStatement.length === 0) {
  await db.insert(statements).values(SEED_STATEMENT);
}

const [{ total }] = await db
  .select({ total: sql`count(*)::int` })
  .from(transactions)
  .where(eq(transactions.userId, DEFAULT_USER_ID));

console.log(`Seeded ${SEED_TRANSACTIONS.length} sample transactions (${total} total in Neon for ${DEFAULT_USER_ID}).`);
