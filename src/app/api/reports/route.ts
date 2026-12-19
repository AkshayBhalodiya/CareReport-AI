import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedStaff } from '@/lib/auth';
import { db } from '@/lib/store';

const notesSchema = z.object({
  reportId: z.string().min(1).max(100),
  doctorNotes: z.string().max(10000).optional().default(''),
});

export async function GET(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get('patientId') || undefined;
  const reports = await db.listReports(staff.id, patientId);
  return NextResponse.json({ reports });
}

export async function PATCH(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const parsed = notesSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid report ID and notes.' },
        { status: 400 },
      );
    }

    const updated = await db.updateReportNotes(
      staff.id,
      parsed.data.reportId,
      parsed.data.doctorNotes,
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

export async function DELETE(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = notesSchema.pick({ reportId: true }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid report ID.' }, { status: 400 });
    }
    const deleted = await db.deleteReport(staff.id, parsed.data.reportId);
    if (!deleted) {
      return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: 'Could not delete report.' },
      { status: 500 },
    );
  }
}
