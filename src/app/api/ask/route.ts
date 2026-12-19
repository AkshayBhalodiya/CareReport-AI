import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  analysisSchema,
  askFollowUpAboutReportWithGemini,
} from '@/lib/gemini';
import { checkRateLimit } from '@/lib/rate-limit';

const askSchema = z.object({
  question: z.string().trim().min(2).max(400),
  analysis: analysisSchema.extend({
    language: z.enum(['en', 'hi', 'gu']),
    disclaimer: z.string().max(1000),
    modelUsed: z.string().max(200),
  }),
});

export async function POST(req: Request) {
  try {
    const rateLimit = await checkRateLimit(req, 'ask', 20, 15 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many questions. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    const contentLength = Number(req.headers.get('content-length') || 0);
    if (contentLength > 512 * 1024) {
      return NextResponse.json(
        { error: 'Question request is too large.' },
        { status: 413 },
      );
    }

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
