'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  HeartPulse,
  Languages,
  Lock,
  MessageSquare,
  Play,
  Printer,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  UploadCloud,
  X,
} from 'lucide-react';
import { AnalysisView } from '@/components/AnalysisView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ReportAnalysisResult, SupportedLanguage } from '@/lib/types';

const LOADING_STEPS = [
  'Reading laboratory values and reference ranges...',
  'Translating findings into clear, everyday language...',
  'Building your personalized diet chart and follow-up plan...',
];

const SAMPLE_ANALYSIS: ReportAnalysisResult = {
  reportType: 'Lipid Profile & CBC (Sample)',
  reportDetails: {
    reportDate: 'Not specified in sample',
    laboratoryName: 'Sample data',
    specimenType: 'Blood',
    otherObservations: [],
    reviewNotes: [],
  },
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
        'Mildly above ideal range. Reducing fried foods, excess ghee/butter, and refined snacks helps lower LDL.',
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
      explanation:
        'Elevated LDL cholesterol; focus on soluble fiber and healthy fats.',
      testPurpose:
        'LDL cholesterol is measured as part of a lipid profile to assess blood cholesterol levels.',
      clinicianQuestion:
        'How should this result be interpreted alongside my personal health history?',
    },
    {
      parameter: 'Vitamin D (25-OH)',
      observedValue: '22',
      unit: 'ng/mL',
      referenceRange: '30 - 100 ng/mL',
      status: 'borderline',
      explanation: 'Mildly insufficient Vitamin D level.',
      testPurpose:
        'This test measures the circulating 25-hydroxy vitamin D level in blood.',
      clinicianQuestion:
        'Does this result need follow-up based on my symptoms or health history?',
    },
    {
      parameter: 'Hemoglobin (Hb)',
      observedValue: '13.8',
      unit: 'g/dL',
      referenceRange: '13.0 - 17.0 g/dL',
      status: 'within_range',
      explanation: 'Within healthy reference range.',
      testPurpose:
        'Hemoglobin is the oxygen-carrying protein measured in red blood cells.',
      clinicianQuestion:
        'Does this value need interpretation alongside my other blood count results?',
    },
    {
      parameter: 'Fasting Blood Glucose',
      observedValue: '94',
      unit: 'mg/dL',
      referenceRange: '70 - 99 mg/dL',
      status: 'within_range',
      explanation: 'Normal fasting glucose.',
      testPurpose:
        'Fasting glucose measures blood sugar after a period without food.',
      clinicianQuestion:
        'How does this fasting result fit with my overall blood sugar screening?',
    },
  ],
  dietChart: {
    morning: 'Warm water with soaked almonds (4-5) & walnuts (2).',
    breakfast:
      'Oats / vegetable daliya or 2 moong dal chilla with mint chutney.',
    lunch:
      '2 multigrain rotis, 1 bowl dal, green sabzi, and fresh cucumber-tomato salad.',
    eveningSnack:
      'Roasted makhana or a seasonal fruit (apple / guava) with green tea.',
    dinner:
      'Light khichdi or grilled paneer/tofu with sautéed vegetables (by 8 PM).',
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
  const [showContext, setShowContext] = useState(false);
  const [dietPreference, setDietPreference] = useState('Balanced');
  const [age, setAge] = useState('');
  const [healthFocus, setHealthFocus] = useState('');
  const [showcaseTab, setShowcaseTab] = useState<'highlights' | 'diet' | 'qa'>(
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
      if (dietPreference) fd.append('dietPreference', dietPreference);
      if (age.trim()) fd.append('age', age.trim());
      if (healthFocus.trim()) fd.append('healthFocus', healthFocus.trim());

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
    <div className="landing-shell flex min-h-screen flex-col text-zinc-950">
      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#e9e7df] bg-[#fbfaf7]/90 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#17483B] text-white">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-zinc-950">
                  CareReport
                </span>
                <Badge tone="emerald" className="px-1.5 py-0 text-[9px]">
                  AI
                </Badge>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-xs font-semibold text-zinc-500 md:flex">
              <span className="status-dot h-2 w-2 rounded-full bg-emerald-500" />
              No login required
            </div>
            <Link href="/login">
              <Button variant="secondary" size="sm">
                <Stethoscope className="h-3.5 w-3.5 text-[#087A5B]" />
                <span className="hidden sm:inline">Doctor Portal</span>
                <span className="sm:hidden">Portal</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        {!result ? (
          <div className="space-y-16 sm:space-y-20">
            <section className="mx-auto max-w-6xl space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38 }}
                className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#143f34_0%,#1d5845_100%)] px-6 py-7 text-white shadow-[0_26px_60px_-40px_rgba(23,72,59,0.72)] sm:px-10 sm:py-9"
              >
                <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/[0.07]" />
                <div className="pointer-events-none absolute -right-2 -top-16 h-56 w-56 rounded-full border border-white/[0.07]" />
                <div className="relative grid items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10">
                  <div className="text-center md:text-left">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-50">
                      <Sparkles className="h-3.5 w-3.5" />
                      A clearer way to read your lab results
                    </div>
                    <h1 className="display-title mt-4 text-[34px] font-bold leading-[1.08] text-white sm:text-[44px]">
                      Your lab report,
                      <span className="block text-[#B9E6D0]">
                        in plain language.
                      </span>
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-emerald-50/80 sm:text-base">
                      Understand key numbers and possible next steps—in the
                      language you&apos;re most comfortable with.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                      {['English', 'હિન્દી', 'ગુજરાતી'].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-medium text-white/85"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mx-auto w-full max-w-[390px] rounded-[20px] border border-white/60 bg-[#fbfaf7] p-4 text-left text-zinc-900 shadow-[0_18px_48px_-28px_rgba(0,0,0,0.55)] sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f1e9] text-[#35644e]">
                          <Activity className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-zinc-900">
                            Lipid Profile
                          </p>
                          <p className="text-[10px] text-zinc-500">
                            Example report insights
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#edf4ed] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-[#35644e]">
                        Sample
                      </span>
                    </div>
                    <div className="my-4 h-px bg-[#e9e7df]" />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold text-zinc-800">
                            LDL Cholesterol
                          </p>
                          <p className="mt-0.5 text-[10px] text-zinc-500">
                            Reference: &lt; 100 mg/dL
                          </p>
                        </div>
                        <span className="rounded-lg bg-[#fff3e8] px-2.5 py-1.5 font-mono text-xs font-bold text-[#a75a24]">
                          148 mg/dL
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold text-zinc-800">
                            Hemoglobin
                          </p>
                          <p className="mt-0.5 text-[10px] text-zinc-500">
                            Reference: 13–17 g/dL
                          </p>
                        </div>
                        <span className="rounded-lg bg-[#edf5ef] px-2.5 py-1.5 font-mono text-xs font-bold text-[#35644e]">
                          13.8 g/dL
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f0f4ee] p-3">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#47755e]" />
                      <p className="text-[10px] leading-relaxed text-[#52675a]">
                        Clear explanations, with your original values kept in
                        view.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Report Upload */}
              <motion.div
                id="upload-workspace"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.06 }}
                className="relative"
              >
                <div className="rounded-[22px] border border-[#e8e5dc] bg-white p-4 shadow-[0_18px_55px_-42px_rgba(36,48,41,0.34)] sm:p-6">
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#668276]">
                        Start here
                      </p>
                      <h2 className="mt-1 text-lg font-bold tracking-tight text-zinc-950">
                        Add your lab report
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#f2f5f1] px-3 py-1.5 text-[11px] font-semibold text-[#547062]">
                      PDF · JPG · PNG, up to 15 MB
                    </span>
                  </div>
                {/* Top Toolbar: Language Pills + Personalize Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                  <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/80 p-1">
                    {(
                      [
                        { code: 'en', label: 'English' },
                        { code: 'hi', label: 'हिन्दी' },
                        { code: 'gu', label: 'ગુજરાતી' },
                      ] as const
                    ).map((item) => {
                      const active = language === item.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => setLanguage(item.code)}
                          className="relative rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors"
                        >
                          {active && (
                            <motion.div
                              layoutId="home-lang-pill"
                              transition={{
                                type: 'spring',
                                stiffness: 450,
                                damping: 34,
                              }}
                              className="absolute inset-0 rounded-lg bg-white shadow-2xs ring-1 ring-zinc-200/80"
                            />
                          )}
                          <span
                            className={`relative z-10 ${
                              active ? 'text-zinc-950' : 'text-zinc-500'
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowContext((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      showContext
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Personalize ({dietPreference})
                  </button>
                </div>

                {/* Expandable Personalize Drawer */}
                <AnimatePresence>
                  {showContext && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mb-4 grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600">
                            Diet Preference
                          </label>
                          <select
                            value={dietPreference}
                            onChange={(e) => setDietPreference(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 outline-none focus:border-emerald-600"
                          >
                            <option value="Balanced">Balanced</option>
                            <option value="Vegetarian">Vegetarian</option>
                            <option value="Jain">Jain (No Onion/Garlic)</option>
                            <option value="Diabetic-Friendly">
                              Diabetic-Friendly
                            </option>
                            <option value="High-Protein">High-Protein</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600">
                            Patient Age (Optional)
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="120"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            placeholder="e.g. 42"
                            className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600">
                            Health Focus (Optional)
                          </label>
                          <input
                            value={healthFocus}
                            onChange={(e) => setHealthFocus(e.target.value)}
                            placeholder="e.g. BP, Thyroid"
                            className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Spacious Dropzone */}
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
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-9 text-center transition-all ${
                    dragging
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : file
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : 'border-[#d9ded5] bg-[#fafbf8] hover:border-[#9bb4a4] hover:bg-[#f5f8f3]'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
                      file
                        ? 'border-emerald-200 bg-emerald-100 text-emerald-700'
                        : 'border-[#d8e6dc] bg-[#edf5ef] text-[#35644e]'
                    }`}
                  >
                    {file ? (
                      <FileText className="h-6 w-6" />
                    ) : (
                      <UploadCloud className="h-6 w-6" />
                    )}
                  </div>
                  <p className="mt-3.5 text-sm font-bold text-zinc-950 sm:text-base">
                    {file
                      ? file.name
                      : dragging
                        ? 'Drop your report right here'
                        : 'Drop your lab report here, or click to browse'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {file
                      ? `${(file.size / 1024 / 1024).toFixed(2)} MB • Ready for AI analysis`
                      : 'Supports PDF, JPG, PNG up to 15 MB'}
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
                      className="mt-3 inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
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

                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span>{error}</span>
                      {file && !loading && (
                        <button
                          type="button"
                          onClick={handleAnalyze}
                          className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 font-bold text-red-700 hover:bg-red-100"
                        >
                          Try Again
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-800">
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 shrink-0 animate-spin" />
                        <span>{LOADING_STEPS[loadingStep]}</span>
                      </span>
                      <span className="font-mono text-[11px] text-emerald-700">
                        {loadingStep + 1}/{LOADING_STEPS.length}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70">
                      <motion.div
                        className="h-full rounded-full bg-emerald-600"
                        initial={{ width: '12%' }}
                        animate={{
                          width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%`,
                        }}
                        transition={{ duration: 0.6 }}
                      />
                    </div>
                  </div>
                )}

                {/* Bottom Command Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      disabled={loading}
                      onClick={() =>
                        setResult({
                          fileName: 'Sample_Lipid_CBC_Report.pdf',
                          analysis: SAMPLE_ANALYSIS,
                        })
                      }
                    >
                      <Play className="h-3.5 w-3.5 text-emerald-600" />
                      Try Sample Report
                    </Button>
                    <span className="hidden items-center gap-1.5 text-[11px] text-zinc-500 sm:inline-flex">
                      <Lock className="h-3.5 w-3.5 text-emerald-600" />
                      In-memory only
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    onClick={handleAnalyze}
                    disabled={!file || loading}
                  >
                    {loading ? (
                      <>
                        <Sparkles className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Analyze Report
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
                </div>
              </motion.div>
            </section>

            {/* Full-Width Interactive Product Showcase */}
            <section id="sample-preview" className="mx-auto max-w-5xl space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">
                    See what CareReport AI generates
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600">
                    Every report is organized into clear, patient-friendly
                    sections ready for print or sharing.
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/80 p-1">
                  {(
                    [
                      { id: 'highlights', label: 'Lab Highlights' },
                      { id: 'diet', label: '5-Meal Diet Chart' },
                      { id: 'qa', label: 'Follow-Up & Q&A' },
                    ] as const
                  ).map((tab) => {
                    const active = showcaseTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setShowcaseTab(tab.id)}
                        className="relative rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors"
                      >
                        {active && (
                          <motion.div
                            layoutId="showcase-tab-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 450,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-lg bg-white shadow-2xs ring-1 ring-zinc-200/80"
                          />
                        )}
                        <span
                          className={`relative z-10 ${
                            active ? 'text-zinc-950' : 'text-zinc-500'
                          }`}
                        >
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={showcaseTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    {showcaseTab === 'highlights' && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                HIGH
                              </span>
                              <span className="text-sm font-bold text-zinc-950">
                                LDL Cholesterol
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold text-zinc-950">
                              148 mg/dL
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] text-zinc-500">
                            Normal Range: &lt; 100 mg/dL
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                            Mildly above target. Cutting down deep-fried snacks
                            and adding soluble fiber like oats helps lower it.
                          </p>
                        </div>

                        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-amber-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                LOW
                              </span>
                              <span className="text-sm font-bold text-zinc-950">
                                Vitamin D (25-OH)
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold text-zinc-950">
                              22 ng/mL
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] text-zinc-500">
                            Normal Range: 30 - 100 ng/mL
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                            Slightly insufficient. 15-20 minutes of morning
                            sunlight and doctor-guided Vitamin D support help.
                          </p>
                        </div>

                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                NORMAL
                              </span>
                              <span className="text-sm font-bold text-zinc-950">
                                Hemoglobin (Hb)
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold text-zinc-950">
                              13.8 g/dL
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-zinc-700">
                            Healthy oxygen-carrying capacity in your blood.
                          </p>
                        </div>

                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                NORMAL
                              </span>
                              <span className="text-sm font-bold text-zinc-950">
                                Fasting Glucose
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold text-zinc-950">
                              94 mg/dL
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-zinc-700">
                            Normal fasting blood sugar level.
                          </p>
                        </div>
                      </div>
                    )}

                    {showcaseTab === 'diet' && (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        {[
                          {
                            meal: 'Early Morning',
                            text: 'Warm water with soaked almonds (4-5) & walnuts (2).',
                          },
                          {
                            meal: 'Breakfast',
                            text: 'Oats daliya or 2 moong dal chilla with mint chutney.',
                          },
                          {
                            meal: 'Lunch',
                            text: '2 multigrain rotis, dal, green sabzi & fresh salad.',
                          },
                          {
                            meal: 'Evening Snack',
                            text: 'Roasted makhana or seasonal fruit with green tea.',
                          },
                          {
                            meal: 'Dinner',
                            text: 'Light khichdi or grilled paneer & veggies by 8 PM.',
                          },
                        ].map((m) => (
                          <div
                            key={m.meal}
                            className="rounded-xl border border-zinc-200 bg-zinc-50 p-4"
                          >
                            <p className="text-xs font-bold text-emerald-700">
                              {m.meal}
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                              {m.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {showcaseTab === 'qa' && (
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                          <p className="flex items-center gap-2 text-xs font-bold text-zinc-950">
                            <CalendarClock className="h-4 w-4 text-emerald-600" />
                            Daily Routine &amp; Next Checkup
                          </p>
                          <ul className="space-y-1.5 text-xs text-zinc-700">
                            <li className="flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              30-min brisk walk + 15-min morning sunlight
                            </li>
                            <li className="flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              Repeat Lipid Profile &amp; Vitamin D in 8-12 weeks
                            </li>
                          </ul>
                        </div>

                        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                          <p className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                            <MessageSquare className="h-4 w-4" />
                            Follow-Up Q&amp;A Example
                          </p>
                          <p className="text-xs font-semibold text-zinc-900">
                            Q: Which foods should I avoid first?
                          </p>
                          <p className="text-xs leading-relaxed text-zinc-700">
                            Start by limiting deep-fried snacks, bakery items,
                            and excess butter/ghee to help bring down your LDL
                            cholesterol of 148 mg/dL.
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </section>

            {/* Minimal 3-Column Feature Strip */}
            <section className="mx-auto grid max-w-5xl gap-8 border-t border-zinc-200 pt-12 sm:grid-cols-3">
              <div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-emerald-600">
                  <Languages className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-zinc-950">
                  3 Languages, Plain Words
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  Every summary, diet chart, and audio readout adapts to
                  English, Hindi, or Gujarati.
                </p>
              </div>

              <div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-emerald-600">
                  <Activity className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-zinc-950">
                  Exact Lab Numbers Preserved
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  Observed values, units, and reference ranges are checked
                  side-by-side without guessing.
                </p>
              </div>

              <div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-emerald-600">
                  <Printer className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-zinc-950">
                  WhatsApp &amp; A4 Print Ready
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  Copy a clean WhatsApp summary in one click or print a
                  structured A4 care handout.
                </p>
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setResult(null);
                  setFile(null);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Analyze Another Report
              </Button>
              <span className="text-xs text-zinc-500">
                AI-generated summary for{' '}
                <strong className="text-zinc-950">{result.fileName}</strong>
              </span>
            </div>
            <AnalysisView
              fileName={result.fileName}
              analysis={result.analysis}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-white py-5 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:px-6">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            CareReport AI • Educational report assistant (not a medical
            diagnosis).
          </p>
          <Link
            href="/login"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Doctor &amp; Hospital Portal
          </Link>
        </div>
      </footer>
    </div>
  );
}
