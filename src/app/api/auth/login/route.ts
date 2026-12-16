import { NextResponse } from 'next/server';
import {
  getSessionCookieConfig,
  signSessionToken,
} from '@/lib/auth';
import { db, verifyPassword } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 },
      );
    }

    const staff = db.findStaffByEmail(email);
    if (!staff || !verifyPassword(password, staff.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid clinic/doctor email or password.' },
        { status: 401 },
      );
    }

    const token = signSessionToken(staff.id);
    const res = NextResponse.json({
      staff: {
        id: staff.id,
        organizationName: staff.organizationName,
        doctorName: staff.doctorName,
        email: staff.email,
        role: staff.role,
      },
    });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
