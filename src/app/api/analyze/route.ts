import { NextResponse } from 'next/server';
import { getAuthenticatedStaff } from '@/lib/auth';
import { analyzeMedicalReportWithGemini } from '@/lib/gemini';
import { db } from '@/lib/store';
import { checkRateLimit } from '@/lib/rate-limit';
import { z } from 'zod';

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);
const MAX_SIZE_BYTES = 15 * 1024 * 1024;
const contextSchema = z.object({
  language: z.enum(['en', 'hi', 'gu']).default('en'),
  dietPreference: z.string().trim().max(120).optional(),
  age: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/)
    .refine((value) => Number(value) <= 130)
    .optional(),
  healthFocus: z.string().trim().max(500).optional(),
});

function detectMimeType(buffer: Buffer): string | undefined {
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image/jpeg';
  }
  return undefined;
}

export async function POST(req: Request) {
  try {
    const rateLimit = await checkRateLimit(
      req,
      'analyze',
      10,
      15 * 60 * 1000,
    );
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many report analyses. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    const contentLength = Number(req.headers.get('content-length') || 0);
    if (contentLength > MAX_SIZE_BYTES + 1024 * 1024) {
      return NextResponse.json(
        { error: 'Request must be under 16 MB.' },
        { status: 413 },
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const context = contextSchema.safeParse({
      language: formData.get('language') || 'en',
      dietPreference: formData.get('dietPreference') || undefined,
      age: formData.get('age') || undefined,
      healthFocus: formData.get('healthFocus') || undefined,
    });
    const patientIdRaw = formData.get('patientId');

    if (!context.success) {
      return NextResponse.json(
        { error: 'Invalid language or patient context.' },
        { status: 400 },
      );
    }
    const { language, dietPreference, age, healthFocus } = context.data;
    if (
      patientIdRaw !== null &&
      (typeof patientIdRaw !== 'string' || patientIdRaw.length > 100)
    ) {
      return NextResponse.json(
        { error: 'Invalid patient selection.' },
        { status: 400 },
      );
    }
    const patientId =
      typeof patientIdRaw === 'string' ? patientIdRaw || undefined : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please upload a PDF, JPG, or PNG report file.' },
        { status: 400 },
      );
    }

    if (file.name.length > 255) {
      return NextResponse.json(
        { error: 'File name must be 255 characters or fewer.' },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only PDF, JPG, JPEG, and PNG files are supported.' },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File size must be under 15 MB.' },
        { status: 400 },
      );
    }

    const staff = await getAuthenticatedStaff();
    if (patientId) {
      if (!staff) {
        return NextResponse.json(
          { error: 'Doctor/Hospital login required to save under a patient.' },
          { status: 401 },
        );
      }
      const patient = await db.findPatient(staff.id, patientId);
      if (!patient) {
        return NextResponse.json(
          { error: 'Patient not found.' },
          { status: 404 },
        );
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedMimeType = detectMimeType(buffer);
    if (!detectedMimeType || detectedMimeType !== file.type) {
      return NextResponse.json(
        { error: 'File contents do not match a supported PDF, JPG, or PNG report.' },
        { status: 400 },
      );
    }

    const analysis = await analyzeMedicalReportWithGemini({
      fileBuffer: buffer,
      mimeType: detectedMimeType,
      fileName: file.name,
      language,
      patientContext:
        dietPreference || age || healthFocus
          ? { dietPreference, age, healthFocus }
          : undefined,
    });

    let storedReportId: string | null = null;
    if (staff && patientId) {
      const saved = await db.createReport({
        staffId: staff.id,
        patientId,
        fileName: file.name,
        mimeType: file.type,
        analysis,
      });
      storedReportId = saved.id;
    }

    return NextResponse.json({
      fileName: file.name,
      savedToPatient: Boolean(storedReportId),
      reportId: storedReportId,
      analysis,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Report analysis failed.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
