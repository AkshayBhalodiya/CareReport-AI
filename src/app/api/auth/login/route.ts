import { NextResponse } from 'next/server';
import {
  getSessionCookieConfig,
  signSessionToken,
} from '@/lib/auth';
import { db, verifyPassword } from '@/lib/store';
import { checkRateLimit } from '@/lib/rate-limit';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export async function POST(req: Request) {
  try {
    const rateLimit = await checkRateLimit(req, 'login', 10, 15 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many sign-in attempts. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid email address and password.' },
        { status: 400 },
      );
    }

    const { email, password } = parsed.data;
    const staff = await db.findStaffByEmail(email);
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
