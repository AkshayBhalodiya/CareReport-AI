'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  HeartPulse,
  MinusCircle,
  Printer,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Utensils,
} from 'lucide-react';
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
      {/* Print-Only Clinical Letterhead */}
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
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-2.5 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3 w-3" />
                AI-Synthesized
              </span>
              <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-[#0F766E]">
                {analysis.reportType}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#475569]">
                {analysis.language.toUpperCase()}
              </span>
              {patientName && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#059669]">
                  Patient: {patientName}
                </span>
              )}
            </div>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
              Report Summary &amp; Care Plan
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              File:{' '}
              <span className="font-medium text-[#334155]">{fileName}</span> •
              Analyzed with {analysis.modelUsed}
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#0D5E57]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>

        {/* At-a-Glance Findings Breakdown */}
        {analysis.findings.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-slate-100 pt-4">
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-[#059669]">
                Within Range
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-[#0F172A]">
                {withinCount}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-[#B45309]">
                Borderline
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-[#0F172A]">
                {borderlineCount}
              </p>
            </div>
            <div className="rounded-xl border border-red-200/80 bg-red-50/50 px-3 py-2.5">
              <p className="text-[11px] font-semibold text-[#DC2626]">
                Needs Attention
              </p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-[#0F172A]">
                {outsideCount}
              </p>
            </div>
          </div>
        )}

        {/* Quick Jump Pills */}
        <nav
          aria-label="Report sections"
          className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4"
        >
          <a
            href="#summary"
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-teal-50 hover:text-[#0F766E]"
          >
            Summary
          </a>
          {analysis.mainHighlights.length > 0 && (
            <a
              href="#highlights"
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-teal-50 hover:text-[#0F766E]"
            >
              Highlights ({analysis.mainHighlights.length})
            </a>
          )}
          <a
            href="#diet"
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-teal-50 hover:text-[#0F766E]"
          >
            Diet Chart
          </a>
          <a
            href="#followup"
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-teal-50 hover:text-[#0F766E]"
          >
            Follow-Up Plan
          </a>
          {analysis.findings.length > 0 && (
            <a
              href="#findings"
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-teal-50 hover:text-[#0F766E]"
            >
              Lab Values ({analysis.findings.length})
            </a>
          )}
        </nav>
      </div>

      {analysis.requiresManualReview && (
        <div className="print-avoid-break flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-[#92400E] print:rounded-xl print:p-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
          <div>
            <p className="font-bold">
              Please Verify Values Against Original Report
            </p>
            <p className="mt-0.5 text-xs text-amber-900/80">
              Some numbers or text in the uploaded document were harder to read
              automatically.
            </p>
          </div>
        </div>
      )}

      {/* Plain-Language Summary */}
      <section
        id="summary"
        className="print-avoid-break scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs print:rounded-xl print:border-slate-300 print:p-4 print:shadow-none"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#0F766E]">
            <FileText className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-[#0F172A]">
            Plain-Language Report Summary
          </h3>
        </div>
        <div className="mt-4 max-w-[70ch] space-y-3 rounded-xl bg-[#F8FAFC] p-4 sm:p-5 print:mt-3 print:max-w-none print:p-3.5">
          {summaryParagraphs.map((para, i) => (
            <p
              key={i}
              className="text-sm leading-7 text-[#1E293B] sm:text-[15px] print:text-[10pt] print:leading-relaxed"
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
          className="scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs print:rounded-xl print:border-slate-300 print:p-4 print:shadow-none"
        >
          <h3 className="text-base font-extrabold text-[#0F172A]">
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
                  ? 'bg-[#DC2626] text-white'
                  : h.tag === 'LOW'
                    ? 'bg-[#D97706] text-white'
                    : h.tag === 'BORDERLINE'
                      ? 'bg-amber-600 text-white'
                      : 'bg-[#059669] text-white';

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
                      <span className="text-sm font-bold text-[#0F172A] print:text-xs">
                        {h.parameter}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/90 px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A] print:border print:border-slate-200">
                      {h.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-[#64748B]">
                    Normal Range: {h.normalRange || 'See lab sheet'}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#334155]">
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
        className="scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs print:rounded-xl print:border-slate-300 print:p-4 print:shadow-none"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#059669]">
            <Utensils className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-[#0F172A]">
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
              className="print-avoid-break rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 print:border-slate-300 print:p-3"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                {meal.label}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                {meal.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="print-avoid-break rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#059669]">
              <CheckCircle2 className="h-4 w-4" />
              Foods to Eat More
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#1E293B]">
              {analysis.dietChart.foodsToEat.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="print-avoid-break rounded-xl border border-red-200 bg-red-50/45 p-4 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#DC2626]">
              <MinusCircle className="h-4 w-4" />
              Foods to Limit / Avoid
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#1E293B]">
              {analysis.dietChart.foodsToAvoid.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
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
        className="scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs print:rounded-xl print:border-slate-300 print:p-4 print:shadow-none"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#0F766E]">
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <h3 className="text-base font-extrabold text-[#0F172A]">
            Detailed Follow-Up &amp; Daily Action Plan
          </h3>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="print-avoid-break rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 print:border-slate-300 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
              <CheckCircle2 className="h-4 w-4" />
              What to Follow Daily
            </p>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#1E293B]">
              {analysis.followUpPlan.dailyRoutine.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-100 font-mono text-[10px] font-bold text-[#0F766E]">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 print:space-y-3">
            <div className="print-avoid-break rounded-xl border border-teal-200 bg-teal-50/45 p-4 print:p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
                <CalendarClock className="h-4 w-4" />
                Next Follow-Up &amp; Re-Test Timing
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B]">
                {analysis.followUpPlan.nextCheckup}
              </p>
            </div>

            <div className="print-avoid-break rounded-xl border border-amber-200 bg-amber-50/45 p-4 print:p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
                <Stethoscope className="h-4 w-4" />
                Questions to Ask Your Doctor
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#1E293B]">
                {analysis.followUpPlan.doctorQuestions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {analysis.followUpPlan.warningSigns.length > 0 && (
          <div className="print-avoid-break mt-4 rounded-xl border border-red-200 bg-red-50/55 p-4 print:mt-3 print:p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#DC2626]">
              <ShieldAlert className="h-4 w-4" />
              When to Contact a Doctor Promptly
            </p>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#7F1D1D]">
              {analysis.followUpPlan.warningSigns.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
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
          className="scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white shadow-xs print:rounded-xl print:border-slate-300 print:shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 print:border-slate-200 print:px-4 print:py-3">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              Complete Lab Values ({analysis.findings.length})
            </h3>
            <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1 print:hidden">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  filter === 'all'
                    ? 'bg-white text-[#0F172A] shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                All ({analysis.findings.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('attention')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  filter === 'attention'
                    ? 'bg-[#DC2626] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Needs Attention ({outsideFindings.length})
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 print:divide-slate-200">
            {visibleFindings.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#64748B]">
                All recorded values are within normal range.
              </p>
            ) : (
              visibleFindings.map((f, idx) => {
                const statusBadge =
                  f.status === 'outside_range'
                    ? {
                        label: 'Outside Range',
                        cls: 'bg-red-50 text-[#DC2626] border-red-200',
                      }
                    : f.status === 'borderline'
                      ? {
                          label: 'Borderline',
                          cls: 'bg-amber-50 text-[#B45309] border-amber-200',
                        }
                      : f.status === 'within_range'
                        ? {
                            label: 'Within Range',
                            cls: 'bg-emerald-50 text-[#059669] border-emerald-200',
                          }
                        : {
                            label: 'Recorded',
                            cls: 'bg-slate-100 text-[#475569] border-slate-200',
                          };

                return (
                  <div
                    key={idx}
                    className="print-avoid-break space-y-1.5 p-4 sm:px-6 print:px-4 print:py-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A] print:text-xs">
                          {f.parameter}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-mono font-bold text-[#0F172A]">
                          {f.observedValue} {f.unit}
                        </span>
                        <span className="text-[#64748B]">
                          Ref: {f.referenceRange || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[#475569]">
                      {f.explanation}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      <div className="print-avoid-break rounded-2xl border border-slate-200/90 bg-white p-4 text-xs leading-relaxed text-[#64748B] print:rounded-xl print:border-slate-300 print:p-3">
        <strong className="text-[#0F172A]">Medical Disclaimer:</strong>{' '}
        {analysis.disclaimer}
      </div>
    </div>
  );
}
