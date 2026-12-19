import crypto from 'crypto';
import { getSessionSecret } from './auth';
import { db } from './store';

export async function checkRateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const clientIp =
    forwardedFor?.split(',').pop()?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';
  const now = Date.now();
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const bucket = `${scope}:${clientIp}:${windowStart}`;
  const key = crypto
    .createHmac('sha256', getSessionSecret())
    .update(bucket)
    .digest('hex');
  const count = await db.consumeRateLimit(
    key,
    new Date(windowStart + 2 * windowMs),
  );

  return {
    allowed: count <= limit,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((windowStart + windowMs - now) / 1000),
    ),
  };
}
