import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedStaff } from '@/lib/auth';
import { db } from '@/lib/store';

const patientSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  age: z.number().int().min(0).max(130).optional(),
  gender: z.string().trim().max(40).optional(),
  phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const patientIdSchema = z.object({
  patientId: z.string().trim().min(1).max(100),
});

export async function GET(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || undefined;
  const patients = await db.listPatients(staff.id, search);
  return NextResponse.json({ patients });
}

export async function POST(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const parsed = patientSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a patient name and valid optional patient details.' },
        { status: 400 },
      );
    }

    const patient = await db.createPatient(staff.id, parsed.data);

    return NextResponse.json({ patient }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Could not create patient.' },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const idResult = patientIdSchema.safeParse(body);
    const dataResult = patientSchema.safeParse(body);
    if (!idResult.success || !dataResult.success) {
      return NextResponse.json(
        { error: 'Enter a valid patient ID and patient details.' },
        { status: 400 },
      );
    }

    const patient = await db.updatePatient(
      staff.id,
      idResult.data.patientId,
      dataResult.data,
    );
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found.' }, { status: 404 });
    }
    return NextResponse.json({ patient });
  } catch {
    return NextResponse.json(
      { error: 'Could not update patient.' },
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
    const parsed = patientIdSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid patient ID.' }, { status: 400 });
    }
    const deleted = await db.deletePatient(staff.id, parsed.data.patientId);
    if (!deleted) {
      return NextResponse.json({ error: 'Patient not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: 'Could not delete patient.' },
      { status: 500 },
    );
  }
}
