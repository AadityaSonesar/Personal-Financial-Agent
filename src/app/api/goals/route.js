import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticatedUser } from '../../../lib/auth.js';
import { getDefaultFinanceRepository } from '../../../server/finance/repository.js';
import { getSavingsGoals } from '../../../server/finance/savingsService.js';

const goalSchema = z.object({
  name: z.string().trim().min(1).max(80),
  targetInr: z.number().positive(),
  savedInr: z.number().min(0).optional().default(0),
  monthlyContributionInr: z.number().positive().nullable().optional(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
});

export async function GET(request) {
  let session;
  try {
    session = await requireAuthenticatedUser(request);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Unauthorized' },
      { status: err?.status || 401 },
    );
  }

  try {
    const repo = getDefaultFinanceRepository();
    const goalsData = await getSavingsGoals(repo, session.userId);
    return NextResponse.json({ ok: true, ...goalsData });
  } catch (err) {
    console.warn('[api/goals] GET failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to load savings goals.' }, { status: 500 });
  }
}

export async function POST(request) {
  let session;
  try {
    session = await requireAuthenticatedUser(request);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Unauthorized' },
      { status: err?.status || 401 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid savings goal.' }, { status: 400 });
  }

  try {
    const repo = getDefaultFinanceRepository();
    const d = parsed.data;
    const created = await repo.createSavingsGoal(session.userId, {
      name: d.name,
      targetPaise: Math.round(d.targetInr * 100),
      savedPaise: Math.round((d.savedInr ?? 0) * 100),
      monthlyContributionPaise:
        d.monthlyContributionInr != null ? Math.round(d.monthlyContributionInr * 100) : null,
      targetDate: d.targetDate || null,
      priority: d.priority,
    });
    const goalsData = await getSavingsGoals(repo, session.userId);
    return NextResponse.json({ ok: true, goal: created, ...goalsData });
  } catch (err) {
    console.warn('[api/goals] POST failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to create savings goal.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  let session;
  try {
    session = await requireAuthenticatedUser(request);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Unauthorized' },
      { status: err?.status || 401 },
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Goal id is required.' }, { status: 400 });
  }

  try {
    const repo = getDefaultFinanceRepository();
    const deleted = await repo.deleteSavingsGoal(session.userId, id);
    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Savings goal not found.' }, { status: 404 });
    }
    const goalsData = await getSavingsGoals(repo, session.userId);
    return NextResponse.json({ ok: true, deletedId: deleted.id, ...goalsData });
  } catch (err) {
    console.warn('[api/goals] DELETE failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to delete savings goal.' }, { status: 500 });
  }
}
