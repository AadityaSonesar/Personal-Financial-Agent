import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../db/index.js';
import { budgets, decisions, statements, transactions } from '../../../db/schema.js';
import { DEFAULT_USER_ID } from '../../../lib/auth.js';
import { getTransactionsPage } from '../../../lib/dashboardData.js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '50';
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || 'All';
    const sort = searchParams.get('sort') || 'newest';

    const data = await getTransactionsPage({
      userId: DEFAULT_USER_ID,
      page,
      limit,
      search,
      category,
      sort,
    });

    return NextResponse.json(data, { status: data.ok ? 200 : 503 });
  } catch (err) {
    console.warn('[api/transactions] GET failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to load transactions.' },
      { status: 500 },
    );
  }
}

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
