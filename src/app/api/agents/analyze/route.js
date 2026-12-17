import { NextResponse } from 'next/server';
import { requireAuthenticatedUser, UnauthorizedError } from '../../../../lib/auth.js';
import { mastra } from '../../../../mastra/index.js';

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

  try {
    const workflow = mastra.getWorkflow('ledgerWorkflow');
    const run = await workflow.createRun();
    const runResult = await run.start({
      inputData: { userId: session.userId },
    });

    if (runResult.status !== 'success') {
      const errMsg = runResult.error?.message || 'LedgerWorkflow failed to complete.';
      return NextResponse.json({ ok: false, error: errMsg }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      ...runResult.result,
    });
  } catch (err) {
    console.warn('[api/agents/analyze] Analysis failed:', err?.message || err);
    return NextResponse.json(
      { ok: false, error: 'Failed to run AI analysis workflow.' },
      { status: 500 },
    );
  }
}
