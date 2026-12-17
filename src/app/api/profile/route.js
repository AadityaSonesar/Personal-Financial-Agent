import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticatedUser } from '../../../lib/auth.js';
import { getAccountBalances } from '../../../server/finance/cashflowService.js';
import { getDefaultFinanceRepository } from '../../../server/finance/repository.js';
import { getSavingsGoals } from '../../../server/finance/savingsService.js';

const profileSchema = z.object({
  availableCashInr: z.number().min(0).nullable().optional(),
  ledgerBalanceInr: z.number().min(0).nullable().optional(),
  protectedReserveInr: z.number().min(0).nullable().optional(),
  monthlyIncomeEstimateInr: z.number().min(0).nullable().optional(),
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
    const [balances, goalsData, obligations] = await Promise.all([
      getAccountBalances(repo, session.userId),
      getSavingsGoals(repo, session.userId),
      repo.getObligations(session.userId),
    ]);
    return NextResponse.json({
      ok: true,
      balances,
      goals: goalsData.goals,
      obligations,
    });
  } catch (err) {
    console.warn('[api/profile] GET failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to load financial profile.' }, { status: 500 });
  }
}

export async function PUT(request) {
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

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid profile values.' }, { status: 400 });
  }

  try {
    const repo = getDefaultFinanceRepository();
    const d = parsed.data;
    const patch = {};
    if (d.availableCashInr !== undefined) {
      patch.availableCashPaise = d.availableCashInr === null ? null : Math.round(d.availableCashInr * 100);
    }
    if (d.ledgerBalanceInr !== undefined) {
      patch.ledgerBalancePaise = d.ledgerBalanceInr === null ? null : Math.round(d.ledgerBalanceInr * 100);
    }
    if (d.protectedReserveInr !== undefined) {
      patch.protectedReservePaise =
        d.protectedReserveInr === null ? null : Math.round(d.protectedReserveInr * 100);
    }
    if (d.monthlyIncomeEstimateInr !== undefined) {
      patch.monthlyIncomeEstimatePaise =
        d.monthlyIncomeEstimateInr === null ? null : Math.round(d.monthlyIncomeEstimateInr * 100);
    }

    await repo.upsertFinancialProfile(session.userId, patch);
    const balances = await getAccountBalances(repo, session.userId);
    return NextResponse.json({ ok: true, balances });
  } catch (err) {
    console.warn('[api/profile] PUT failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to update financial profile.' }, { status: 500 });
  }
}
