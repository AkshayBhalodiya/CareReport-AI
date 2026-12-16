import { NextResponse } from 'next/server';
import { getAuthenticatedStaff } from '@/lib/auth';
import { db } from '@/lib/store';

export async function GET(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get('patientId') || undefined;
  const reports = db.listReports(staff.id, patientId);
  return NextResponse.json({ reports });
}

export async function PATCH(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { reportId, doctorNotes } = (await req.json()) as {
      reportId?: string;
      doctorNotes?: string;
    };

    if (!reportId) {
      return NextResponse.json(
        { error: 'reportId is required.' },
        { status: 400 },
      );
    }

    const updated = db.updateReportNotes(
      staff.id,
      reportId,
      doctorNotes || '',
    );
    if (!updated) {
      return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
    }

    return NextResponse.json({ report: updated });
  } catch {
    return NextResponse.json(
      { error: 'Could not update clinical notes.' },
      { status: 500 },
    );
  }
}
