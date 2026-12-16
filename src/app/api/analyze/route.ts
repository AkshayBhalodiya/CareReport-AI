import { NextResponse } from 'next/server';
import { getAuthenticatedStaff } from '@/lib/auth';
import { analyzeMedicalReportWithGemini } from '@/lib/gemini';
import { db } from '@/lib/store';
import { SupportedLanguage } from '@/lib/types';

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);
const MAX_SIZE_BYTES = 15 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const languageRaw = String(formData.get('language') || 'en');
    const patientId = formData.get('patientId')
      ? String(formData.get('patientId'))
      : undefined;
    const dietPreference = formData.get('dietPreference')
      ? String(formData.get('dietPreference'))
      : undefined;
    const age = formData.get('age') ? String(formData.get('age')) : undefined;
    const healthFocus = formData.get('healthFocus')
      ? String(formData.get('healthFocus'))
      : undefined;

    const language: SupportedLanguage =
      languageRaw === 'hi' || languageRaw === 'gu' ? languageRaw : 'en';

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please upload a PDF, JPG, or PNG report file.' },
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
      const patient = db.findPatient(staff.id, patientId);
      if (!patient) {
        return NextResponse.json(
          { error: 'Patient not found.' },
          { status: 404 },
        );
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const analysis = await analyzeMedicalReportWithGemini({
      fileBuffer: buffer,
      mimeType: file.type,
      fileName: file.name,
      language,
      patientContext:
        dietPreference || age || healthFocus
          ? { dietPreference, age, healthFocus }
          : undefined,
    });

    let storedReportId: string | null = null;
    if (staff && patientId) {
      const saved = db.createReport({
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
