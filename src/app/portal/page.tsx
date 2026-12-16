'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronRight,
  ClipboardEdit,
  FileText,
  FileUp,
  HeartPulse,
  LogOut,
  Plus,
  Search,
  Sparkles,
  UploadCloud,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnalysisView } from '@/components/AnalysisView';
import {
  PatientRecord,
  StaffAccount,
  StoredReport,
  SupportedLanguage,
} from '@/lib/types';

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');
}

export default function DoctorHospitalPortalPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [staff, setStaff] = useState<Omit<
    StaffAccount,
    'passwordHash'
  > | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(
    null,
  );

  const [showAddPatient, setShowAddPatient] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newGender, setNewGender] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const [reports, setReports] = useState<StoredReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<StoredReport | null>(
    null,
  );
  const [doctorNotes, setDoctorNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPatients = async (q?: string) => {
    const res = await fetch(
      `/api/patients${q ? `?search=${encodeURIComponent(q)}` : ''}`,
    );
    if (res.ok) {
      const data = await res.json();
      setPatients(data.patients || []);
    }
  };

  const loadReports = async (patientId: string) => {
    const res = await fetch(
      `/api/reports?patientId=${encodeURIComponent(patientId)}`,
    );
    if (res.ok) {
      const data = await res.json();
      const list: StoredReport[] = data.reports || [];
      setReports(list);
      setSelectedReport(list[0] || null);
      setDoctorNotes(list[0]?.doctorNotes || '');
      setNotesSaved(false);
    }
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then(async (res) => {
        if (!res.ok) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setStaff(data.staff);
        await loadPatients();
      })
      .finally(() => setAuthChecking(false));
  }, [router]);

  const handleSelectPatient = async (p: PatientRecord) => {
    setSelectedPatient(p);
    setError(null);
    setFile(null);
    await loadReports(p.id);
  };

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: newName,
        age: newAge ? Number(newAge) : undefined,
        gender: newGender || undefined,
        phone: newPhone || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not add patient.');
      return;
    }
    setNewName('');
    setNewAge('');
    setNewGender('');
    setNewPhone('');
    setShowAddPatient(false);
    await loadPatients(search);
    await handleSelectPatient(data.patient);
  };

  const handleUploadForPatient = async () => {
    if (!selectedPatient || !file) return;
    setAnalyzing(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('language', language);
      fd.append('patientId', selectedPatient.id);

      const res = await fetch('/api/analyze', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await loadReports(selectedPatient.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedReport) return;
    setSavingNotes(true);
    setNotesSaved(false);
    try {
      const res = await fetch('/api/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: selectedReport.id,
          doctorNotes,
        }),
      });
      if (res.ok && selectedPatient) {
        await loadReports(selectedPatient.id);
        setNotesSaved(true);
        setTimeout(() => setNotesSaved(false), 3000);
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F6F8FA] text-sm font-medium text-[#64748B]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F766E] text-white">
          <HeartPulse className="h-5 w-5 animate-pulse" />
        </div>
        <span>Loading Doctor &amp; Hospital Portal...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-xs">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-[#0F172A]">
                {staff?.organizationName || 'CareReport AI'}
              </p>
              <p className="text-[11px] font-medium text-[#64748B]">
                {staff?.doctorName} • Patient Report Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50"
            >
              Walk-in Analyzer
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar: Patient Directory */}
        <aside className="space-y-4 lg:col-span-4 print:hidden">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Users className="h-4 w-4 text-[#0F766E]" />
                Patients
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                  {patients.length}
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setShowAddPatient((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#0F766E] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0D5E57]"
              >
                {showAddPatient ? (
                  <>
                    <X className="h-3.5 w-3.5" />
                    Close
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    Add Patient
                  </>
                )}
              </button>
            </div>

            {showAddPatient && (
              <form
                onSubmit={handleCreatePatient}
                className="mt-3.5 space-y-2.5 rounded-xl border border-teal-200 bg-teal-50/50 p-3.5"
              >
                <p className="text-xs font-bold text-[#0F766E]">
                  New Patient Record
                </p>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Patient Full Name *"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#0F766E]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    max="130"
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    placeholder="Age"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#0F766E]"
                  />
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0F766E]"
                  >
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#0F766E]"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#0F766E] py-2 text-xs font-bold text-white transition-colors hover:bg-[#0D5E57]"
                >
                  Save Patient
                </button>
              </form>
            )}

            <div className="relative mt-3.5">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadPatients(e.target.value);
                }}
                placeholder="Search by name or phone..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pr-8 pl-8 text-xs outline-none transition-colors focus:border-[#0F766E] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    loadPatients('');
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-3 max-h-[500px] space-y-1.5 overflow-y-auto pr-0.5">
              {patients.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-xs font-medium text-[#64748B]">
                    {search
                      ? 'No matching patients found.'
                      : 'No patients yet. Add your first patient to begin.'}
                  </p>
                </div>
              ) : (
                patients.map((p) => {
                  const active = selectedPatient?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPatient(p)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[#0F766E] bg-teal-50/70 ring-1 ring-[#0F766E]'
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            active
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-slate-100 text-[#475569]'
                          }`}
                        >
                          {getInitials(p.fullName)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#0F172A]">
                            {p.fullName}
                          </p>
                          <p className="truncate text-[11px] text-[#64748B]">
                            {[p.age ? `${p.age} yrs` : null, p.gender, p.phone]
                              .filter(Boolean)
                              .join(' • ') || 'Patient Record'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#0F766E]' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* Right Workspace */}
        <section className="space-y-6 lg:col-span-8">
          {!selectedPatient ? (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-12 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-[#0F766E]">
                <Users className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-[#0F172A]">
                Select or Add a Patient
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">
                Choose a patient from the directory on the left to upload lab
                reports, generate multi-language AI summaries, diet charts, and
                save clinical notes.
              </p>
              <button
                type="button"
                onClick={() => setShowAddPatient(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0D5E57]"
              >
                <UserPlus className="h-4 w-4" />
                Add New Patient
              </button>
            </div>
          ) : (
            <>
              {/* Selected Patient Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs print:hidden">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E] text-sm font-extrabold text-white">
                    {getInitials(selectedPatient.fullName)}
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0F172A]">
                      {selectedPatient.fullName}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {[
                        selectedPatient.age
                          ? `${selectedPatient.age} yrs`
                          : null,
                        selectedPatient.gender,
                        selectedPatient.phone,
                      ]
                        .filter(Boolean)
                        .join(' • ') || 'Active Patient Record'}
                    </p>
                  </div>
                </div>
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold text-[#475569]">
                  {reports.length}{' '}
                  {reports.length === 1 ? 'Report' : 'Reports'}
                </span>
              </div>

              {/* Upload Report for Selected Patient */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs print:hidden">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      Upload &amp; Analyze New Report
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Generates summary, highlights, diet chart, and follow-up
                      plan in the patient&apos;s preferred language.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                    {(
                      [
                        { code: 'en', label: 'EN' },
                        { code: 'hi', label: 'HI' },
                        { code: 'gu', label: 'GU' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLanguage(item.code)}
                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                          language === item.code
                            ? 'bg-white text-[#0F766E] shadow-2xs'
                            : 'text-[#64748B] hover:text-[#0F172A]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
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
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) {
                      setFile(dropped);
                      setError(null);
                    }
                  }}
                  className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed p-4 transition-all ${
                    dragging
                      ? 'border-[#0F766E] bg-teal-50/70'
                      : file
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-slate-200 bg-[#F8FAFC] hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100/80 text-[#0F766E]">
                      {file ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <UploadCloud className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#0F172A]">
                        {file
                          ? file.name
                          : 'Drag & drop PDF/JPG/PNG or click to browse'}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {file
                          ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
                          : 'Max 15 MB'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {file && !analyzing && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!file || analyzing}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUploadForPatient();
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {analyzing ? (
                        <>
                          <Sparkles className="h-3.5 w-3.5 animate-spin" />
                          AI Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Analyze with AI
                        </>
                      )}
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) => {
                      setFile(e.target.files?.[0] || null);
                      setError(null);
                    }}
                  />
                </div>

                {error && (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#B91C1C]">
                    {error}
                  </p>
                )}
              </div>

              {/* Patient Report History */}
              {reports.length > 0 && (
                <div className="flex flex-wrap gap-2 print:hidden">
                  {reports.map((rep) => {
                    const active = selectedReport?.id === rep.id;
                    return (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => {
                          setSelectedReport(rep);
                          setDoctorNotes(rep.doctorNotes || '');
                          setNotesSaved(false);
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#0F766E] bg-teal-50/80 text-[#0F766E] ring-1 ring-[#0F766E]'
                            : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>{rep.fileName}</span>
                        <span className="font-mono text-[11px] opacity-75">
                          {new Date(rep.createdAt).toLocaleDateString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedReport ? (
                <>
                  {/* Doctor Clinical Notes */}
                  <div className="print-avoid-break rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs print:rounded-xl print:border-slate-300 print:p-4 print:shadow-none">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="doctor-notes"
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#475569]"
                      >
                        <ClipboardEdit className="h-3.5 w-3.5 text-[#0F766E]" />
                        Doctor / Hospital Clinical Notes
                      </label>
                      {notesSaved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                          <Check className="h-3 w-3" />
                          Saved
                        </span>
                      )}
                    </div>
                    <textarea
                      id="doctor-notes"
                      rows={3}
                      value={doctorNotes}
                      onChange={(e) => setDoctorNotes(e.target.value)}
                      placeholder="Add clinical remarks, prescribed medicines, or next visit date..."
                      className="mt-2.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#0F766E] focus:bg-white focus:ring-2 focus:ring-teal-500/15"
                    />
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                      className="mt-2.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1E293B] disabled:opacity-50 print:hidden"
                    >
                      {savingNotes ? 'Saving...' : 'Save Doctor Notes'}
                    </button>
                  </div>

                  <AnalysisView
                    fileName={selectedReport.fileName}
                    analysis={selectedReport.analysis}
                    patientName={selectedPatient.fullName}
                  />
                </>
              ) : (
                <div className="rounded-2xl border border-slate-200/90 bg-white p-10 text-center text-sm text-[#64748B]">
                  No reports uploaded for{' '}
                  <strong className="text-[#0F172A]">
                    {selectedPatient.fullName}
                  </strong>{' '}
                  yet. Use the upload box above to analyze their first report.
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
