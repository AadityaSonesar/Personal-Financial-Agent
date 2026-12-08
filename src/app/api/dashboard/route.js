import { NextResponse } from 'next/server';
import { getDashboardData } from '../../../lib/dashboardData.js';

export async function GET() {
  const data = await getDashboardData();
  return NextResponse.json(data, { status: data.ok ? 200 : 503 });
}
