'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CalendarClock,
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
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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
      explanation:
        'Elevated LDL cholesterol; focus on soluble fiber and healthy fats.',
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
    <div className="flex min-h-screen flex-col bg-[#09090B] text-zinc-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-white">
                CareReport
                <Badge tone="emerald">AI</Badge>
              </span>
              <span className="hidden text-[11px] text-zinc-400 sm:block">
                Medical Report Intelligence
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Badge tone="neutral" className="hidden md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Walk-in Free • No Sign-up
            </Badge>
            <Link href="/login">
              <Button variant="secondary" size="sm">
                <Stethoscope className="h-3.5 w-3.5 text-emerald-400" />
                Doctor / Hospital Portal
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {!result ? (
          <div className="space-y-14">
            {/* Hero Section */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-3xl text-center"
            >
              <h1 className="text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-white sm:text-5xl">
                Understand any lab report in seconds with{' '}
                <span className="text-emerald-400">structured AI.</span>
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Upload a blood test, lipid panel, or thyroid PDF/photo. Get a
                plain-language summary, High/Low highlights, a 5-meal diet
                chart, and a follow-up plan in English, हिन्दी, or ગુજરાતી.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1">
                  <Lock className="h-3.5 w-3.5 text-emerald-400" />
                  Zero storage for walk-ins
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1">
                  <Languages className="h-3.5 w-3.5 text-emerald-400" />
                  English, Hindi &amp; Gujarati
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1">
                  <Printer className="h-3.5 w-3.5 text-emerald-400" />
                  Clean A4 PDF export
                </span>
              </div>
            </motion.section>

            {/* Primary AI Workbench (Upload + Interactive Preview) */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="grid items-stretch gap-6 lg:grid-cols-12"
            >
              {/* Left (7 cols): Upload & Language Card */}
              <Card className="flex flex-col justify-between space-y-6 p-5 sm:p-7 lg:col-span-7">
                <div className="space-y-6">
                  {/* Animated Segmented Language Selector */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
                        <Languages className="h-4 w-4 text-emerald-400" />
                        1. Output Language
                      </label>
                      <span className="text-[11px] text-zinc-500">
                        Summary + Diet + Plan
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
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
                            className="relative rounded-lg px-3 py-2 text-left transition-colors"
                          >
                            {active && (
                              <motion.div
                                layoutId="active-lang-pill"
                                transition={{
                                  type: 'spring',
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="absolute inset-0 rounded-lg border border-zinc-700 bg-zinc-800"
                              />
                            )}
                            <div className="relative z-10">
                              <span
                                className={`block text-sm font-bold ${
                                  active ? 'text-white' : 'text-zinc-400'
                                }`}
                              >
                                {item.label}
                              </span>
                              <span className="hidden text-[11px] text-zinc-500 sm:block">
                                {item.sub}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dropzone */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
                        <FileUp className="h-4 w-4 text-emerald-400" />
                        2. Upload Report (PDF, JPG, PNG)
                      </label>
                      <span className="font-mono text-[11px] text-zinc-500">
                        MAX 15 MB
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
                      className={`mt-2.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center transition-all ${
                        dragging
                          ? 'border-emerald-400 bg-emerald-500/10'
                          : file
                            ? 'border-emerald-500/50 bg-emerald-500/5'
                            : 'border-zinc-700 bg-zinc-950/70 hover:border-zinc-500 hover:bg-zinc-950'
                      }`}
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                          file
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                            : 'border-zinc-800 bg-zinc-900 text-zinc-300'
                        }`}
                      >
                        {file ? (
                          <FileText className="h-6 w-6" />
                        ) : (
                          <UploadCloud className="h-6 w-6" />
                        )}
                      </div>
                      <p className="mt-3.5 text-sm font-bold text-white sm:text-base">
                        {file
                          ? file.name
                          : dragging
                            ? 'Drop your report right here'
                            : 'Drag & drop your lab report, or click to browse'}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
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
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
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
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300"
                    >
                      {error}
                    </div>
                  )}

                  {/* Optional Patient & Diet Context */}
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5">
                    <button
                      type="button"
                      onClick={() => setShowContext((v) => !v)}
                      className="flex w-full items-center justify-between text-left text-xs font-semibold text-zinc-300 hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        <Utensils className="h-3.5 w-3.5 text-emerald-400" />
                        Personalize Diet &amp; Plan (Optional)
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        {showContext ? 'Hide' : `${dietPreference} • Customize`}
                      </span>
                    </button>

                    {showContext && (
                      <div className="mt-3 grid gap-2.5 border-t border-zinc-800 pt-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400">
                            Diet Preference
                          </label>
                          <select
                            value={dietPreference}
                            onChange={(e) => setDietPreference(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-500"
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
                          <label className="block text-[11px] font-semibold text-zinc-400">
                            Patient Age
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="120"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            placeholder="e.g. 42"
                            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400">
                            Existing Conditions
                          </label>
                          <input
                            value={healthFocus}
                            onChange={(e) => setHealthFocus(e.target.value)}
                            placeholder="e.g. BP, Thyroid"
                            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {loading && (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-400">
                        <span className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 shrink-0 animate-spin" />
                          <span>{LOADING_STEPS[loadingStep]}</span>
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500">
                          {loadingStep + 1}/{LOADING_STEPS.length}
                        </span>
                      </div>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                        <motion.div
                          className="h-full rounded-full bg-emerald-500"
                          initial={{ width: '10%' }}
                          animate={{
                            width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%`,
                          }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Row */}
                <div className="space-y-4">
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleAnalyze}
                      disabled={!file || loading}
                      className="flex-1"
                    >
                      {loading ? (
                        <>
                          <Sparkles className="h-4 w-4 animate-spin" />
                          Analyzing Report...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Analyze Report with AI
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>

                    <Button
                      variant="secondary"
                      size="lg"
                      disabled={loading}
                      onClick={() =>
                        setResult({
                          fileName: 'Sample_Lipid_CBC_Report.pdf',
                          analysis: SAMPLE_ANALYSIS,
                        })
                      }
                    >
                      <Play className="h-3.5 w-3.5 text-emerald-400" />
                      Try Sample
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3.5 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-emerald-400" />
                      Processed in memory — never stored for walk-in users.
                    </span>
                    <Link
                      href="/login"
                      className="font-semibold text-emerald-400 hover:underline"
                    >
                      Clinic / Doctor Portal →
                    </Link>
                  </div>
                </div>
              </Card>

              {/* Right (5 cols): Interactive Live AI Output Preview */}
              <Card className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-emerald-400">
                        <BrainCircuit className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">
                          Interactive Output Preview
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          See how AI structures your report
                        </p>
                      </div>
                    </div>
                    <Badge tone="emerald">Sample</Badge>
                  </div>

                  {/* Animated Preview Tabs */}
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                    {(
                      [
                        { id: 'highlights', label: 'Highlights' },
                        { id: 'diet', label: 'Diet Chart' },
                        { id: 'plan', label: 'Follow-Up' },
                      ] as const
                    ).map((tab) => {
                      const active = previewTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPreviewTab(tab.id)}
                          className="relative rounded-lg py-1.5 text-[11px] font-bold transition-colors"
                        >
                          {active && (
                            <motion.div
                              layoutId="active-preview-tab"
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-lg bg-zinc-800"
                            />
                          )}
                          <span
                            className={`relative z-10 ${
                              active ? 'text-white' : 'text-zinc-400'
                            }`}
                          >
                            {tab.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={previewTab}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-2.5"
                    >
                      {previewTab === 'highlights' && (
                        <>
                          <div className="rounded-xl border border-red-500/25 bg-red-500/5 p-3">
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
                            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                              Mildly above target (&lt;100). Reducing fried
                              foods &amp; adding oats helps bring it down.
                            </p>
                          </div>

                          <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-zinc-950">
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
                            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                              Slightly low. Morning sunlight (15–20 mins) and
                              doctor guidance recommended.
                            </p>
                          </div>

                          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-zinc-950">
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
                        </>
                      )}

                      {previewTab === 'diet' && (
                        <>
                          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                            <p className="text-xs font-bold text-emerald-400">
                              Breakfast &amp; Morning
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                              Soaked almonds + Oats or Moong dal chilla with
                              mint chutney.
                            </p>
                          </div>
                          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                            <p className="text-xs font-bold text-emerald-400">
                              Lunch &amp; Dinner
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                              2 multigrain rotis, dal, green sabzi &amp; salad.
                              Light khichdi or grilled paneer by 8 PM.
                            </p>
                          </div>
                          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                            <p className="text-xs font-bold text-emerald-300">
                              Eat More: Oats, flaxseeds, leafy greens
                            </p>
                          </div>
                        </>
                      )}

                      {previewTab === 'plan' && (
                        <>
                          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Daily Routine
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                              30-min brisk walk, 15-min morning sunlight, and
                              2.5L+ water daily.
                            </p>
                          </div>
                          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                            <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                              <CalendarClock className="h-3.5 w-3.5 text-emerald-400" />
                              Next Re-Test
                            </p>
                            <p className="mt-1 text-[11px] text-zinc-300">
                              Repeat Lipid Profile &amp; Vitamin D in 8–12
                              weeks.
                            </p>
                          </div>
                          <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                            <p className="text-xs font-bold text-amber-300">
                              Doctor visit questions included
                            </p>
                          </div>
                        </>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-3.5 text-[11px] text-zinc-400">
                  <span>A4 Print &amp; PDF Ready</span>
                  <button
                    type="button"
                    onClick={() =>
                      setResult({
                        fileName: 'Sample_Lipid_CBC_Report.pdf',
                        analysis: SAMPLE_ANALYSIS,
                      })
                    }
                    className="font-bold text-emerald-400 hover:text-emerald-300"
                  >
                    Open Full Sample →
                  </button>
                </div>
              </Card>
            </motion.section>

            {/* How It Works (3-Step Flow) */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-white">
                    How CareReport AI works
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                    From raw laboratory PDF or phone photo to a clear patient
                    action plan in three steps.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {[
                  {
                    step: '01',
                    title: 'Upload PDF or Photo',
                    desc: 'Select any pathology report PDF or camera photo up to 15 MB and pick English, Hindi, or Gujarati.',
                  },
                  {
                    step: '02',
                    title: 'AI Extracts & Checks Ranges',
                    desc: 'Every parameter, unit, and lab reference range is preserved and flagged as Normal, Borderline, High, or Low.',
                  },
                  {
                    step: '03',
                    title: 'Print or Share Care Plan',
                    desc: 'Review the plain-language summary, 5-meal diet chart, and doctor questions — or export a clean A4 PDF.',
                  },
                ].map((item) => (
                  <Card key={item.step} className="p-5">
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      STEP {item.step}
                    </span>
                    <h3 className="mt-2 text-sm font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {item.desc}
                    </p>
                  </Card>
                ))}
              </div>
            </section>

            {/* 4-Card Output Breakdown */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-emerald-400">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-white">
                  Plain-Language Summary
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Clear paragraphs explaining what the report checks and what
                  needs attention.
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-red-400">
                  <Activity className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-white">
                  High / Low Highlights
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Abnormal &amp; borderline values paired with exact reference
                  ranges.
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-emerald-400">
                  <Utensils className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-white">
                  5-Meal Diet Chart
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Morning-to-dinner Indian-friendly meal plan plus foods to eat
                  or limit.
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-amber-400">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-white">
                  Follow-Up Action Plan
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Daily routine steps, re-test timing, warning signs, and doctor
                  questions.
                </p>
              </Card>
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
              <span className="text-xs text-zinc-400">
                AI-generated summary for{' '}
                <strong className="text-white">{result.fileName}</strong>
              </span>
            </div>
            <AnalysisView
              fileName={result.fileName}
              analysis={result.analysis}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800/80 bg-[#09090B] py-5 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:px-6">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            CareReport AI • Educational report assistant (not a medical
            diagnosis).
          </p>
          <Link
            href="/login"
            className="font-semibold text-emerald-400 hover:underline"
          >
            Doctor &amp; Hospital Portal
          </Link>
        </div>
      </footer>
    </div>
  );
}
