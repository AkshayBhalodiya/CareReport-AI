'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileText,
  HeartPulse,
  MessageSquare,
  MinusCircle,
  Printer,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Stethoscope,
  Utensils,
  Volume2,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ReportAnalysisResult } from '@/lib/types';

interface AnalysisViewProps {
  fileName: string;
  analysis: ReportAnalysisResult;
  patientName?: string;
}

export function AnalysisView({
  fileName,
  analysis,
  patientName,
}: AnalysisViewProps) {
  const [filter, setFilter] = useState<'all' | 'attention'>('all');
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [qaList, setQaList] = useState<Array<{ q: string; a: string }>>([]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleCopyWhatsApp = async () => {
    const highlightsText = analysis.mainHighlights
      .slice(0, 5)
      .map((h) => `• [${h.tag}] ${h.parameter}: ${h.value} (${h.meaning})`)
      .join('\n');
    const routineText = analysis.followUpPlan.dailyRoutine
      .slice(0, 4)
      .map((r) => `• ${r}`)
      .join('\n');

    const text = [
      `*CareReport AI — ${analysis.reportType}*`,
      patientName ? `Patient: ${patientName}` : null,
      '',
      '*Summary:*',
      analysis.reportSummary,
      highlightsText ? `\n*Key Highlights:*\n${highlightsText}` : null,
      routineText ? `\n*Daily Routine:*\n${routineText}` : null,
      `\n_${analysis.disclaimer}_`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(analysis.reportSummary);
    utterance.lang =
      analysis.language === 'hi'
        ? 'hi-IN'
        : analysis.language === 'gu'
          ? 'gu-IN'
          : 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleAskQuestion = async (qText?: string) => {
    const q = (qText ?? question).trim();
    if (!q || asking) return;
    setAsking(true);
    setAskError(null);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, analysis }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not get an answer.');
      }
      setQaList((prev) => [...prev, { q, a: data.answer }]);
      if (!qText) setQuestion('');
    } catch (err: unknown) {
      setAskError(
        err instanceof Error ? err.message : 'Failed to ask follow-up.',
      );
    } finally {
      setAsking(false);
    }
  };

  const outsideFindings = analysis.findings.filter(
    (f) => f.status === 'outside_range' || f.status === 'borderline',
  );
  const withinCount = analysis.findings.filter(
    (f) => f.status === 'within_range',
  ).length;
  const borderlineCount = analysis.findings.filter(
    (f) => f.status === 'borderline',
  ).length;
  const outsideCount = analysis.findings.filter(
    (f) => f.status === 'outside_range',
  ).length;
  const visibleFindings =
    filter === 'attention' ? outsideFindings : analysis.findings;

  const summaryParagraphs = analysis.reportSummary
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Print-Only Clinical Letterhead (White Paper) */}
      <div className="hidden print:flex print:items-start print:justify-between print:border-b-2 print:border-[#0F766E] print:pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F766E] text-white">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-[#0F172A]">
              CareReport AI — Patient Care &amp; Report Summary
            </p>
            <p className="text-[11px] text-[#475569]">
              Report Type: <strong>{analysis.reportType}</strong> • Source:{' '}
              {fileName}
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] text-[#475569]">
          {patientName && (
            <p className="font-bold text-[#0F172A]">Patient: {patientName}</p>
          )}
          <p>
            Language: {analysis.language.toUpperCase()} •{' '}
            {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Web Report Header & Quick Section Jump */}
      <Card className="p-5 sm:p-6 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="emerald">
                <Sparkles className="h-3 w-3" />
                AI-Synthesized
              </Badge>
              <Badge tone="neutral">{analysis.reportType}</Badge>
              <Badge tone="neutral">{analysis.language.toUpperCase()}</Badge>
              {patientName && (
                <Badge tone="emerald">Patient: {patientName}</Badge>
              )}
            </div>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Report Summary &amp; Care Plan
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              File: <span className="font-medium text-zinc-200">{fileName}</span>{' '}
              • Analyzed with {analysis.modelUsed}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleToggleSpeech}
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 text-red-400" />
                  Stop Audio
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                  Listen Summary
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleCopyWhatsApp}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-emerald-400" />
                  Copy WhatsApp
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </Button>
          </div>
        </div>

        {/* At-a-Glance Findings Breakdown */}
        {analysis.findings.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-zinc-800 pt-4">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-emerald-400">
                Within Range
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">
                {withinCount}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-amber-400">
                Borderline
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">
                {borderlineCount}
              </p>
            </div>
            <div className="rounded-xl border border-red-500/25 bg-red-500/5 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-red-400">
                Needs Attention
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">
                {outsideCount}
              </p>
            </div>
          </div>
        )}

        {/* Quick Jump Pills */}
        <nav
          aria-label="Report sections"
          className="mt-4 flex flex-wrap gap-2 border-t border-zinc-800 pt-4"
        >
          <a
            href="#summary"
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            Summary
          </a>
          {analysis.mainHighlights.length > 0 && (
            <a
              href="#highlights"
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              Highlights ({analysis.mainHighlights.length})
            </a>
          )}
          <a
            href="#diet"
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            Diet Chart
          </a>
          <a
            href="#followup"
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            Follow-Up Plan
          </a>
          {analysis.findings.length > 0 && (
            <a
              href="#findings"
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              Lab Values ({analysis.findings.length})
            </a>
          )}
        </nav>
      </Card>

      {analysis.requiresManualReview && (
        <div className="print-avoid-break flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200 print:rounded-xl print:border-amber-200 print:bg-amber-50 print:p-3 print:text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400 print:text-[#D97706]" />
          <div>
            <p className="font-bold">
              Please Verify Values Against Original Report
            </p>
            <p className="mt-0.5 text-xs opacity-85">
              Some numbers or text in the uploaded document were harder to read
              automatically.
            </p>
          </div>
        </div>
      )}

      {/* Plain-Language Summary */}
      <section
        id="summary"
        className="print-avoid-break scroll-mt-20 rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-6 print:rounded-xl print:border-slate-300 print:bg-white print:p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-emerald-400 print:border-0 print:bg-teal-50 print:text-[#0F766E]">
            <FileText className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-white print:text-[#0F172A]">
            Plain-Language Report Summary
          </h3>
        </div>
        <div className="mt-4 max-w-[70ch] space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:p-5 print:mt-3 print:max-w-none print:border-slate-200 print:bg-[#F8FAFC] print:p-3.5">
          {summaryParagraphs.map((para, i) => (
            <p
              key={i}
              className="text-sm leading-7 text-zinc-200 sm:text-[15px] print:text-[10pt] print:leading-relaxed print:text-[#1E293B]"
            >
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* Main Highlights */}
      {analysis.mainHighlights.length > 0 && (
        <section
          id="highlights"
          className="scroll-mt-20 rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-6 print:rounded-xl print:border-slate-300 print:bg-white print:p-4"
        >
          <h3 className="text-base font-extrabold text-white print:text-[#0F172A]">
            Main Highlights (High / Low / Key Values)
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-2.5">
            {analysis.mainHighlights.map((h, idx) => {
              const boxClass =
                h.tag === 'HIGH'
                  ? 'border-red-500/25 bg-red-500/5 print:border-red-200 print:bg-red-50/50'
                  : h.tag === 'LOW'
                    ? 'border-amber-500/25 bg-amber-500/5 print:border-amber-200 print:bg-amber-50/50'
                    : h.tag === 'BORDERLINE'
                      ? 'border-amber-500/25 bg-amber-500/5 print:border-amber-200 print:bg-amber-50/35'
                      : 'border-emerald-500/25 bg-emerald-500/5 print:border-emerald-200 print:bg-emerald-50/40';
              const tagClass =
                h.tag === 'HIGH'
                  ? 'bg-red-500 text-white print:bg-[#DC2626]'
                  : h.tag === 'LOW'
                    ? 'bg-amber-500 text-zinc-950 print:bg-[#D97706] print:text-white'
                    : h.tag === 'BORDERLINE'
                      ? 'bg-amber-500 text-zinc-950 print:bg-amber-600 print:text-white'
                      : 'bg-emerald-500 text-zinc-950 print:bg-[#059669] print:text-white';

              return (
                <div
                  key={idx}
                  className={`print-avoid-break rounded-xl border p-4 print:p-3 ${boxClass}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide ${tagClass}`}
                      >
                        {h.tag}
                      </span>
                      <span className="text-sm font-bold text-white print:text-xs print:text-[#0F172A]">
                        {h.parameter}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-xs font-bold text-white print:border-slate-200 print:bg-white print:text-[#0F172A]">
                      {h.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-zinc-400 print:text-[#64748B]">
                    Normal Range: {h.normalRange || 'See lab sheet'}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300 print:text-[#334155]">
                    {h.meaning}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Detailed Diet Chart */}
      <section
        id="diet"
        className="scroll-mt-20 rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-6 print:rounded-xl print:border-slate-300 print:bg-white print:p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-emerald-400 print:border-0 print:bg-emerald-50 print:text-[#059669]">
            <Utensils className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-white print:text-[#0F172A]">
            Recommended Daily Diet Chart
          </h3>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 print:mt-3 print:grid-cols-3 print:gap-2.5">
          {[
            { label: 'Early Morning', value: analysis.dietChart.morning },
            { label: 'Breakfast', value: analysis.dietChart.breakfast },
            { label: 'Lunch', value: analysis.dietChart.lunch },
            { label: 'Evening Snack', value: analysis.dietChart.eveningSnack },
            { label: 'Dinner', value: analysis.dietChart.dinner },
          ].map((meal) => (
            <div
              key={meal.label}
              className="print-avoid-break rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 print:border-slate-300 print:bg-[#F8FAFC] print:p-3"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 print:text-[#0F766E]">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                {meal.label}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300 print:text-[#334155]">
                {meal.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="print-avoid-break rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 print:border-emerald-200 print:bg-emerald-50/45 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 print:text-[#059669]">
              <CheckCircle2 className="h-4 w-4" />
              Foods to Eat More
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-200 print:text-[#1E293B]">
              {analysis.dietChart.foodsToEat.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 print:bg-[#059669]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="print-avoid-break rounded-xl border border-red-500/25 bg-red-500/5 p-4 print:border-red-200 print:bg-red-50/45 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-red-400 print:text-[#DC2626]">
              <MinusCircle className="h-4 w-4" />
              Foods to Limit / Avoid
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-200 print:text-[#1E293B]">
              {analysis.dietChart.foodsToAvoid.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400 print:bg-[#DC2626]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Detailed Follow-Up & Action Plan */}
      <section
        id="followup"
        className="scroll-mt-20 rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-6 print:rounded-xl print:border-slate-300 print:bg-white print:p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-emerald-400 print:border-0 print:bg-teal-50 print:text-[#0F766E]">
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-white print:text-[#0F172A]">
            Detailed Follow-Up &amp; Daily Action Plan
          </h3>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="print-avoid-break rounded-xl border border-zinc-800 bg-zinc-950 p-4 print:border-slate-300 print:bg-[#F8FAFC] print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 print:text-[#0F766E]">
              <CheckCircle2 className="h-4 w-4" />
              What to Follow Daily
            </p>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-200 print:text-[#1E293B]">
              {analysis.followUpPlan.dailyRoutine.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-zinc-800 font-mono text-[10px] font-bold text-emerald-400 print:bg-teal-100 print:text-[#0F766E]">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 print:space-y-3">
            <div className="print-avoid-break rounded-xl border border-zinc-800 bg-zinc-950 p-4 print:border-teal-200 print:bg-teal-50/45 print:p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-white print:text-[#0F766E]">
                <CalendarClock className="h-4 w-4 text-emerald-400 print:text-[#0F766E]" />
                Next Follow-Up &amp; Re-Test Timing
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 print:text-[#1E293B]">
                {analysis.followUpPlan.nextCheckup}
              </p>
            </div>

            <div className="print-avoid-break rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 print:border-amber-200 print:bg-amber-50/45 print:p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-400 print:text-[#B45309]">
                <Stethoscope className="h-4 w-4" />
                Questions to Ask Your Doctor
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-200 print:text-[#1E293B]">
                {analysis.followUpPlan.doctorQuestions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400 print:bg-[#D97706]" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {analysis.followUpPlan.warningSigns.length > 0 && (
          <div className="print-avoid-break mt-4 rounded-xl border border-red-500/25 bg-red-500/5 p-4 print:mt-3 print:border-red-200 print:bg-red-50/55 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-red-400 print:text-[#DC2626]">
              <ShieldAlert className="h-4 w-4" />
              When to Contact a Doctor Promptly
            </p>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-red-200 print:text-[#7F1D1D]">
              {analysis.followUpPlan.warningSigns.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400 print:bg-[#DC2626]" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Full Lab Table */}
      {analysis.findings.length > 0 && (
        <section
          id="findings"
          className="scroll-mt-20 rounded-2xl border border-zinc-800/90 bg-zinc-900/90 print:rounded-xl print:border-slate-300 print:bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 p-5 print:border-slate-200 print:px-4 print:py-3">
            <h3 className="text-base font-extrabold text-white print:text-[#0F172A]">
              Complete Lab Values ({analysis.findings.length})
            </h3>
            <div className="flex gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 p-1 print:hidden">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === 'all'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                All ({analysis.findings.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('attention')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === 'attention'
                    ? 'bg-red-500 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Needs Attention ({outsideFindings.length})
              </button>
            </div>
          </div>

          <div className="divide-y divide-zinc-800/80 print:divide-slate-200">
            {visibleFindings.length === 0 ? (
              <p className="p-6 text-center text-xs text-zinc-400 print:text-[#64748B]">
                All recorded values are within normal range.
              </p>
            ) : (
              visibleFindings.map((f, idx) => {
                const statusBadge =
                  f.status === 'outside_range'
                    ? {
                        label: 'Outside Range',
                        cls: 'bg-red-500/10 text-red-300 border-red-500/30 print:bg-red-50 print:text-[#DC2626] print:border-red-200',
                      }
                    : f.status === 'borderline'
                      ? {
                          label: 'Borderline',
                          cls: 'bg-amber-500/10 text-amber-300 border-amber-500/30 print:bg-amber-50 print:text-[#B45309] print:border-amber-200',
                        }
                      : f.status === 'within_range'
                        ? {
                            label: 'Within Range',
                            cls: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 print:bg-emerald-50 print:text-[#059669] print:border-emerald-200',
                          }
                        : {
                            label: 'Recorded',
                            cls: 'bg-zinc-800 text-zinc-300 border-zinc-700 print:bg-slate-100 print:text-[#475569] print:border-slate-200',
                          };

                return (
                  <div
                    key={idx}
                    className="print-avoid-break space-y-1.5 p-4 sm:px-6 print:px-4 print:py-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white print:text-xs print:text-[#0F172A]">
                          {f.parameter}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-mono font-bold text-white print:text-[#0F172A]">
                          {f.observedValue} {f.unit}
                        </span>
                        <span className="text-zinc-400 print:text-[#64748B]">
                          Ref: {f.referenceRange || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-400 print:text-[#475569]">
                      {f.explanation}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* Interactive Follow-Up Q&A */}
      <Card className="p-5 sm:p-6 print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-emerald-400">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Ask AI About This Report
            </h3>
            <p className="text-[11px] text-zinc-400">
              Ask food, lifestyle, or lab value questions based on your results.
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          {[
            'Which foods should I avoid first?',
            'Explain the most important value here',
            'When should I re-test?',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={asking}
              onClick={() => handleAskQuestion(preset)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-[11px] font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>

        {qaList.length > 0 && (
          <div className="mt-4 space-y-3">
            {qaList.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs"
              >
                <p className="font-bold text-emerald-400">Q: {item.q}</p>
                <p className="mt-1.5 leading-relaxed text-zinc-200">{item.a}</p>
              </div>
            ))}
          </div>
        )}

        {askError && (
          <p className="mt-3 text-xs font-medium text-red-400">{askError}</p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskQuestion();
          }}
          className="mt-4 flex gap-2"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a follow-up question about your report..."
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-500"
          />
          <Button
            type="submit"
            variant="accent"
            size="md"
            disabled={!question.trim() || asking}
          >
            {asking ? (
              <Sparkles className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Ask AI
          </Button>
        </form>
      </Card>

      <div className="print-avoid-break rounded-2xl border border-zinc-800/90 bg-zinc-900/90 p-4 text-xs leading-relaxed text-zinc-400 print:rounded-xl print:border-slate-300 print:bg-white print:p-3 print:text-[#64748B]">
        <strong className="text-white print:text-[#0F172A]">
          Medical Disclaimer:
        </strong>{' '}
        {analysis.disclaimer}
      </div>
    </div>
  );
}
