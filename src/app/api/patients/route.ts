import { NextResponse } from 'next/server';
import { getAuthenticatedStaff } from '@/lib/auth';
import { db } from '@/lib/store';

export async function GET(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || undefined;
  const patients = db.listPatients(staff.id, search);
  return NextResponse.json({ patients });
}

export async function POST(req: Request) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      fullName?: string;
      age?: number;
      gender?: string;
      phone?: string;
      notes?: string;
    };

    if (!body.fullName || !body.fullName.trim()) {
      return NextResponse.json(
        { error: 'Patient full name is required.' },
        { status: 400 },
      );
    }

    const patient = db.createPatient(staff.id, {
      fullName: body.fullName,
      age: body.age ? Number(body.age) : undefined,
      gender: body.gender,
      phone: body.phone,
      notes: body.notes,
    });

    return NextResponse.json({ patient }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Could not create patient.' },
      { status: 500 },
    );
  }
}
