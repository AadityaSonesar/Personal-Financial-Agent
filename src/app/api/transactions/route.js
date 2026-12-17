import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../db/index.js';
import { budgets, decisions, statements, transactions } from '../../../db/schema.js';
import { requireAuthenticatedUser, UnauthorizedError } from '../../../lib/auth.js';
import { getTransactionsPage } from '../../../lib/dashboardData.js';

export async function GET(request) {
  let session;
  try {
    session = await requireAuthenticatedUser(request);
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: 'Authentication failed.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '50';
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || 'All';
    const sort = searchParams.get('sort') || 'newest';

    const data = await getTransactionsPage({
      userId: session.userId,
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

export async function DELETE(request) {
  let session;
  try {
    session = await requireAuthenticatedUser(request);
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: 'Authentication failed.' }, { status: 401 });
  }

  try {
    const deleted = await db
      .delete(transactions)
      .where(eq(transactions.userId, session.userId))
      .returning({ id: transactions.id });

    await Promise.all([
      db.delete(statements).where(eq(statements.userId, session.userId)),
      db.delete(budgets).where(eq(budgets.userId, session.userId)),
      db.delete(decisions).where(eq(decisions.userId, session.userId)),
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
