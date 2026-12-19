'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronRight,
  ClipboardEdit,
  FileText,
  HeartPulse,
  LogOut,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnalysisView } from '@/components/AnalysisView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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
  const [editingPatient, setEditingPatient] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editGender, setEditGender] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [reports, setReports] = useState<StoredReport[]>([]);
  const [reportSearch, setReportSearch] = useState('');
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
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not load patients.');
      return;
    }
    setPatients(data.patients || []);
  };

  const loadReports = async (patientId: string) => {
    const res = await fetch(
      `/api/reports?patientId=${encodeURIComponent(patientId)}`,
    );
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not load report history.');
      return;
    }
    const list: StoredReport[] = data.reports || [];
    setReportSearch('');
    setReports(list);
    setSelectedReport(list[0] || null);
    setDoctorNotes(list[0]?.doctorNotes || '');
    setNotesSaved(false);
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setStaff(data.staff);
        await loadPatients();
      } catch {
        setError('Could not connect to the server. Please try again.');
      } finally {
        setAuthChecking(false);
      }
    };
    void checkSession();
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

  const openPatientEditor = () => {
    if (!selectedPatient) return;
    setEditName(selectedPatient.fullName);
    setEditAge(selectedPatient.age ? String(selectedPatient.age) : '');
    setEditGender(selectedPatient.gender || '');
    setEditPhone(selectedPatient.phone || '');
    setEditingPatient(true);
  };

  const handleUpdatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    setError(null);
    const res = await fetch('/api/patients', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: selectedPatient.id,
        fullName: editName,
        age: editAge ? Number(editAge) : undefined,
        gender: editGender || undefined,
        phone: editPhone || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not update patient.');
      return;
    }
    setSelectedPatient(data.patient);
    setEditingPatient(false);
    await loadPatients(search);
  };

  const handleDeletePatient = async () => {
    if (!selectedPatient) return;
    if (!window.confirm(`Delete ${selectedPatient.fullName} and all their reports?`)) {
      return;
    }
    setError(null);
    const res = await fetch('/api/patients', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId: selectedPatient.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not delete patient.');
      return;
    }
    setSelectedPatient(null);
    setReports([]);
    setSelectedReport(null);
    await loadPatients(search);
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
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save clinical notes.');
        return;
      }
      if (selectedPatient) {
        await loadReports(selectedPatient.id);
      }
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 3000);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!selectedReport) return;
    if (!window.confirm(`Delete report "${selectedReport.fileName}"?`)) return;
    setError(null);
    const res = await fetch('/api/reports', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId: selectedReport.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not delete report.');
      return;
    }
    if (selectedPatient) {
      await loadReports(selectedPatient.id);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#FAFAFA] text-sm font-medium text-zinc-500">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <HeartPulse className="h-5 w-5 animate-pulse" />
        </div>
        <span>Loading Doctor &amp; Hospital Portal...</span>
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen text-zinc-950">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-[#F7F9F8]/82 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#087A5B] text-white shadow-[0_8px_20px_-10px_rgba(8,122,91,0.8)]">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-zinc-950">
                {staff?.organizationName || 'CareReport AI'}
              </p>
              <p className="text-[11px] font-medium text-zinc-500">
                {staff?.doctorName} • Patient Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/">
              <Button variant="secondary" size="sm">
                Walk-in Analyzer
              </Button>
            </Link>
            <Button variant="danger" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 print:block">
        {/* Left Sidebar: Patient Directory */}
        <aside className="space-y-4 lg:col-span-4 print:hidden">
          <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-950">
                <Users className="h-4 w-4 text-emerald-600" />
                Patients
                <Badge tone="neutral" className="font-mono">
                  {patients.length}
                </Badge>
              </h2>
              <Button
                variant="accent"
                size="sm"
                onClick={() => setShowAddPatient((v) => !v)}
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
              </Button>
            </div>

            {showAddPatient && (
              <form
                onSubmit={handleCreatePatient}
                className="mt-3.5 space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5"
              >
                <p className="text-xs font-bold text-emerald-700">
                  New Patient Record
                </p>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Patient Full Name *"
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    max="130"
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    placeholder="Age"
                    className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600"
                  />
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value)}
                    className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 outline-none focus:border-emerald-600"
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
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-emerald-600"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="w-full"
                >
                  Save Patient
                </Button>
              </form>
            )}

            <div className="relative mt-3.5">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadPatients(e.target.value);
                }}
                placeholder="Search by name or phone..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-8 pl-8 text-xs text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-emerald-600 focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    loadPatients('');
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-3 max-h-[500px] space-y-1.5 overflow-y-auto pr-0.5">
              {patients.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-xs font-medium text-zinc-500">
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
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-emerald-500 bg-emerald-50/70'
                          : 'border-zinc-200/80 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            active
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {getInitials(p.fullName)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-zinc-950">
                            {p.fullName}
                          </p>
                          <p className="truncate text-[11px] text-zinc-500">
                            {[p.age ? `${p.age} yrs` : null, p.gender, p.phone]
                              .filter(Boolean)
                              .join(' • ') || 'Patient Record'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-emerald-600' : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </aside>

        {/* Right Workspace */}
        <section className="space-y-6 lg:col-span-8 print:block print:space-y-4">
          {!selectedPatient ? (
            <Card className="p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-emerald-600">
                <Users className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-zinc-950">
                Select or Add a Patient
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-zinc-500">
                Choose a patient from the directory on the left to upload lab
                reports, generate multi-language AI summaries, diet charts, and
                save clinical notes.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => setShowAddPatient(true)}
                className="mt-5"
              >
                <UserPlus className="h-4 w-4" />
                Add New Patient
              </Button>
            </Card>
          ) : (
            <>
              {/* Selected Patient Banner */}
              <Card className="flex flex-wrap items-center justify-between gap-4 p-5 print:hidden">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-sm font-extrabold text-white">
                    {getInitials(selectedPatient.fullName)}
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-zinc-950">
                      {selectedPatient.fullName}
                    </h2>
                    <p className="text-xs text-zinc-500">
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
                <div className="flex items-center gap-2">
                  <Badge tone="neutral" className="font-mono">
                    {reports.length}{' '}
                    {reports.length === 1 ? 'Report' : 'Reports'}
                  </Badge>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={openPatientEditor}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleDeletePatient}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </Card>

              {editingPatient && (
                <Card className="p-5 print:hidden">
                  <form onSubmit={handleUpdatePatient} className="space-y-3">
                    <h3 className="text-sm font-bold text-zinc-950">
                      Edit Patient Details
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Full name"
                        className="rounded-lg border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-emerald-600"
                      />
                      <input
                        type="number"
                        min="0"
                        max="130"
                        value={editAge}
                        onChange={(e) => setEditAge(e.target.value)}
                        placeholder="Age"
                        className="rounded-lg border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-emerald-600"
                      />
                      <select
                        value={editGender}
                        onChange={(e) => setEditGender(e.target.value)}
                        className="rounded-lg border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-emerald-600"
                      >
                        <option value="">Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                      <input
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="Phone number"
                        className="rounded-lg border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" variant="accent" size="sm">
                        Save Changes
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setEditingPatient(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {/* Upload Report for Selected Patient */}
              <Card className="p-5 print:hidden">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950">
                      Upload &amp; Analyze New Report
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Generates summary, highlights, diet chart, and follow-up
                      plan in the patient&apos;s preferred language.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100 p-1">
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
                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                          language === item.code
                            ? 'bg-white text-zinc-950 shadow-2xs'
                            : 'text-zinc-500 hover:text-zinc-950'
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
                  className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed p-4 transition-colors ${
                    dragging
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : file
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : 'border-zinc-300 bg-zinc-50 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-emerald-600">
                      {file ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <UploadCloud className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-950">
                        {file
                          ? file.name
                          : 'Drag & drop PDF/JPG/PNG or click to browse'}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {file
                          ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
                          : 'Max 15 MB'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {file && !analyzing && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                      >
                        Clear
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={!file || analyzing}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUploadForPatient();
                      }}
                    >
                      {analyzing ? (
                        <>
                          <Sparkles className="h-3.5 w-3.5 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Analyze with AI
                        </>
                      )}
                    </Button>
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
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}
              </Card>

              {/* Patient Report History */}
              {reports.length > 0 && (
                <div className="space-y-2 print:hidden">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      value={reportSearch}
                      onChange={(e) => setReportSearch(e.target.value)}
                      placeholder="Filter reports by file name..."
                      className="w-full rounded-xl border border-zinc-200 bg-white py-2 pr-3 pl-8 text-xs text-zinc-950 outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                  {reports
                    .filter((rep) =>
                      rep.fileName
                        .toLowerCase()
                        .includes(reportSearch.trim().toLowerCase()),
                    )
                    .map((rep) => {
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
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{rep.fileName}</span>
                        <span className="font-mono text-[11px] opacity-75">
                          {new Date(rep.createdAt).toLocaleDateString()}
                        </span>
                      </button>
                    );
                  })}
                  </div>
                </div>
              )}

              {selectedReport ? (
                <>
                  {/* Doctor Clinical Notes */}
                  <Card className="print:hidden p-5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="doctor-notes"
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600"
                      >
                        <ClipboardEdit className="h-3.5 w-3.5 text-emerald-600" />
                        Doctor / Hospital Clinical Notes
                      </label>
                      <div className="flex items-center gap-2">
                        {notesSaved && (
                          <Badge tone="emerald" className="print:hidden">
                            <Check className="h-3 w-3" />
                            Saved
                          </Badge>
                        )}
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={handleDeleteReport}
                          className="print:hidden"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Report
                        </Button>
                      </div>
                    </div>
                    <textarea
                      id="doctor-notes"
                      rows={3}
                      value={doctorNotes}
                      onChange={(e) => setDoctorNotes(e.target.value)}
                      placeholder="Add clinical remarks, prescribed medicines, or next visit date..."
                      className="mt-2.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-emerald-600 focus:bg-white print:bg-white"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                      className="mt-2.5 print:hidden"
                    >
                      {savingNotes ? 'Saving...' : 'Save Doctor Notes'}
                    </Button>
                  </Card>

                  <AnalysisView
                    fileName={selectedReport.fileName}
                    analysis={selectedReport.analysis}
                    patientName={selectedPatient.fullName}
                    doctorNotes={doctorNotes}
                  />
                </>
              ) : (
                <Card className="p-10 text-center text-sm text-zinc-500">
                  No reports uploaded for{' '}
                  <strong className="text-zinc-950">
                    {selectedPatient.fullName}
                  </strong>{' '}
                  yet. Use the upload box above to analyze their first report.
                </Card>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
