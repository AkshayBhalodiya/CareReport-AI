import { z } from 'zod';
import { ReportAnalysisResult, SupportedLanguage } from './types';

const analysisSchema = z.object({
  reportType: z.string().min(1),
  reportSummary: z.string().min(1),
  mainHighlights: z
    .array(
      z.object({
        tag: z.enum(['HIGH', 'LOW', 'BORDERLINE', 'NORMAL']),
        parameter: z.string(),
        value: z.string(),
        normalRange: z.string(),
        meaning: z.string(),
      }),
    )
    .default([]),
  findings: z
    .array(
      z.object({
        parameter: z.string(),
        observedValue: z.string(),
        unit: z.string().default(''),
        referenceRange: z.string().default(''),
        status: z
          .enum(['within_range', 'outside_range', 'borderline', 'unknown'])
          .default('unknown'),
        explanation: z.string(),
      }),
    )
    .default([]),
  dietChart: z.object({
    morning: z.string(),
    breakfast: z.string(),
    lunch: z.string(),
    eveningSnack: z.string(),
    dinner: z.string(),
    foodsToEat: z.array(z.string()).default([]),
    foodsToAvoid: z.array(z.string()).default([]),
  }),
  followUpPlan: z.object({
    dailyRoutine: z.array(z.string()).default([]),
    nextCheckup: z.string(),
    doctorQuestions: z.array(z.string()).default([]),
    warningSigns: z.array(z.string()).default([]),
  }),
  requiresManualReview: z.boolean().default(false),
});

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'simple, warm, everyday English',
  hi: 'simple, everyday Hindi (Devanagari script)',
  gu: 'simple, everyday Gujarati (Gujarati script)',
};

export interface PatientContextInput {
  dietPreference?: string;
  age?: string;
  healthFocus?: string;
}

export async function analyzeMedicalReportWithGemini(params: {
  fileBuffer: Buffer;
  mimeType: string;
  fileName: string;
  language: SupportedLanguage;
  patientContext?: PatientContextInput;
}): Promise<ReportAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add it to .env.local to analyze reports.',
    );
  }

  const configuredModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const modelsToTry = Array.from(
    new Set([
      configuredModel,
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3-flash-preview',
      'gemini-3.5-flash',
    ]),
  );

  const targetLanguage = LANGUAGE_LABELS[params.language] || LANGUAGE_LABELS.en;

  const systemPrompt = [
    'You are CareReport AI, a caring medical report education assistant.',
    `Write all explanations, diet charts, and follow-up instructions in ${targetLanguage}.`,
    'RULES:',
    '1. Never diagnose diseases or prescribe medicines/dosages.',
    '2. Preserve all exact numbers, test names, units, and laboratory reference ranges from the report.',
    '3. In reportSummary, write 2 to 3 short, easy paragraphs explaining what the report checks, what is normal vs high/low, and overall takeaway.',
    '4. In mainHighlights, highlight the most important HIGH, LOW, BORDERLINE, and key NORMAL parameters with clear plain-language meaning.',
    '5. In dietChart, build a practical, Indian-friendly + balanced meal-by-meal diet chart tailored to the report (morning, breakfast, lunch, eveningSnack, dinner, foodsToEat, foodsToAvoid).',
    '6. In followUpPlan, give step-by-step dailyRoutine instructions ("what to follow daily"), nextCheckup timing, doctorQuestions, and urgent warningSigns.',
    '7. Return ONLY valid JSON matching the exact schema.',
  ].join('\n');

  const userPrompt = JSON.stringify(
    {
      task: 'Read the attached medical laboratory report and return a structured patient-friendly summary, main highlights, meal-by-meal diet chart, and detailed follow-up plan.',
      fileName: params.fileName,
      targetLanguage: params.language,
      patientContext: params.patientContext || undefined,
      requiredSchema: {
        reportType: 'string (e.g. CBC, Lipid Profile, Thyroid, Comprehensive Panel)',
        reportSummary: 'string (2-3 clear paragraphs separated by newlines)',
        mainHighlights: [
          {
            tag: 'HIGH | LOW | BORDERLINE | NORMAL',
            parameter: 'string',
            value: 'string (with unit)',
            normalRange: 'string',
            meaning: 'string (1-2 simple sentences)',
          },
        ],
        findings: [
          {
            parameter: 'string',
            observedValue: 'string',
            unit: 'string',
            referenceRange: 'string',
            status: 'within_range | outside_range | borderline | unknown',
            explanation: 'string',
          },
        ],
        dietChart: {
          morning: 'string',
          breakfast: 'string',
          lunch: 'string',
          eveningSnack: 'string',
          dinner: 'string',
          foodsToEat: ['string'],
          foodsToAvoid: ['string'],
        },
        followUpPlan: {
          dailyRoutine: ['string'],
          nextCheckup: 'string',
          doctorQuestions: ['string'],
          warningSigns: ['string'],
        },
        requiresManualReview: 'boolean',
      },
    },
    null,
    2,
  );

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [
      {
        role: 'user',
        parts: [
          { text: userPrompt },
          {
            inlineData: {
              mimeType: params.mimeType,
              data: params.fileBuffer.toString('base64'),
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  });

  let resp!: Response;
  let data: {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    error?: { message?: string };
  } = {};
  let modelUsed = configuredModel;

  for (const candidateModel of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    for (let attempt = 0; attempt < 2; attempt++) {
      resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      data = await resp.json();
      if (resp.ok || resp.status === 404 || (resp.status !== 503 && resp.status !== 429)) {
        break;
      }
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
    if (resp.ok) {
      modelUsed = candidateModel;
      break;
    }
    if (resp.status !== 503 && resp.status !== 429 && resp.status !== 404) {
      break;
    }
  }

  if (!resp.ok) {
    throw new Error(
      `Gemini API error (${resp.status}): ${data?.error?.message || 'Request failed'}`,
    );
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!rawText) {
    throw new Error('AI provider returned an empty response');
  }

  const parsed = analysisSchema.parse(JSON.parse(rawText));

  return {
    ...parsed,
    language: params.language,
    disclaimer:
      'Educational information only. Not a medical diagnosis or prescription. Please consult your doctor before making medication changes.',
    modelUsed,
  };
}

export async function askFollowUpAboutReportWithGemini(params: {
  question: string;
  analysis: ReportAnalysisResult;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const configuredModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const modelsToTry = Array.from(
    new Set([
      configuredModel,
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3-flash-preview',
      'gemini-3.5-flash',
    ]),
  );

  const targetLanguage =
    LANGUAGE_LABELS[params.analysis.language] || LANGUAGE_LABELS.en;

  const systemPrompt = [
    'You are CareReport AI, a caring medical report education assistant.',
    `Answer the patient's question in ${targetLanguage}.`,
    'Base your answer strictly on the provided report analysis. Keep it concise (2-4 short sentences), practical, and never diagnose or prescribe medications.',
  ].join('\n');

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: JSON.stringify({
              reportType: params.analysis.reportType,
              summary: params.analysis.reportSummary,
              highlights: params.analysis.mainHighlights,
              findings: params.analysis.findings,
              dietChart: params.analysis.dietChart,
              question: params.question,
            }),
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.3,
    },
  });

  let resp!: Response;
  let data: {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    error?: { message?: string };
  } = {};

  for (const candidateModel of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    data = await resp.json();
    if (resp.ok) break;
    if (resp.status !== 503 && resp.status !== 429 && resp.status !== 404) {
      break;
    }
  }

  if (!resp.ok) {
    throw new Error(
      `Gemini API error (${resp.status}): ${data?.error?.message || 'Request failed'}`,
    );
  }

  const answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!answer) {
    throw new Error('AI returned an empty answer.');
  }
  return answer;
}
