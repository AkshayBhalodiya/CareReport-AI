import crypto from 'crypto';
import { cookies } from 'next/headers';
import { db } from './store';
import { StaffAccount } from './types';

const COOKIE_NAME = 'carereport_session';

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be configured in production.');
  }
  return secret || 'dev_only_care_report_secret_change_in_production';
}

export function signSessionToken(staffId: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = `${staffId}.${exp}`;
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [staffId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!staffId || Number.isNaN(exp) || Date.now() > exp) return null;

  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${staffId}.${expStr}`)
    .digest('hex');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return staffId;
}

export async function getAuthenticatedStaff(): Promise<Omit<
  StaffAccount,
  'passwordHash'
> | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const staffId = verifySessionToken(token);
  if (!staffId) return null;

  const staff = await db.findStaffById(staffId);
  if (!staff) return null;

  return {
    id: staff.id,
    organizationName: staff.organizationName,
    doctorName: staff.doctorName,
    email: staff.email,
    role: staff.role,
    createdAt: staff.createdAt,
  };
}

export function getSessionCookieConfig(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  };
}

export function getClearSessionCookieConfig() {
  return {
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
