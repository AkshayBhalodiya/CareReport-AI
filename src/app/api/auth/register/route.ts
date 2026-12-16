import { NextResponse } from 'next/server';
import {
  getSessionCookieConfig,
  signSessionToken,
} from '@/lib/auth';
import { db } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const { organizationName, doctorName, email, password } =
      (await req.json()) as {
        organizationName?: string;
        doctorName?: string;
        email?: string;
        password?: string;
      };

    if (!organizationName || !doctorName || !email || !password) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters.' },
        { status: 400 },
      );
    }

    if (db.findStaffByEmail(email)) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 },
      );
    }

    const staff = db.createStaff({
      organizationName,
      doctorName,
      email,
      password,
    });

    const token = signSessionToken(staff.id);
    const res = NextResponse.json(
      {
        staff: {
          id: staff.id,
          organizationName: staff.organizationName,
          doctorName: staff.doctorName,
          email: staff.email,
          role: staff.role,
        },
      },
      { status: 201 },
    );
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json(
      { error: 'Registration failed.' },
      { status: 500 },
    );
  }
}
