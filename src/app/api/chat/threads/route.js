import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticatedUser } from '../../../../lib/auth.js';
import { getDefaultFinanceRepository } from '../../../../server/finance/repository.js';

const createThreadSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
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
    const threads = await repo.listChatThreads(session.userId);
    return NextResponse.json({ ok: true, threads });
  } catch (err) {
    console.warn('[api/chat/threads] GET failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to load chat threads.' }, { status: 500 });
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

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = createThreadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid thread payload.' }, { status: 400 });
  }

  try {
    const repo = getDefaultFinanceRepository();
    const thread = await repo.createChatThread(session.userId, {
      title: parsed.data.title || 'New conversation',
    });
    return NextResponse.json({ ok: true, thread });
  } catch (err) {
    console.warn('[api/chat/threads] POST failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to create chat thread.' }, { status: 500 });
  }
}
