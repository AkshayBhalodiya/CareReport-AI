import crypto from 'crypto';
import { Db, MongoClient } from 'mongodb';
import { PatientRecord, StaffAccount, StoredReport } from './types';

type StaffDocument = Omit<StaffAccount, 'id'> & { _id: string };
type PatientDocument = Omit<PatientRecord, 'id'> & { _id: string };
type ReportDocument = Omit<StoredReport, 'id'> & { _id: string };
type RateLimitDocument = { _id: string; count: number; expiresAt: Date };

const globalForMongo = globalThis as typeof globalThis & {
  careReportMongo?: {
    key: string;
    database: Promise<Db>;
  };
};

function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Add it to .env.local.');
  }

  const databaseName = process.env.MONGODB_DB || 'carereport';
  const key = `${uri}:${databaseName}`;
  if (globalForMongo.careReportMongo?.key === key) {
    return globalForMongo.careReportMongo.database;
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });
  const database = client.connect().then(async () => {
    const db = client.db(databaseName);
    await Promise.all([
      db.collection<StaffDocument>('staff').createIndex({ email: 1 }, { unique: true }),
      db.collection<PatientDocument>('patients').createIndex({
        staffId: 1,
        createdAt: -1,
      }),
      db.collection<ReportDocument>('reports').createIndex({
        staffId: 1,
        patientId: 1,
        createdAt: -1,
      }),
      db.collection<RateLimitDocument>('rateLimits').createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0 },
      ),
    ]);
    return db;
  });

  globalForMongo.careReportMongo = { key, database };
  void database.catch(() => {
    if (globalForMongo.careReportMongo?.database === database) {
      delete globalForMongo.careReportMongo;
    }
  });
  return database;
}

function toStaff(document: StaffDocument): StaffAccount {
  const { _id, ...staff } = document;
  return { ...staff, id: _id };
}

function toPatient(document: PatientDocument): PatientRecord {
  const { _id, ...patient } = document;
  return { ...patient, id: _id };
}

function toReport(document: ReportDocument): StoredReport {
  const { _id, ...report } = document;
  return {
    ...report,
    analysis: {
      ...report.analysis,
      reportDetails: report.analysis.reportDetails ?? {
        reportDate: '',
        laboratoryName: '',
        specimenType: '',
        otherObservations: [],
        reviewNotes: [],
      },
    },
    id: _id,
  };
}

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

export const db = {
  async findStaffByEmail(email: string): Promise<StaffAccount | undefined> {
    const database = await getDatabase();
    const staff = await database
      .collection<StaffDocument>('staff')
      .findOne({ email: email.trim().toLowerCase() });
    return staff ? toStaff(staff) : undefined;
  },

  async findStaffById(id: string): Promise<StaffAccount | undefined> {
    const database = await getDatabase();
    const staff = await database
      .collection<StaffDocument>('staff')
      .findOne({ _id: id });
    return staff ? toStaff(staff) : undefined;
  },

  async createStaff(input: {
    organizationName: string;
    doctorName: string;
    email: string;
    password: string;
  }): Promise<StaffAccount> {
    const database = await getDatabase();
    const record: StaffDocument = {
      _id: `staff-${crypto.randomUUID()}`,
      organizationName: input.organizationName.trim(),
      doctorName: input.doctorName.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: hashPassword(input.password),
      role: 'DOCTOR_HOSPITAL',
      createdAt: new Date().toISOString(),
    };
    await database.collection<StaffDocument>('staff').insertOne(record);
    return toStaff(record);
  },

  async listPatients(
    staffId: string,
    search?: string,
  ): Promise<PatientRecord[]> {
    const database = await getDatabase();
    const query: Record<string, unknown> = { staffId };
    const q = search?.trim();
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ fullName: regex }, { phone: regex }];
    }

    const patients = await database
      .collection<PatientDocument>('patients')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    return patients.map(toPatient);
  },

  async findPatient(
    staffId: string,
    patientId: string,
  ): Promise<PatientRecord | undefined> {
    const database = await getDatabase();
    const patient = await database
      .collection<PatientDocument>('patients')
      .findOne({ _id: patientId, staffId });
    return patient ? toPatient(patient) : undefined;
  },

  async createPatient(
    staffId: string,
    input: {
      fullName: string;
      age?: number;
      gender?: string;
      phone?: string;
      notes?: string;
    },
  ): Promise<PatientRecord> {
    const database = await getDatabase();
    const patient: PatientDocument = {
      _id: `pat-${crypto.randomUUID()}`,
      staffId,
      fullName: input.fullName.trim(),
      age: input.age,
      gender: input.gender?.trim(),
      phone: input.phone?.trim(),
      notes: input.notes?.trim(),
      createdAt: new Date().toISOString(),
    };
    await database.collection<PatientDocument>('patients').insertOne(patient);
    return toPatient(patient);
  },

  async updatePatient(
    staffId: string,
    patientId: string,
    input: {
      fullName: string;
      age?: number;
      gender?: string;
      phone?: string;
      notes?: string;
    },
  ): Promise<PatientRecord | undefined> {
    const database = await getDatabase();
    const patients = database.collection<PatientDocument>('patients');
    const result = await patients.updateOne(
      { _id: patientId, staffId },
      {
        $set: {
          fullName: input.fullName.trim(),
          age: input.age,
          gender: input.gender?.trim(),
          phone: input.phone?.trim(),
          notes: input.notes?.trim(),
        },
      },
    );
    if (!result.matchedCount) return undefined;
    const patient = await patients.findOne({ _id: patientId, staffId });
    return patient ? toPatient(patient) : undefined;
  },

  async deletePatient(
    staffId: string,
    patientId: string,
  ): Promise<boolean> {
    const database = await getDatabase();
    const patients = database.collection<PatientDocument>('patients');
    const result = await patients.deleteOne({ _id: patientId, staffId });
    if (!result.deletedCount) return false;
    await database
      .collection<ReportDocument>('reports')
      .deleteMany({ staffId, patientId });
    return true;
  },

  async listReports(
    staffId: string,
    patientId?: string,
  ): Promise<StoredReport[]> {
    const database = await getDatabase();
    const query: Record<string, string> = { staffId };
    if (patientId) query.patientId = patientId;
    const reports = await database
      .collection<ReportDocument>('reports')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    return reports.map(toReport);
  },

  async createReport(
    input: Omit<StoredReport, 'id' | 'createdAt'>,
  ): Promise<StoredReport> {
    const database = await getDatabase();
    const report: ReportDocument = {
      ...input,
      _id: `rep-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    await database.collection<ReportDocument>('reports').insertOne(report);
    return toReport(report);
  },

  async updateReportNotes(
    staffId: string,
    reportId: string,
    doctorNotes: string,
  ): Promise<StoredReport | undefined> {
    const database = await getDatabase();
    const reports = database.collection<ReportDocument>('reports');
    const result = await reports.updateOne(
      { _id: reportId, staffId },
      { $set: { doctorNotes } },
    );
    if (!result.matchedCount) return undefined;
    const report = await reports.findOne({ _id: reportId, staffId });
    return report ? toReport(report) : undefined;
  },

  async deleteReport(
    staffId: string,
    reportId: string,
  ): Promise<boolean> {
    const database = await getDatabase();
    const result = await database
      .collection<ReportDocument>('reports')
      .deleteOne({ _id: reportId, staffId });
    return Boolean(result.deletedCount);
  },

  async consumeRateLimit(
    key: string,
    expiresAt: Date,
  ): Promise<number> {
    const database = await getDatabase();
    const limits = database.collection<RateLimitDocument>('rateLimits');
    const record = await limits.findOneAndUpdate(
      { _id: key },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      {
        upsert: true,
        returnDocument: 'after',
        includeResultMetadata: false,
      },
    );
    return record?.count ?? 1;
  },
};
