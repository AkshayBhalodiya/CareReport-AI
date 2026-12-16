import { NextResponse } from 'next/server';
import { z } from 'zod';
import { askFollowUpAboutReportWithGemini } from '@/lib/gemini';
import { ReportAnalysisResult } from '@/lib/types';

const askSchema = z.object({
  question: z.string().trim().min(2).max(400),
  analysis: z.custom<ReportAnalysisResult>(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = askSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid question (2-400 characters).' },
        { status: 400 },
      );
    }

    const answer = await askFollowUpAboutReportWithGemini({
      question: parsed.data.question,
      analysis: parsed.data.analysis,
    });

    return NextResponse.json({ answer });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to answer question.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
