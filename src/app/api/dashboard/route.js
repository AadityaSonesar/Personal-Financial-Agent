import { NextResponse } from 'next/server';
import { requireAuthenticatedUser, UnauthorizedError } from '../../../lib/auth.js';
import { getDashboardData } from '../../../lib/dashboardData.js';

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

  const data = await getDashboardData(session.userId);
  return NextResponse.json(data, { status: data.ok ? 200 : 503 });
}
