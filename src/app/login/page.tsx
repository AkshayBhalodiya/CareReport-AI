'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  HeartPulse,
  Languages,
  Stethoscope,
  Users,
} from 'lucide-react';

export default function DoctorHospitalLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [organizationName, setOrganizationName] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { organizationName, doctorName, email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      router.push('/portal');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#F6F8FA] lg:grid-cols-12">
      {/* Left Clinical Showcase Panel (Desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0F172A] p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{ background: '#0F766E' }}
        />
        <div
          className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{ background: '#0D9488' }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight">
                CareReport AI
              </span>
              <span className="block text-[11px] text-slate-400">
                Hospital &amp; Clinic Workspace
              </span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.025em]">
            Patient-wise lab summaries, diet charts, and clinical notes in one
            place.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Built for doctors, clinics, and diagnostic teams to explain lab
            results clearly and hand patients a structured care plan they can
            actually follow.
          </p>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-bold text-white">
                  AM
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Patient: Aarav Mehta
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Lipid Profile • Gujarati Summary
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                Saved
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-white/5 px-2.5 py-2 text-slate-300">
                <Users className="mb-1 h-3.5 w-3.5 text-teal-300" />
                Patient-wise history
              </div>
              <div className="rounded-lg bg-white/5 px-2.5 py-2 text-slate-300">
                <FileText className="mb-1 h-3.5 w-3.5 text-teal-300" />
                Notes &amp; PDF handout
              </div>
            </div>
          </div>

          <div className="space-y-3.5 pt-1">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-300">
                <Languages className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  English, Hindi &amp; Gujarati Output
                </p>
                <p className="text-xs text-slate-400">
                  Generate patient-friendly summaries and Indian diet charts in
                  their preferred language.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="h-4 w-4 text-teal-400" />
          Signed session cookies for clinic staff accounts
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#475569] transition-colors hover:bg-slate-200/60 hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Walk-in Analyzer
            </Link>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F766E] text-white">
                <HeartPulse className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-[#0F172A]">
                CareReport AI
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
              <Stethoscope className="h-4 w-4" />
              Doctor &amp; Hospital Portal
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F172A]">
              {mode === 'login'
                ? 'Sign in to your clinic'
                : 'Register your clinic or practice'}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              {mode === 'login'
                ? 'Access patient records, upload lab reports, and save clinical notes.'
                : 'Create a clinic workspace to manage patients and store AI report analyses.'}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  mode === 'login'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Register Clinic
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="org-name"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Hospital / Clinic Name
                    </label>
                    <input
                      id="org-name"
                      required
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="City Care Hospital"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doctor-name"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Doctor / Staff Name
                    </label>
                    <input
                      id="doctor-name"
                      required
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="Dr. Aarav Mehta"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/15"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="clinic@carereport.ai"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-teal-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F766E] py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0D5E57] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:opacity-50"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In to Portal'
                    : 'Create Clinic Account'}
              </button>
            </form>

            {mode === 'login' && (
              <div className="mt-5 rounded-xl border border-teal-200/80 bg-teal-50/60 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#0F172A]">
                      Demo Clinic Account
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#475569]">
                      clinic@carereport.ai / Clinic@12345
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('clinic@carereport.ai');
                      setPassword('Clinic@12345');
                    }}
                    className="shrink-0 rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0F766E] shadow-2xs transition-colors hover:bg-teal-50"
                  >
                    Auto-fill
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
