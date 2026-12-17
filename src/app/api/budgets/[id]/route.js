import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../../db/index.js';
import { budgets } from '../../../../db/schema.js';
import { requireAuthenticatedUser, UnauthorizedError } from '../../../../lib/auth.js';

const patchSchema = z.object({
  overridePaise: z.number().int().positive().nullable(),
});

export async function PATCH(request, { params }) {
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
    const { id } = await params;
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Invalid budget override.' },
        { status: 400 },
      );
    }

    const updated = await db
      .update(budgets)
      .set({ overridePaise: parsed.data.overridePaise })
      .where(and(eq(budgets.id, id), eq(budgets.userId, session.userId)))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Budget not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, budget: updated[0] });
  } catch (err) {
    console.warn('[api/budgets] Update failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to update budget override.' },
      { status: 500 },
    );
  }
}
