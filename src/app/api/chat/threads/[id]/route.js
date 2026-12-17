import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '../../../../../lib/auth.js';
import { getDefaultFinanceRepository } from '../../../../../server/finance/repository.js';

export async function GET(request, { params }) {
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
    const { id } = await params;
    const repo = getDefaultFinanceRepository();
    const thread = await repo.getChatThread(session.userId, id);
    if (!thread) {
      return NextResponse.json({ ok: false, error: 'Thread not found.' }, { status: 404 });
    }
    const messages = await repo.getChatMessages(session.userId, id);
    return NextResponse.json({ ok: true, thread, messages });
  } catch (err) {
    console.warn('[api/chat/threads/[id]] GET failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to load conversation.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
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
    const { id } = await params;
    const repo = getDefaultFinanceRepository();
    const deleted = await repo.deleteChatThread(session.userId, id);
    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Thread not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, deletedId: deleted.id });
  } catch (err) {
    console.warn('[api/chat/threads/[id]] DELETE failed:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Failed to delete conversation.' }, { status: 500 });
  }
}
