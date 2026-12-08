import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../db/index.js';
import { budgets, decisions, statements, transactions } from '../../../db/schema.js';
import { DEFAULT_USER_ID } from '../../../lib/auth.js';

export async function DELETE() {
  try {
    const deleted = await db
      .delete(transactions)
      .where(eq(transactions.userId, DEFAULT_USER_ID))
      .returning({ id: transactions.id });

    await Promise.all([
      db.delete(statements).where(eq(statements.userId, DEFAULT_USER_ID)),
      db.delete(budgets).where(eq(budgets.userId, DEFAULT_USER_ID)),
      db.delete(decisions).where(eq(decisions.userId, DEFAULT_USER_ID)),
    ]);

    return NextResponse.json({
      ok: true,
      deletedCount: deleted.length,
    });
  } catch (err) {
    console.warn('[api/transactions] Delete all failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete transactions.' },
      { status: 500 },
    );
  }
}
