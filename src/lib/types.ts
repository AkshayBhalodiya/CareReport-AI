export type SupportedLanguage = 'en' | 'hi' | 'gu';

export interface StaffAccount {
  id: string;
  organizationName: string;
  doctorName: string;
  email: string;
  passwordHash: string;
  role: 'DOCTOR_HOSPITAL';
  createdAt: string;
}

export interface PatientRecord {
  id: string;
  staffId: string;
  fullName: string;
  age?: number;
  gender?: string;
  phone?: string;
  notes?: string;
  createdAt: string;
}

export interface LabFinding {
  parameter: string;
  observedValue: string;
  unit: string;
  referenceRange: string;
  status: 'within_range' | 'outside_range' | 'borderline' | 'unknown';
  explanation: string;
  testPurpose?: string;
  clinicianQuestion?: string;
}

export interface MainHighlight {
  tag: 'HIGH' | 'LOW' | 'BORDERLINE' | 'NORMAL';
  parameter: string;
  value: string;
  normalRange: string;
  meaning: string;
}

export interface DietChart {
  morning: string;
  breakfast: string;
  lunch: string;
  eveningSnack: string;
  dinner: string;
  foodsToEat: string[];
  foodsToAvoid: string[];
}

export interface FollowUpPlan {
  dailyRoutine: string[];
  nextCheckup: string;
  doctorQuestions: string[];
  warningSigns: string[];
}

export interface ReportDetails {
  reportDate: string;
  laboratoryName: string;
  specimenType: string;
  otherObservations: string[];
  reviewNotes: string[];
}

export interface ReportAnalysisResult {
  reportType: string;
  reportDetails: ReportDetails;
  language: SupportedLanguage;
  reportSummary: string;
  mainHighlights: MainHighlight[];
  findings: LabFinding[];
  dietChart: DietChart;
  followUpPlan: FollowUpPlan;
  disclaimer: string;
  requiresManualReview: boolean;
  modelUsed: string;
}

export interface StoredReport {
  id: string;
  staffId: string;
  patientId: string;
  fileName: string;
  mimeType: string;
  doctorNotes?: string;
  analysis: ReportAnalysisResult;
  createdAt: string;
}
