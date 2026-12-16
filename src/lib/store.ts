import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { PatientRecord, StaffAccount, StoredReport } from './types';

interface DatabaseSchema {
  staff: StaffAccount[];
  patients: PatientRecord[];
  reports: StoredReport[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'store.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function ensureStore(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      staff: [
        {
          id: 'staff-demo-1',
          organizationName: 'CareReport City Clinic',
          doctorName: 'Dr. Aarav Mehta',
          email: 'clinic@carereport.ai',
          passwordHash: hashPassword('Clinic@12345'),
          role: 'DOCTOR_HOSPITAL',
          createdAt: new Date().toISOString(),
        },
      ],
      patients: [],
      reports: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw) as DatabaseSchema;
}

function saveStore(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export const db = {
  findStaffByEmail(email: string): StaffAccount | undefined {
    const store = ensureStore();
    return store.staff.find(
      (s) => s.email.toLowerCase() === email.trim().toLowerCase(),
    );
  },

  findStaffById(id: string): StaffAccount | undefined {
    const store = ensureStore();
    return store.staff.find((s) => s.id === id);
  },

  createStaff(input: {
    organizationName: string;
    doctorName: string;
    email: string;
    password: string;
  }): StaffAccount {
    const store = ensureStore();
    const record: StaffAccount = {
      id: `staff-${crypto.randomUUID()}`,
      organizationName: input.organizationName.trim(),
      doctorName: input.doctorName.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: hashPassword(input.password),
      role: 'DOCTOR_HOSPITAL',
      createdAt: new Date().toISOString(),
    };
    store.staff.push(record);
    saveStore(store);
    return record;
  },

  listPatients(staffId: string, search?: string): PatientRecord[] {
    const store = ensureStore();
    const q = (search || '').trim().toLowerCase();
    return store.patients
      .filter((p) => p.staffId === staffId)
      .filter((p) => {
        if (!q) return true;
        return (
          p.fullName.toLowerCase().includes(q) ||
          (p.phone || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  findPatient(staffId: string, patientId: string): PatientRecord | undefined {
    const store = ensureStore();
    return store.patients.find(
      (p) => p.id === patientId && p.staffId === staffId,
    );
  },

  createPatient(
    staffId: string,
    input: {
      fullName: string;
      age?: number;
      gender?: string;
      phone?: string;
      notes?: string;
    },
  ): PatientRecord {
    const store = ensureStore();
    const patient: PatientRecord = {
      id: `pat-${crypto.randomUUID()}`,
      staffId,
      fullName: input.fullName.trim(),
      age: input.age,
      gender: input.gender?.trim(),
      phone: input.phone?.trim(),
      notes: input.notes?.trim(),
      createdAt: new Date().toISOString(),
    };
    store.patients.push(patient);
    saveStore(store);
    return patient;
  },

  listReports(staffId: string, patientId?: string): StoredReport[] {
    const store = ensureStore();
    return store.reports
      .filter((r) => r.staffId === staffId)
      .filter((r) => (patientId ? r.patientId === patientId : true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  createReport(input: Omit<StoredReport, 'id' | 'createdAt'>): StoredReport {
    const store = ensureStore();
    const report: StoredReport = {
      ...input,
      id: `rep-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    store.reports.push(report);
    saveStore(store);
    return report;
  },

  updateReportNotes(
    staffId: string,
    reportId: string,
    doctorNotes: string,
  ): StoredReport | undefined {
    const store = ensureStore();
    const found = store.reports.find(
      (r) => r.id === reportId && r.staffId === staffId,
    );
    if (!found) return undefined;
    found.doctorNotes = doctorNotes;
    saveStore(store);
    return found;
  },
};
