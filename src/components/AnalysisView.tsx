'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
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
  Search,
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

const ReportPdfDownload = dynamic(() => import('./ReportPdfDownload'), {
  ssr: false,
  loading: () => (
    <Button type="button" variant="primary" size="md" disabled>
      Preparing PDF...
    </Button>
  ),
});

interface AnalysisViewProps {
  fileName: string;
  analysis: ReportAnalysisResult;
  patientName?: string;
  doctorNotes?: string;
}

export function AnalysisView({
  fileName,
  analysis,
  patientName,
  doctorNotes,
}: AnalysisViewProps) {
  const [filter, setFilter] = useState<'all' | 'attention'>('all');
  const [labSearch, setLabSearch] = useState('');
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
  const unknownCount = analysis.findings.filter(
    (f) => f.status === 'unknown',
  ).length;
  const totalCount = analysis.findings.length || 1;
  const baseFindings =
    filter === 'attention' ? outsideFindings : analysis.findings;
  const visibleFindings = labSearch.trim()
    ? baseFindings.filter((f) =>
        f.parameter.toLowerCase().includes(labSearch.trim().toLowerCase()),
      )
    : baseFindings;

  const summaryParagraphs = analysis.reportSummary
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const hasAdditionalReportNotes =
    analysis.reportDetails.otherObservations.length > 0 ||
    analysis.reportDetails.reviewNotes.length > 0;

  return (
    <div className="analysis-report-content space-y-6 print:space-y-4">
      {/* Print-Only Clinical Letterhead */}
      <div className="report-print-letterhead hidden print:block">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-zinc-950">
              CareReport AI
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-500">
              Patient-friendly report summary
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-extrabold text-zinc-950">
            {analysis.reportType}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">
            Generated {new Date().toLocaleDateString()} ·{' '}
            {analysis.language.toUpperCase()}
          </p>
        </div>
        <dl className="report-print-metadata">
          {patientName && (
            <div>
              <dt>Patient</dt>
              <dd>{patientName}</dd>
            </div>
          )}
          <div>
            <dt>Report date</dt>
            <dd>{analysis.reportDetails.reportDate || 'Not stated'}</dd>
          </div>
          <div>
            <dt>Laboratory</dt>
            <dd>{analysis.reportDetails.laboratoryName || 'Not stated'}</dd>
          </div>
          <div>
            <dt>Specimen</dt>
            <dd>{analysis.reportDetails.specimenType || 'Not stated'}</dd>
          </div>
          <div>
            <dt>Source file</dt>
            <dd>{fileName}</dd>
          </div>
          <div>
            <dt>Findings extracted</dt>
            <dd>{analysis.findings.length}</dd>
          </div>
        </dl>
        {analysis.findings.length > 0 && (
          <div className="report-print-counts">
            <span>
              <strong>{withinCount}</strong> Within range
            </span>
            <span>
              <strong>{borderlineCount}</strong> Borderline
            </span>
            <span>
              <strong>{outsideCount}</strong> Outside range
            </span>
            <span>
              <strong>{unknownCount}</strong> Needs review
            </span>
          </div>
        )}
        {analysis.requiresManualReview && (
          <p className="report-print-review">
            Manual review recommended: compare extracted results with the
            original laboratory report.
          </p>
        )}
        </div>

      {/* Web Report Header & Quick Actions */}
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
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl">
              Report Summary &amp; Care Plan
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              File: <span className="font-medium text-zinc-800">{fileName}</span>{' '}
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
                  <Square className="h-3.5 w-3.5 text-red-600" />
                  Stop Audio
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-emerald-600" />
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
                  <Check className="h-4 w-4 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-emerald-600" />
                  Copy WhatsApp
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <ReportPdfDownload
              fileName={fileName}
              analysis={analysis}
              patientName={patientName}
              doctorNotes={doctorNotes}
            />
          </div>
        </div>

        {/* At-a-Glance Findings Breakdown */}
        {analysis.findings.length > 0 && (
          <div className="mt-4 space-y-2.5 border-t border-zinc-200 pt-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5">
                <p className="text-[11px] font-semibold text-emerald-700">
                  Within Range
                </p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-zinc-950">
                  {withinCount}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2.5">
                <p className="text-[11px] font-semibold text-amber-800">
                  Borderline
                </p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-zinc-950">
                  {borderlineCount}
                </p>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50/60 px-3 py-2.5">
                <p className="text-[11px] font-semibold text-red-700">
                  Needs Attention
                </p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-zinc-950">
                  {outsideCount}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5">
                <p className="text-[11px] font-semibold text-zinc-600">
                  Needs Review
                </p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-zinc-950">
                  {unknownCount}
                </p>
              </div>
            </div>
            {/* Proportional Health Bar */}
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100">
              {withinCount > 0 && (
                <div
                  className="bg-emerald-500"
                  style={{ width: `${(withinCount / totalCount) * 100}%` }}
                />
              )}
              {borderlineCount > 0 && (
                <div
                  className="bg-amber-500"
                  style={{ width: `${(borderlineCount / totalCount) * 100}%` }}
                />
              )}
              {outsideCount > 0 && (
                <div
                  className="bg-red-500"
                  style={{ width: `${(outsideCount / totalCount) * 100}%` }}
                />
              )}
              {unknownCount > 0 && (
                <div
                  className="bg-zinc-400"
                  style={{ width: `${(unknownCount / totalCount) * 100}%` }}
                />
              )}
            </div>
          </div>
        )}

        {/* Quick Jump Pills */}
        <nav
          aria-label="Report sections"
          className="mt-4 flex flex-wrap gap-2 border-t border-zinc-200 pt-4"
        >
          <a
            href="#summary"
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            Summary
          </a>
          {analysis.mainHighlights.length > 0 && (
            <a
              href="#highlights"
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
            >
              Highlights ({analysis.mainHighlights.length})
            </a>
          )}
          <a
            href="#diet"
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            Diet Chart
          </a>
          <a
            href="#followup"
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            Follow-Up Plan
          </a>
          {analysis.findings.length > 0 && (
            <a
              href="#findings"
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
            >
              Lab Values ({analysis.findings.length})
            </a>
          )}
          <a
            href="#report-details"
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            Report Details
          </a>
        </nav>
      </Card>

      {analysis.requiresManualReview && (
        <div className="report-manual-review print-avoid-break flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 print:rounded-xl print:p-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">
              Please Verify Values Against Original Report
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              Some numbers or text in the uploaded document were harder to read
              automatically.
            </p>
          </div>
        </div>
      )}

      <section
        id="report-details"
        className={`report-section report-details-section scroll-mt-20 p-6 print:p-4 ${
          hasAdditionalReportNotes ? '' : 'print:hidden'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-zinc-950">
              Report Details &amp; Extraction Notes
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              {analysis.findings.length} individual result
              {analysis.findings.length === 1 ? '' : 's'} extracted. Check each
              value against the original report.
            </p>
          </div>
          <Badge tone={analysis.requiresManualReview ? 'amber' : 'emerald'}>
            {analysis.requiresManualReview
              ? 'Manual verification recommended'
              : 'AI flagged no extraction issue'}
          </Badge>
        </div>

        <dl className="mt-4 grid gap-3 sm:grid-cols-3 print:hidden">
          {[
            ['Report date', analysis.reportDetails.reportDate],
            ['Laboratory', analysis.reportDetails.laboratoryName],
            ['Specimen', analysis.reportDetails.specimenType],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-3"
            >
              <dt className="text-[11px] font-semibold text-zinc-500">
                {label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900">
                {value || 'Not clearly stated in the report'}
              </dd>
            </div>
          ))}
        </dl>

        {analysis.reportDetails.otherObservations.length > 0 && (
          <div className="mt-4">
            <h4 className="text-xs font-bold text-zinc-800">
              Other report observations
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700">
              {analysis.reportDetails.otherObservations.map((observation, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" />
                  <span>{observation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.reportDetails.reviewNotes.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
            <h4 className="text-xs font-bold text-amber-900">
              Items needing a closer look
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-900">
              {analysis.reportDetails.reviewNotes.map((note, i) => (
                <li key={i}>• {note}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Plain-Language Summary */}
      <section
        id="summary"
        className="report-section report-summary-section print-avoid-break scroll-mt-20 p-6 print:p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <FileText className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-zinc-950">
            Plain-Language Report Summary
          </h3>
        </div>
        <div className="mt-4 max-w-[70ch] space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5 print:mt-3 print:max-w-none print:p-3.5">
          {summaryParagraphs.map((para, i) => (
            <p
              key={i}
              className="text-sm leading-7 text-zinc-800 sm:text-[15px] print:text-[10pt] print:leading-relaxed"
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
          className="report-section report-highlights-section scroll-mt-20 p-6 print:p-4"
        >
          <h3 className="text-base font-extrabold text-zinc-950">
            Main Highlights (High / Low / Key Values)
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-2.5">
            {analysis.mainHighlights.map((h, idx) => {
              const boxClass =
                h.tag === 'HIGH'
                  ? 'border-red-200 bg-red-50/50'
                  : h.tag === 'LOW'
                    ? 'border-amber-200 bg-amber-50/50'
                    : h.tag === 'BORDERLINE'
                      ? 'border-amber-200 bg-amber-50/35'
                      : 'border-emerald-200 bg-emerald-50/40';
              const tagClass =
                h.tag === 'HIGH'
                  ? 'bg-red-600 text-white'
                  : h.tag === 'LOW'
                    ? 'bg-amber-600 text-white'
                    : h.tag === 'BORDERLINE'
                      ? 'bg-amber-600 text-white'
                      : 'bg-emerald-600 text-white';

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
                      <span className="text-sm font-bold text-zinc-950 print:text-xs">
                        {h.parameter}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-xs font-bold text-zinc-950">
                      {h.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-zinc-500">
                    Normal Range: {h.normalRange || 'See lab sheet'}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-700">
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
        className="report-section report-diet-section scroll-mt-20 p-6 print:p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Utensils className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-zinc-950">
            General Daily Diet Ideas
          </h3>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-zinc-600">
          These are general food ideas, not a medical diet prescription. Check
          allergies, existing conditions, pregnancy, and clinician-advised
          dietary restrictions before following them.
        </p>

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
              className="print-avoid-break rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 print:border-zinc-300 print:p-3"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                {meal.label}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                {meal.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="print-avoid-break rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Foods to Eat More
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-800">
              {analysis.dietChart.foodsToEat.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="print-avoid-break rounded-xl border border-red-200 bg-red-50/45 p-4 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-red-700">
              <MinusCircle className="h-4 w-4" />
              Foods to Limit / Avoid
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-zinc-800">
              {analysis.dietChart.foodsToAvoid.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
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
        className="report-section report-followup-section scroll-mt-20 p-6 print:p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-zinc-950">
            Detailed Follow-Up &amp; Daily Action Plan
          </h3>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="print-avoid-break rounded-xl border border-zinc-200 bg-zinc-50 p-4 print:border-zinc-300 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              What to Follow Daily
            </p>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-800">
              {analysis.followUpPlan.dailyRoutine.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-mono text-[10px] font-bold text-emerald-700">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 print:space-y-3">
            <div className="print-avoid-break rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 print:p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CalendarClock className="h-4 w-4" />
                Next Follow-Up &amp; Re-Test Timing
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-800">
                {analysis.followUpPlan.nextCheckup}
              </p>
            </div>

            <div className="print-avoid-break rounded-xl border border-amber-200 bg-amber-50/45 p-4 print:p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <Stethoscope className="h-4 w-4" />
                Questions to Ask Your Doctor
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-800">
                {analysis.followUpPlan.doctorQuestions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {analysis.followUpPlan.warningSigns.length > 0 && (
          <div className="print-avoid-break mt-4 rounded-xl border border-red-200 bg-red-50/55 p-4 print:mt-3 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-red-700">
              <ShieldAlert className="h-4 w-4" />
              When to Contact a Doctor Promptly
            </p>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-red-900">
              {analysis.followUpPlan.warningSigns.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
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
          className="report-section report-findings-section scroll-mt-20 print:shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-5 print:px-4 print:py-3">
            <h3 className="text-base font-extrabold text-zinc-950">
              Complete Lab Values ({analysis.findings.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {analysis.findings.length > 4 && (
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    value={labSearch}
                    onChange={(e) => setLabSearch(e.target.value)}
                    placeholder="Filter parameter..."
                    className="rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pr-3 pl-8 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
              )}
              <div className="flex gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === 'all'
                    ? 'bg-white text-zinc-950 shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                All ({analysis.findings.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('attention')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === 'attention'
                    ? 'bg-red-600 text-white shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Needs Attention ({outsideFindings.length})
              </button>
              </div>
            </div>
          </div>

          <div className="divide-y divide-zinc-200 print:hidden">
            {visibleFindings.length === 0 ? (
              <p className="p-6 text-center text-xs text-zinc-500">
                No results match this filter. Check the full list and compare
                every extracted value with the original report.
              </p>
            ) : (
              visibleFindings.map((f, idx) => {
                const statusBadge =
                  f.status === 'outside_range'
                    ? {
                        label: 'Outside Range',
                        cls: 'bg-red-50 text-red-700 border-red-200',
                      }
                    : f.status === 'borderline'
                      ? {
                          label: 'Borderline',
                          cls: 'bg-amber-50 text-amber-800 border-amber-200',
                        }
                      : f.status === 'within_range'
                        ? {
                            label: 'Within Range',
                            cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                          }
                        : {
                            label: 'Recorded',
                            cls: 'bg-zinc-100 text-zinc-700 border-zinc-200',
                          };

                return (
                  <div
                    key={idx}
                    className="print-avoid-break space-y-1.5 p-4 sm:px-6 print:px-4 print:py-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-zinc-950 print:text-xs">
                          {f.parameter}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-mono font-bold text-zinc-950">
                          {f.observedValue} {f.unit}
                        </span>
                        <span className="text-zinc-500">
                          Ref: {f.referenceRange || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-600">
                      {f.explanation}
                    </p>
                    {(f.testPurpose?.trim() || f.clinicianQuestion?.trim()) && (
                      <div className="grid gap-2 pt-1 sm:grid-cols-2">
                        {f.testPurpose?.trim() && (
                          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 px-3 py-2">
                            <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
                              What this test measures
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-zinc-700">
                              {f.testPurpose}
                            </p>
                          </div>
                        )}
                        {f.clinicianQuestion?.trim() && (
                          <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2">
                            <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                              Ask your clinician
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-zinc-700">
                              {f.clinicianQuestion}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <div className="hidden divide-y divide-zinc-200 print:block">
            {analysis.findings.map((finding, idx) => {
              const statusLabel =
                finding.status === 'outside_range'
                  ? 'Outside range'
                  : finding.status === 'borderline'
                    ? 'Borderline'
                    : finding.status === 'within_range'
                      ? 'Within range'
                      : 'Recorded; verify';

              return (
                <div
                  key={`${finding.parameter}-${idx}`}
                  className="lab-finding-row space-y-1.5 px-4 py-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-950">
                        {finding.parameter}
                      </p>
                      <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-zinc-500">
                        {statusLabel}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-[10px] font-bold text-zinc-950">
                        {finding.observedValue} {finding.unit}
                      </p>
                      <p className="mt-0.5 text-[9px] text-zinc-500">
                        Reference: {finding.referenceRange || 'Not stated'}
                      </p>
                    </div>
                  </div>
                  <p className="text-[10px] leading-relaxed text-zinc-700">
                    {finding.explanation}
                  </p>
                  {(finding.testPurpose || finding.clinicianQuestion) && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      {finding.testPurpose && (
                        <p className="text-[9px] leading-relaxed text-zinc-600">
                          <strong>Test purpose: </strong>
                          {finding.testPurpose}
                        </p>
                      )}
                      {finding.clinicianQuestion && (
                        <p className="text-[9px] leading-relaxed text-zinc-600">
                          <strong>Discuss with clinician: </strong>
                          {finding.clinicianQuestion}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Follow-Up Q&A */}
      <Card className="p-5 sm:p-6 print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-zinc-950">
              Ask AI About This Report
            </h3>
            <p className="text-[11px] text-zinc-500">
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
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-50"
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
                className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs"
              >
                <p className="font-bold text-emerald-700">Q: {item.q}</p>
                <p className="mt-1.5 leading-relaxed text-zinc-800">{item.a}</p>
              </div>
            ))}
          </div>
        )}

        {askError && (
          <p className="mt-3 text-xs font-medium text-red-600">{askError}</p>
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
            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600 focus:bg-white"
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

      {doctorNotes?.trim() && (
        <section className="report-section report-clinician-notes-section hidden p-5 print:block">
          <h3 className="text-sm font-bold text-zinc-950">
            Clinician Notes
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-zinc-700">
            {doctorNotes}
          </p>
        </section>
      )}

      <div className="report-disclaimer print-avoid-break rounded-2xl border border-zinc-200 bg-white p-4 text-xs leading-relaxed text-zinc-500 print:rounded-xl print:border-zinc-300 print:p-3">
        <strong className="text-zinc-950">Medical Disclaimer:</strong>{' '}
        {analysis.disclaimer}
      </div>
    </div>
  );
}
