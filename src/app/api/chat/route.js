import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticatedUser } from '../../../lib/auth.js';
import { executeFinanceChatTurn } from '../../../server/finance/chatOrchestrator.js';
import { getDefaultFinanceRepository } from '../../../server/finance/repository.js';

const chatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  threadId: z.string().uuid().optional(),
});

function formatChatRouteError(err) {
  const parts = [];
  const queue = [err];
  const seen = new Set();
  while (queue.length > 0 && seen.size < 6) {
    const cur = queue.shift();
    if (!cur || typeof cur !== 'object' || seen.has(cur)) continue;
    seen.add(cur);
    if (cur.code) parts.push(String(cur.code));
    if (cur.message) parts.push(String(cur.message));
    if (cur.cause) queue.push(cur.cause);
    if (cur.sourceError) queue.push(cur.sourceError);
  }
  const chain = parts.join(' ');
  if (chain.includes('ENOTFOUND') || chain.includes('getaddrinfo') || chain.includes('ECONNREFUSED')) {
    return {
      status: 503,
      message: 'Unable to reach Neon PostgreSQL. Check your internet/DNS connection and DATABASE_URL.',
      detail: chain,
    };
  }
  if (chain.includes('42P01') || chain.includes('does not exist')) {
    return {
      status: 500,
      message: 'Database tables are missing. Run "npm run db:push" inside Personal-Financial-Agent.',
      detail: chain,
    };
  }
  return {
    status: 500,
    message: err?.message ? `Failed to process your financial question: ${err.message}` : 'Failed to process your financial question.',
    detail: chain,
  };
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

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Invalid chat message payload.', issues: parsed.error.issues.slice(0, 4) },
      { status: 400 },
    );
  }

  const repo = getDefaultFinanceRepository();
  if (parsed.data.threadId) {
    try {
      const owned = await repo.getChatThread(session.userId, parsed.data.threadId);
      if (!owned) {
        return NextResponse.json({ ok: false, error: 'Thread not found.' }, { status: 404 });
      }
    } catch (err) {
      const info = formatChatRouteError(err);
      console.error('[api/chat] Thread ownership check failed:', info.detail);
      return NextResponse.json({ ok: false, error: info.message }, { status: info.status });
    }
  }

  const wantsNdjson = request.headers.get('accept')?.includes('application/x-ndjson');

  if (!wantsNdjson) {
    try {
      const result = await executeFinanceChatTurn({
        userId: session.userId,
        threadId: parsed.data.threadId,
        message: parsed.data.message,
        repo,
      });
      return NextResponse.json({ ok: true, ...result });
    } catch (err) {
      const info = formatChatRouteError(err);
      console.error('[api/chat] Chat execution failed:', info.detail);
      return NextResponse.json({ ok: false, error: info.message }, { status: info.status });
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = async (payload) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
        } catch {
          // Stream closed
        }
      };

      try {
        await executeFinanceChatTurn({
          userId: session.userId,
          threadId: parsed.data.threadId,
          message: parsed.data.message,
          repo,
          onEvent: emit,
        });
      } catch (err) {
        const info = formatChatRouteError(err);
        console.error('[api/chat] Stream failed:', info.detail);
        await emit({
          type: 'error',
          ok: false,
          error: info.message,
        });
      } finally {
        try {
          controller.close();
        } catch {
          // Closed
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
    },
  });
}
