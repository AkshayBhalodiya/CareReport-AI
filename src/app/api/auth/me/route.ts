import { NextResponse } from 'next/server';
import { getAuthenticatedStaff } from '@/lib/auth';

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ staff });
}
