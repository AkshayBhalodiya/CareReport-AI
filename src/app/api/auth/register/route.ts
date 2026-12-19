import { NextResponse } from 'next/server';
import {
  getSessionCookieConfig,
  signSessionToken,
} from '@/lib/auth';
import { db } from '@/lib/store';
import { checkRateLimit } from '@/lib/rate-limit';
import type { StaffAccount } from '@/lib/types';
import { z } from 'zod';

const registerSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  doctorName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});

export async function POST(req: Request) {
  try {
    if (
      process.env.NODE_ENV === 'production' &&
      process.env.ALLOW_PUBLIC_REGISTRATION !== 'true'
    ) {
      return NextResponse.json(
        { error: 'New clinic registration is currently closed.' },
        { status: 403 },
      );
    }

    const rateLimit = await checkRateLimit(req, 'register', 5, 60 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    const parsed = registerSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter valid clinic details and a password of at least 8 characters.' },
        { status: 400 },
      );
    }

    const { organizationName, doctorName, email, password } = parsed.data;
    if (await db.findStaffByEmail(email)) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 },
      );
    }

    let staff: StaffAccount;
    try {
      staff = await db.createStaff({
        organizationName,
        doctorName,
        email,
        password,
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        return NextResponse.json(
          { error: 'An account with this email already exists.' },
          { status: 409 },
        );
      }
      throw error;
    }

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
