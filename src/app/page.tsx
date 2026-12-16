'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FileUp,
  HeartPulse,
  Languages,
  Lock,
  Play,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
  Utensils,
  X,
} from 'lucide-react';
import { AnalysisView } from '@/components/AnalysisView';
import { ReportAnalysisResult, SupportedLanguage } from '@/lib/types';

const LOADING_STEPS = [
  'Scanning report & extracting laboratory values...',
  'Comparing results against medical reference ranges...',
  'Synthesizing personalized diet chart & follow-up plan...',
];

const SAMPLE_ANALYSIS: ReportAnalysisResult = {
  reportType: 'Lipid Profile & CBC (Sample)',
  language: 'en',
  reportSummary:
    'This sample report checks your blood cholesterol levels and basic blood counts. Your Hemoglobin (13.8 g/dL) and Fasting Blood Sugar (94 mg/dL) are comfortably within the normal healthy range.\n\nYour LDL ("bad") Cholesterol is mildly elevated at 148 mg/dL, and Vitamin D is slightly low at 22 ng/mL. With simple daily dietary adjustments, morning sunlight, and regular walking, these numbers are often easy to improve before your next checkup.',
  mainHighlights: [
    {
      tag: 'HIGH',
      parameter: 'LDL Cholesterol',
      value: '148 mg/dL',
      normalRange: '< 100 mg/dL',
      meaning:
        'Mildly above ideal range. Reducing fried foods, ghee/butter excess, and refined snacks helps lower LDL.',
    },
    {
      tag: 'LOW',
      parameter: 'Vitamin D (25-OH)',
      value: '22 ng/mL',
      normalRange: '30 - 100 ng/mL',
      meaning:
        'Slightly below optimal levels. Morning sunlight (15-20 mins) and doctor-guided supplementation can help.',
    },
    {
      tag: 'NORMAL',
      parameter: 'Hemoglobin (Hb)',
      value: '13.8 g/dL',
      normalRange: '13.0 - 17.0 g/dL',
      meaning: 'Healthy oxygen-carrying capacity in your blood.',
    },
    {
      tag: 'NORMAL',
      parameter: 'Fasting Glucose',
      value: '94 mg/dL',
      normalRange: '70 - 99 mg/dL',
      meaning: 'Normal fasting blood sugar level.',
    },
  ],
  findings: [
    {
      parameter: 'LDL Cholesterol',
      observedValue: '148',
      unit: 'mg/dL',
      referenceRange: '< 100 mg/dL',
      status: 'outside_range',
      explanation: 'Elevated LDL cholesterol; focus on soluble fiber and healthy fats.',
    },
    {
      parameter: 'Vitamin D (25-OH)',
      observedValue: '22',
      unit: 'ng/mL',
      referenceRange: '30 - 100 ng/mL',
      status: 'borderline',
      explanation: 'Mildly insufficient Vitamin D level.',
    },
    {
      parameter: 'Hemoglobin (Hb)',
      observedValue: '13.8',
      unit: 'g/dL',
      referenceRange: '13.0 - 17.0 g/dL',
      status: 'within_range',
      explanation: 'Within healthy reference range.',
    },
    {
      parameter: 'Fasting Blood Glucose',
      observedValue: '94',
      unit: 'mg/dL',
      referenceRange: '70 - 99 mg/dL',
      status: 'within_range',
      explanation: 'Normal fasting glucose.',
    },
  ],
  dietChart: {
    morning: 'Warm water with soaked almonds (4-5) & walnuts (2).',
    breakfast: 'Oats / vegetable daliya or 2 moong dal chilla with mint chutney.',
    lunch: '2 multigrain rotis, 1 bowl dal, green sabzi, and fresh cucumber-tomato salad.',
    eveningSnack: 'Roasted makhana or a seasonal fruit (apple / guava) with green tea.',
    dinner: 'Light khichdi or grilled paneer/tofu with sautéed vegetables (by 8 PM).',
    foodsToEat: [
      'Oats, barley, flaxseeds, and chia seeds for soluble fiber',
      'Almonds, walnuts, and olive/mustard oil in moderation',
      'Fresh leafy greens, bottle gourd, and whole pulses',
    ],
    foodsToAvoid: [
      'Deep-fried snacks (samosa, pakora, chips) and bakery pastries',
      'Excess butter, vanaspati, and full-fat cream',
      'Sugary sodas and packaged fruit juices',
    ],
  },
  followUpPlan: {
    dailyRoutine: [
      'Walk briskly for 30 minutes every morning or evening.',
      'Get 15-20 minutes of morning sunlight before 10 AM for Vitamin D.',
      'Drink 2.5 to 3 liters of water throughout the day.',
    ],
    nextCheckup: 'Repeat Lipid Profile & Vitamin D test after 8 to 12 weeks.',
    doctorQuestions: [
      'Do I need a short-term Vitamin D supplement based on my 22 ng/mL level?',
      'Is lifestyle & diet modification enough for my LDL of 148 mg/dL?',
    ],
    warningSigns: [
      'Chest discomfort, unusual shortness of breath, or persistent dizziness.',
    ],
  },
  requiresManualReview: false,
  modelUsed: 'gemini-3.5-flash-lite (Sample Demo)',
  disclaimer:
    'Educational information only. Not a medical diagnosis or prescription. Please consult your doctor before making medication changes.',
};

export default function WalkInAnalyzerPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [previewTab, setPreviewTab] = useState<'highlights' | 'diet' | 'plan'>(
    'highlights',
  );
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    fileName: string;
    analysis: ReportAnalysisResult;
  } | null>(null);

  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) =>
        prev < LOADING_STEPS.length - 1 ? prev + 1 : prev,
      );
    }, 6500);
    return () => clearInterval(timer);
  }, [loading]);

  const handleFileSelect = (selected: File | null) => {
    if (!selected) return;
    setError(null);
    setFile(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      handleFileSelect(dropped);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a PDF, JPG, or PNG report first.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('language', language);

      const res = await fetch('/api/analyze', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze report.');
      }
      setResult({ fileName: data.fileName, analysis: data.analysis });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to analyze report.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col text-[#0F172A]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/85 backdrop-blur-lg print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#0284C7] text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="flex items-center gap-1.5 text-sm font-extrabold tracking-tight text-[#0F172A]">
                CareReport AI
                <span className="rounded-md bg-gradient-to-r from-teal-50 to-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E] ring-1 ring-teal-200/70">
                  AI
                </span>
              </span>
              <span className="hidden text-[11px] font-medium text-[#64748B] sm:block">
                Medical Report Intelligence &amp; Diet Planner
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/75 px-3 py-1 text-[11px] font-semibold text-[#0F766E] md:inline-flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              AI Vision Ready • No Login Required
            </span>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#1E293B]"
            >
              <Stethoscope className="h-3.5 w-3.5 text-teal-400" />
              Doctor / Hospital Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {!result ? (
          <div className="space-y-12">
            {/* Centered Hero Headline */}
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0F172A] sm:text-5xl">
                Upload any lab report.{' '}
                <span className="text-[#0F766E]">AI explains it clearly.</span>
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
                Instant plain-language summary, High/Low value highlights, a
                5-meal Indian-friendly diet chart, and a daily follow-up plan —
                in English, Hindi, or Gujarati.
              </p>
            </div>

            {/* Interactive AI Workbench (Upload + Live Tabbed Preview) */}
            <div className="grid items-stretch gap-6 lg:grid-cols-12">
              {/* Left (7 cols): AI Analyzer Upload Card */}
              <div className="lg:col-span-7">
                <div className="h-full rounded-3xl bg-gradient-to-br from-teal-500/30 via-sky-500/25 to-indigo-500/20 p-[1.5px] shadow-xl shadow-slate-200/70">
                  <div className="flex h-full flex-col justify-between space-y-6 rounded-[calc(1.5rem-1.5px)] bg-white p-5 sm:p-7">
                    <div className="space-y-6">
                      {/* Language Selector */}
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#475569]">
                            <Languages className="h-4 w-4 text-[#0F766E]" />
                            1. Output Language
                          </label>
                          <span className="text-[11px] font-medium text-[#64748B]">
                            Summary + Diet + Plan
                          </span>
                        </div>
                        <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                          {(
                            [
                              {
                                code: 'en',
                                label: 'English',
                                sub: 'Simple English',
                              },
                              {
                                code: 'hi',
                                label: 'हिन्दी',
                                sub: 'सरल हिन्दी',
                              },
                              {
                                code: 'gu',
                                label: 'ગુજરાતી',
                                sub: 'સરળ ગુજરાતી',
                              },
                            ] as const
                          ).map((item) => {
                            const active = language === item.code;
                            return (
                              <button
                                key={item.code}
                                type="button"
                                onClick={() => setLanguage(item.code)}
                                className={`relative flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all ${
                                  active
                                    ? 'border-[#0F766E] bg-teal-50/80 text-[#0F766E] ring-1 ring-[#0F766E]'
                                    : 'border-slate-200 bg-white text-[#0F172A] hover:border-slate-300 hover:bg-slate-50/80'
                                }`}
                              >
                                <div>
                                  <span className="block text-sm font-bold">
                                    {item.label}
                                  </span>
                                  <span className="hidden text-[11px] text-[#64748B] sm:block">
                                    {item.sub}
                                  </span>
                                </div>
                                {active && (
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-white">
                                    <Check className="h-3 w-3" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Dropzone */}
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#475569]">
                            <FileUp className="h-4 w-4 text-[#0F766E]" />
                            2. Upload Report (PDF, JPG, PNG)
                          </label>
                          <span className="text-[11px] font-medium text-[#64748B]">
                            Max 15 MB
                          </span>
                        </div>

                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => fileInputRef.current?.click()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              fileInputRef.current?.click();
                            }
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragging(true);
                          }}
                          onDragLeave={() => setDragging(false)}
                          onDrop={handleDrop}
                          className={`mt-2.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-all ${
                            dragging
                              ? 'scale-[1.01] border-[#0F766E] bg-teal-50/80'
                              : file
                                ? 'border-emerald-300 bg-emerald-50/45'
                                : 'border-slate-200 bg-[#F8FAFC] hover:border-teal-400 hover:bg-teal-50/25'
                          }`}
                        >
                          <div
                            className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-all ${
                              file
                                ? 'bg-emerald-100 text-[#059669]'
                                : 'bg-gradient-to-br from-teal-100 to-sky-100 text-[#0F766E]'
                            }`}
                          >
                            {file ? (
                              <FileText className="h-7 w-7" />
                            ) : (
                              <UploadCloud className="h-7 w-7" />
                            )}
                          </div>
                          <p className="mt-3.5 text-base font-bold text-[#0F172A]">
                            {file
                              ? file.name
                              : dragging
                                ? 'Drop your report right here'
                                : 'Drag & drop your lab report, or click to browse'}
                          </p>
                          <p className="mt-1 text-xs text-[#64748B]">
                            {file
                              ? `${(file.size / 1024 / 1024).toFixed(2)} MB • Ready for AI extraction`
                              : 'Supports pathology PDFs, phone photos, and scanned sheets'}
                          </p>
                          {file && !loading && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFile(null);
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = '';
                                }
                              }}
                              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] shadow-2xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626]"
                            >
                              <X className="h-3.5 w-3.5" />
                              Remove file
                            </button>
                          )}
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                            className="hidden"
                            onChange={(e) =>
                              handleFileSelect(e.target.files?.[0] || null)
                            }
                          />
                        </div>
                      </div>

                      {error && (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-[#B91C1C]"
                        >
                          {error}
                        </div>
                      )}

                      {loading && (
                        <div className="overflow-hidden rounded-2xl border border-teal-200 bg-[#0B1220] p-4 text-white">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-teal-300">
                            <span className="flex items-center gap-2">
                              <Sparkles className="h-4 w-4 shrink-0 animate-spin" />
                              <span className="animate-gentle-pulse">
                                {LOADING_STEPS[loadingStep]}
                              </span>
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {loadingStep + 1}/{LOADING_STEPS.length}
                            </span>
                          </div>
                          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-teal-400 to-sky-400 transition-all duration-700"
                              style={{
                                width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-4">
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <button
                          type="button"
                          onClick={handleAnalyze}
                          disabled={!file || loading}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#0284C7] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-teal-900/10 transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <Sparkles className="h-4 w-4 animate-spin" />
                              AI is Analyzing...
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4" />
                              Analyze Report with AI
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            setResult({
                              fileName: 'Sample_Lipid_CBC_Report.pdf',
                              analysis: SAMPLE_ANALYSIS,
                            })
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-xs font-bold text-[#0F172A] shadow-2xs transition-colors hover:border-teal-300 hover:bg-teal-50/50 disabled:opacity-50"
                        >
                          <Play className="h-3.5 w-3.5 text-[#0F766E]" />
                          Try Sample Report
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-[11px] text-[#64748B]">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 text-[#059669]" />
                          In-memory processing — walk-in reports are never
                          stored.
                        </span>
                        <Link
                          href="/login"
                          className="font-semibold text-[#0F766E] hover:underline"
                        >
                          Clinic / Doctor Portal →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right (5 cols): Interactive Dark-Mode AI Intelligence Preview */}
              <div className="lg:col-span-5">
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-[#0B1220] p-5 text-white shadow-xl shadow-slate-900/15 sm:p-6">
                  <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-teal-500/20 blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-sky-500/15 blur-3xl" />

                  <div className="relative space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400/20 to-sky-400/20 text-teal-300 ring-1 ring-teal-400/30">
                          <BrainCircuit className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">
                            Live AI Output Preview
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Click tabs to preview what you get
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[10px] font-bold text-teal-300 ring-1 ring-teal-400/25">
                        <Sparkles className="h-3 w-3" />
                        AI Active
                      </span>
                    </div>

                    {/* Interactive Preview Tabs */}
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
                      {(
                        [
                          { id: 'highlights', label: 'Highlights' },
                          { id: 'diet', label: 'Diet Chart' },
                          { id: 'plan', label: 'Follow-Up' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPreviewTab(tab.id)}
                          className={`rounded-lg py-1.5 text-[11px] font-bold transition-all ${
                            previewTab === tab.id
                              ? 'bg-[#0F766E] text-white shadow-xs'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Tab Content */}
                    {previewTab === 'highlights' && (
                      <div className="space-y-2.5">
                        <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                HIGH
                              </span>
                              <span className="font-bold text-white">
                                LDL Cholesterol
                              </span>
                            </div>
                            <span className="font-mono font-bold text-red-300">
                              148 mg/dL
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                            Mildly above target (&lt;100). Reducing fried foods
                            &amp; adding oats helps bring it down.
                          </p>
                        </div>

                        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                LOW
                              </span>
                              <span className="font-bold text-white">
                                Vitamin D (25-OH)
                              </span>
                            </div>
                            <span className="font-mono font-bold text-amber-300">
                              22 ng/mL
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                            Slightly low. Morning sunlight (15–20 mins) and
                            doctor advice recommended.
                          </p>
                        </div>

                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                NORMAL
                              </span>
                              <span className="font-bold text-white">
                                Hemoglobin (Hb)
                              </span>
                            </div>
                            <span className="font-mono font-bold text-emerald-300">
                              13.8 g/dL
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {previewTab === 'diet' && (
                      <div className="space-y-2.5 text-xs">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <p className="font-bold text-teal-300">
                            Breakfast &amp; Morning
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                            Soaked almonds + Oats or Moong dal chilla with mint
                            chutney.
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <p className="font-bold text-teal-300">
                            Lunch &amp; Dinner
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                            2 multigrain rotis, dal, green sabzi &amp; salad.
                            Light khichdi or grilled paneer by 8 PM.
                          </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
                          <p className="font-bold text-emerald-300">
                            Eat More: Oats, flaxseeds, leafy greens
                          </p>
                        </div>
                      </div>
                    )}

                    {previewTab === 'plan' && (
                      <div className="space-y-2.5 text-xs">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <p className="flex items-center gap-1.5 font-bold text-teal-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Daily Routine
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                            30-min brisk walk, 15-min morning sunlight, and 2.5L+
                            water daily.
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <p className="flex items-center gap-1.5 font-bold text-sky-300">
                            <CalendarClock className="h-3.5 w-3.5" />
                            Next Re-Test
                          </p>
                          <p className="mt-1 text-[11px] text-slate-300">
                            Repeat Lipid Profile &amp; Vitamin D in 8–12 weeks.
                          </p>
                        </div>
                        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                          <p className="font-bold text-amber-300">
                            Questions prepared for your next doctor visit
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Animated AI Scan Footer */}
                  <div className="relative mt-5 border-t border-white/10 pt-3.5">
                    <div className="mb-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                      <div className="animate-ai-scan h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-teal-400 to-sky-400" />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>A4 Print &amp; PDF Ready</span>
                      <button
                        type="button"
                        onClick={() =>
                          setResult({
                            fileName: 'Sample_Lipid_CBC_Report.pdf',
                            analysis: SAMPLE_ANALYSIS,
                          })
                        }
                        className="font-bold text-teal-300 hover:text-teal-200"
                      >
                        Open Full Sample →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Card Output Breakdown */}
            <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-[#0F172A]">
                    Everything our AI builds from one report
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                    Clear, structured guidance for patients and families —
                    formatted cleanly for A4 print or PDF.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#334155]">
                  <Printer className="h-3.5 w-3.5 text-[#0F766E]" />
                  A4 Print &amp; PDF Ready
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 transition-colors hover:border-teal-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100/80 text-[#0F766E]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">
                    Plain-Language Summary
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Easy-to-read paragraphs explaining what the test checks and
                    what needs attention.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 transition-colors hover:border-red-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100/80 text-[#DC2626]">
                    <Activity className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">
                    High / Low Highlights
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Abnormal &amp; borderline values paired with exact
                    laboratory reference ranges.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 transition-colors hover:border-emerald-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100/80 text-[#059669]">
                    <Utensils className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">
                    5-Meal Diet Chart
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Morning-to-dinner Indian-friendly meal plan plus foods to
                    eat or limit.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 transition-colors hover:border-amber-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-[#D97706]">
                    <ClipboardCheck className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">
                    Follow-Up Action Plan
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Daily routine steps, re-test timing, warning signs, and
                    doctor questions.
                  </p>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setFile(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Analyze Another Report
              </button>
              <span className="text-xs text-[#64748B]">
                AI-generated summary for{' '}
                <strong className="text-[#0F172A]">{result.fileName}</strong>
              </span>
            </div>
            <AnalysisView
              fileName={result.fileName}
              analysis={result.analysis}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 py-5 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#64748B] sm:px-6">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
            CareReport AI • AI-powered educational report assistant (not a
            medical diagnosis).
          </p>
          <Link
            href="/login"
            className="font-semibold text-[#0F766E] hover:underline"
          >
            Doctor &amp; Hospital Portal
          </Link>
        </div>
      </footer>
    </div>
  );
}
