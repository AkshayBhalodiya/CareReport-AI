'use client';

import React, { useMemo } from 'react';
import {
  Document,
  Font,
  Page,
  PDFDownloadLink,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import { AlertTriangle, Download, LoaderCircle } from 'lucide-react';
import { ReportAnalysisResult } from '@/lib/types';

interface ReportPdfDownloadProps {
  fileName: string;
  analysis: ReportAnalysisResult;
  patientName?: string;
  doctorNotes?: string;
}

Font.register({
  family: 'NotoSansLatin',
  fonts: [
    { src: '/fonts/noto-sans-latin-400.woff', fontWeight: 400 },
    { src: '/fonts/noto-sans-latin-700.woff', fontWeight: 700 },
  ],
});
Font.register({
  family: 'NotoSansDevanagari',
  fonts: [
    { src: '/fonts/noto-sans-devanagari-400.woff', fontWeight: 400 },
    { src: '/fonts/noto-sans-devanagari-700.woff', fontWeight: 700 },
  ],
});
Font.register({
  family: 'NotoSansGujarati',
  fonts: [
    { src: '/fonts/noto-sans-gujarati-400.woff', fontWeight: 400 },
    { src: '/fonts/noto-sans-gujarati-700.woff', fontWeight: 700 },
  ],
});

const styles = StyleSheet.create({
  page: {
    paddingTop: 66,
    paddingBottom: 52,
    paddingHorizontal: 42,
    color: '#18181b',
    fontSize: 9,
    lineHeight: 1.45,
  },
  runningHeader: {
    position: 'absolute',
    top: 24,
    left: 42,
    right: 42,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dce4de',
  },
  brand: {
    color: '#17483b',
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: 0.6,
  },
  runningReportType: {
    color: '#64748b',
    fontSize: 8,
    maxWidth: 280,
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    left: 42,
    right: 42,
    bottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 7,
    color: '#64748b',
    fontSize: 7,
  },
  titleBlock: {
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#17483b',
  },
  eyebrow: {
    color: '#47755e',
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 4,
    color: '#18181b',
    fontSize: 19,
    fontWeight: 700,
    lineHeight: 1.2,
  },
  subtitle: {
    marginTop: 3,
    color: '#64748b',
    fontSize: 8,
  },
  metadataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    padding: 9,
    backgroundColor: '#f7faf7',
    borderWidth: 1,
    borderColor: '#dce4de',
    borderRadius: 4,
  },
  metadataItem: {
    width: '33.333%',
    paddingVertical: 4,
    paddingRight: 8,
  },
  metadataLabel: {
    color: '#64748b',
    fontSize: 6.5,
    fontWeight: 700,
    letterSpacing: 0.45,
    textTransform: 'uppercase',
  },
  metadataValue: {
    marginTop: 2,
    color: '#18181b',
    fontSize: 8,
  },
  countBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingVertical: 7,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: '#dce4de',
    borderRadius: 4,
  },
  countText: {
    color: '#475569',
    fontSize: 7,
  },
  countValue: {
    color: '#17483b',
    fontSize: 9,
    fontWeight: 700,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    marginBottom: 7,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#dce4de',
    color: '#17483b',
    fontSize: 11,
    fontWeight: 700,
  },
  paragraph: {
    marginBottom: 5,
    color: '#334155',
    fontSize: 8.5,
    lineHeight: 1.5,
  },
  highlightGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  highlightCard: {
    width: '49%',
    marginBottom: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: '#dce4de',
    borderRadius: 4,
  },
  highlightTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  highlightName: {
    flex: 1,
    color: '#18181b',
    fontSize: 8,
    fontWeight: 700,
  },
  highlightTag: {
    color: '#47755e',
    fontSize: 6.5,
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  highlightValue: {
    marginTop: 3,
    color: '#18181b',
    fontSize: 8,
    fontWeight: 700,
  },
  muted: {
    marginTop: 2,
    color: '#64748b',
    fontSize: 7,
  },
  finding: {
    marginBottom: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: '#dce4de',
    borderRadius: 4,
  },
  findingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  findingName: {
    flex: 1,
    color: '#18181b',
    fontSize: 8.5,
    fontWeight: 700,
  },
  findingValue: {
    color: '#18181b',
    fontSize: 8,
    fontWeight: 700,
    textAlign: 'right',
  },
  findingLabel: {
    color: '#64748b',
    fontSize: 6.5,
    textTransform: 'uppercase',
  },
  detailText: {
    marginTop: 3,
    color: '#475569',
    fontSize: 7.5,
  },
  splitRow: {
    flexDirection: 'row',
    gap: 8,
  },
  splitColumn: {
    flex: 1,
  },
  mealRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  mealCard: {
    width: '32%',
    marginBottom: 6,
    padding: 7,
    borderWidth: 1,
    borderColor: '#dce4de',
    borderRadius: 4,
  },
  mealName: {
    marginBottom: 3,
    color: '#47755e',
    fontSize: 7.5,
    fontWeight: 700,
  },
  bullet: {
    marginBottom: 3,
    color: '#334155',
    fontSize: 7.5,
  },
  noteBox: {
    marginTop: 5,
    padding: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#d97706',
    backgroundColor: '#fffbeb',
  },
  disclaimer: {
    marginTop: 4,
    padding: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    color: '#475569',
    fontSize: 7.5,
    lineHeight: 1.5,
  },
});

function getFontFamily(language: ReportAnalysisResult['language']) {
  if (language === 'hi') return 'NotoSansDevanagari';
  if (language === 'gu') return 'NotoSansGujarati';
  return 'NotoSansLatin';
}

function PDFSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((item, index) => (
        <Text key={`${index}-${item}`} style={styles.bullet}>
          {'•  '}
          {item}
        </Text>
      ))}
    </View>
  );
}

function ReportPdfDocument({
  fileName,
  analysis,
  patientName,
  doctorNotes,
}: ReportPdfDownloadProps) {
  const fontFamily = [getFontFamily(analysis.language), 'NotoSansLatin'];
  const summaryParagraphs = analysis.reportSummary
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const meals = [
    ['Early morning', analysis.dietChart.morning],
    ['Breakfast', analysis.dietChart.breakfast],
    ['Lunch', analysis.dietChart.lunch],
    ['Evening snack', analysis.dietChart.eveningSnack],
    ['Dinner', analysis.dietChart.dinner],
  ];
  const counts = {
    normal: analysis.findings.filter((finding) => finding.status === 'within_range').length,
    borderline: analysis.findings.filter((finding) => finding.status === 'borderline').length,
    attention: analysis.findings.filter((finding) => finding.status === 'outside_range').length,
    review: analysis.findings.filter((finding) => finding.status === 'unknown').length,
  };

  return (
    <Document
      title={`${analysis.reportType} — CareReport AI`}
      author="CareReport AI"
      subject="Patient-friendly educational report summary"
    >
      <Page size="A4" wrap style={[styles.page, { fontFamily }]}>
        <View fixed style={styles.runningHeader}>
          <Text style={styles.brand}>CAREREPORT AI</Text>
          <Text style={styles.runningReportType}>{analysis.reportType}</Text>
        </View>
        <Text
          fixed
          style={styles.footer}
          render={({ pageNumber, totalPages }) =>
            `Educational report · Page ${pageNumber} of ${totalPages}`
          }
        />

        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>Patient-friendly report summary</Text>
          <Text style={styles.title}>{analysis.reportType}</Text>
          <Text style={styles.subtitle}>
            Generated {new Date().toLocaleDateString('en-GB')} · Language:{' '}
            {analysis.language.toUpperCase()}
          </Text>
        </View>

        <View style={styles.metadataGrid}>
          {patientName && (
            <View style={styles.metadataItem}>
              <Text style={styles.metadataLabel}>Patient</Text>
              <Text style={styles.metadataValue}>{patientName}</Text>
            </View>
          )}
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Report date</Text>
            <Text style={styles.metadataValue}>
              {analysis.reportDetails.reportDate || 'Not stated'}
            </Text>
          </View>
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Laboratory</Text>
            <Text style={styles.metadataValue}>
              {analysis.reportDetails.laboratoryName || 'Not stated'}
            </Text>
          </View>
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Specimen</Text>
            <Text style={styles.metadataValue}>
              {analysis.reportDetails.specimenType || 'Not stated'}
            </Text>
          </View>
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Source file</Text>
            <Text style={styles.metadataValue}>{fileName}</Text>
          </View>
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Results extracted</Text>
            <Text style={styles.metadataValue}>
              {analysis.findings.length}
            </Text>
          </View>
        </View>

        {analysis.findings.length > 0 && (
          <View style={styles.countBar}>
            <Text style={styles.countText}>
              <Text style={styles.countValue}>{counts.normal}</Text> Within range
            </Text>
            <Text style={styles.countText}>
              <Text style={styles.countValue}>{counts.borderline}</Text> Borderline
            </Text>
            <Text style={styles.countText}>
              <Text style={styles.countValue}>{counts.attention}</Text> Outside range
            </Text>
            <Text style={styles.countText}>
              <Text style={styles.countValue}>{counts.review}</Text> Needs review
            </Text>
          </View>
        )}

        {analysis.requiresManualReview && (
          <View style={styles.noteBox}>
            <Text>
              Manual review recommended. Compare all extracted results with the
              original laboratory report.
            </Text>
          </View>
        )}

        <PDFSection title="Plain-language summary">
          {summaryParagraphs.map((paragraph, index) => (
            <Text key={`${index}-${paragraph}`} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </PDFSection>

        {(analysis.reportDetails.otherObservations.length > 0 ||
          analysis.reportDetails.reviewNotes.length > 0) && (
          <PDFSection title="Report observations and review notes">
            <BulletList items={analysis.reportDetails.otherObservations} />
            {analysis.reportDetails.reviewNotes.map((note, index) => (
              <View key={`review-${index}`} style={styles.noteBox}>
                <Text>{note}</Text>
              </View>
            ))}
          </PDFSection>
        )}

        {analysis.mainHighlights.length > 0 && (
          <PDFSection title="Key highlights">
            <View style={styles.highlightGrid}>
              {analysis.mainHighlights.map((highlight, index) => (
                <View
                  key={`${highlight.parameter}-${index}`}
                  wrap={false}
                  style={styles.highlightCard}
                >
                  <View style={styles.highlightTop}>
                    <Text style={styles.highlightName}>
                      {highlight.parameter}
                    </Text>
                    <Text style={styles.highlightTag}>{highlight.tag}</Text>
                  </View>
                  <Text style={styles.highlightValue}>{highlight.value}</Text>
                  <Text style={styles.muted}>
                    Reference: {highlight.normalRange || 'Not stated'}
                  </Text>
                  <Text style={styles.detailText}>{highlight.meaning}</Text>
                </View>
              ))}
            </View>
          </PDFSection>
        )}

        {analysis.findings.length > 0 && (
          <PDFSection title="Complete laboratory findings">
            {analysis.findings.map((finding, index) => (
              <View
                key={`${finding.parameter}-${index}`}
                wrap={false}
                style={styles.finding}
              >
                <View style={styles.findingHeader}>
                  <View style={styles.splitColumn}>
                    <Text style={styles.findingName}>{finding.parameter}</Text>
                    <Text style={styles.findingLabel}>
                      {finding.status.replace('_', ' ')}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.findingValue}>
                      {finding.observedValue} {finding.unit}
                    </Text>
                    <Text style={styles.muted}>
                      Reference: {finding.referenceRange || 'Not stated'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.detailText}>{finding.explanation}</Text>
                {finding.testPurpose && (
                  <Text style={styles.detailText}>
                    <Text style={{ fontWeight: 700 }}>Test purpose: </Text>
                    {finding.testPurpose}
                  </Text>
                )}
                {finding.clinicianQuestion && (
                  <Text style={styles.detailText}>
                    <Text style={{ fontWeight: 700 }}>Ask your clinician: </Text>
                    {finding.clinicianQuestion}
                  </Text>
                )}
              </View>
            ))}
          </PDFSection>
        )}

        <PDFSection title="General daily diet ideas">
          <Text style={styles.paragraph}>
            General food ideas only; check allergies, existing conditions,
            pregnancy, and clinician-advised dietary restrictions.
          </Text>
          <View style={styles.mealRow}>
            {meals.map(([meal, description]) => (
              <View key={meal} wrap={false} style={styles.mealCard}>
                <Text style={styles.mealName}>{meal}</Text>
                <Text style={styles.detailText}>{description}</Text>
              </View>
            ))}
          </View>
          <View style={styles.splitRow}>
            <View style={styles.splitColumn}>
              <Text style={styles.mealName}>Foods to eat more</Text>
              <BulletList items={analysis.dietChart.foodsToEat} />
            </View>
            <View style={styles.splitColumn}>
              <Text style={styles.mealName}>Foods to limit or avoid</Text>
              <BulletList items={analysis.dietChart.foodsToAvoid} />
            </View>
          </View>
        </PDFSection>

        <PDFSection title="Follow-up and daily action plan">
          <Text style={styles.mealName}>Daily routine</Text>
          <BulletList items={analysis.followUpPlan.dailyRoutine} />
          <View style={styles.noteBox}>
            <Text style={styles.mealName}>Suggested follow-up</Text>
            <Text>{analysis.followUpPlan.nextCheckup}</Text>
          </View>
          {analysis.followUpPlan.doctorQuestions.length > 0 && (
            <View style={{ marginTop: 7 }}>
              <Text style={styles.mealName}>Questions for your clinician</Text>
              <BulletList items={analysis.followUpPlan.doctorQuestions} />
            </View>
          )}
          {analysis.followUpPlan.warningSigns.length > 0 && (
            <View style={{ ...styles.noteBox, borderLeftColor: '#b91c1c' }}>
              <Text style={styles.mealName}>When to contact a doctor</Text>
              <BulletList items={analysis.followUpPlan.warningSigns} />
            </View>
          )}
        </PDFSection>

        {doctorNotes?.trim() && (
          <PDFSection title="Clinician notes">
            <Text style={styles.paragraph}>{doctorNotes}</Text>
          </PDFSection>
        )}

        <View wrap={false} style={styles.disclaimer}>
          <Text style={{ fontWeight: 700 }}>Medical disclaimer: </Text>
          <Text>{analysis.disclaimer}</Text>
          <Text style={{ marginTop: 4 }}>
            AI-generated educational information. It is not a diagnosis or
            prescription. Verify extracted values against the original report
            and discuss medical decisions with a qualified clinician.
          </Text>
        </View>
      </Page>
    </Document>
  );
}

export default function ReportPdfDownload(props: ReportPdfDownloadProps) {
  const { analysis, doctorNotes, fileName, patientName } = props;
  const document = useMemo(
    () => (
      <ReportPdfDocument
        analysis={analysis}
        doctorNotes={doctorNotes}
        fileName={fileName}
        patientName={patientName}
      />
    ),
    [analysis, doctorNotes, fileName, patientName],
  );
  const safeBaseName =
    fileName
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\.[^.]+$/, '')
      .trim() || 'CareReport';
  const outputName = `${safeBaseName}-report.pdf`;

  return (
    <PDFDownloadLink
      document={document}
      fileName={outputName}
      aria-label="Download report as PDF"
      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-xl bg-[#087A5B] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_18px_-10px_rgba(8,122,91,0.75)] transition-colors hover:bg-[#075E46]"
    >
      {({ loading, error }) => (
        <>
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : error ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {loading
            ? 'Preparing PDF...'
            : error
              ? 'PDF unavailable'
              : 'Download PDF'}
        </>
      )}
    </PDFDownloadLink>
  );
}
