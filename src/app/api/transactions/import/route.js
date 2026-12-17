import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticatedUser, UnauthorizedError } from '../../../../lib/auth.js';
import { ingestMaskedTransactions } from '../../../../server/finance/ingest.js';

const importSchema = z.object({
  fileName: z.string().min(1).max(200).default('statement.pdf'),
  closingBalancePaise: z.number().int().min(0).nullable().optional(),
  rows: z
    .array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        narration: z.string().min(1).max(500),
        amountPaise: z.number().int().positive(),
        type: z.enum(['credit', 'debit']),
        balancePaise: z.number().int().min(0).nullable().optional(),
      }),
    )
    .min(1)
    .max(2000),
});

export async function POST(request) {
  let session;
  try {
    session = await requireAuthenticatedUser(request);
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: 'Authentication failed.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request body.' },
      { status: 400 },
    );
  }

  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid masked statement payload.',
        issues: parsed.error.issues.slice(0, 5),
      },
      { status: 400 },
    );
  }

  const wantsNdjson = request.headers.get('accept')?.includes('application/x-ndjson');

  if (!wantsNdjson) {
    try {
      const result = await ingestMaskedTransactions({
        userId: session.userId,
        fileName: parsed.data.fileName,
        source: 'pdf',
        rows: parsed.data.rows,
        closingBalancePaise: parsed.data.closingBalancePaise ?? null,
      });

      return NextResponse.json({ ok: true, ...result });
    } catch (err) {
      console.warn('[api/transactions/import] Import failed:', err?.message || err);
      return NextResponse.json(
        { ok: false, error: 'Failed to classify and store statement transactions.' },
        { status: 500 },
      );
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (payload) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
        } catch {
          // Stream closed
        }
      };

      try {
        const result = await ingestMaskedTransactions({
          userId: session.userId,
          fileName: parsed.data.fileName,
          source: 'pdf',
          rows: parsed.data.rows,
          closingBalancePaise: parsed.data.closingBalancePaise ?? null,
          onProgress: async (evt) => {
            emit({ type: 'progress', ...evt });
          },
        });
        emit({ type: 'complete', ok: true, ...result });
      } catch (err) {
        console.warn('[api/transactions/import] Stream import failed:', err?.message || err);
        emit({
          type: 'error',
          ok: false,
          error: 'Failed to classify and store statement transactions.',
        });
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed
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
