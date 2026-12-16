'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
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
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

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
    <div className="grid min-h-screen bg-[#09090B] text-zinc-100 lg:grid-cols-12">
      {/* Left Clinical Showcase Panel */}
      <div className="hidden flex-col justify-between border-r border-zinc-800/80 bg-zinc-950 p-10 lg:col-span-5 lg:flex xl:p-14">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-white">
                CareReport
                <Badge tone="emerald">AI</Badge>
              </span>
              <span className="block text-[11px] text-zinc-400">
                Hospital &amp; Clinic Workspace
              </span>
            </div>
          </Link>
        </div>

        <div className="space-y-6">
          <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.025em] text-white">
            Patient-wise AI lab summaries, diet charts, and clinical notes in
            one place.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">
            Built for doctors, clinics, and diagnostic teams to explain lab
            results clearly and hand patients a structured care plan they can
            actually follow.
          </p>

          <Card className="p-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-xs font-bold text-zinc-950">
                  AM
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Patient: Aarav Mehta
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Lipid Profile • Gujarati AI Summary
                  </p>
                </div>
              </div>
              <Badge tone="emerald">Saved</Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-zinc-300">
                <Users className="mb-1 h-3.5 w-3.5 text-emerald-400" />
                Patient-wise history
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-zinc-300">
                <FileText className="mb-1 h-3.5 w-3.5 text-emerald-400" />
                Notes &amp; PDF handout
              </div>
            </div>
          </Card>

          <div className="flex items-start gap-3 pt-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-emerald-400">
              <Languages className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                English, Hindi &amp; Gujarati Output
              </p>
              <p className="text-xs text-zinc-400">
                Generate patient-friendly summaries and Indian diet charts in
                their preferred language.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          Signed session cookies for clinic staff accounts
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Walk-in Analyzer
            </Link>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
                <HeartPulse className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-white">
                CareReport AI
              </span>
            </div>
          </div>

          <Card className="p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Stethoscope className="h-4 w-4" />
              Doctor &amp; Hospital Portal
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white">
              {mode === 'login'
                ? 'Sign in to your clinic'
                : 'Register your clinic or practice'}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {mode === 'login'
                ? 'Access patient records, upload lab reports, and save clinical notes.'
                : 'Create a clinic workspace to manage patients and store AI report analyses.'}
            </p>

            {/* Animated Mode Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
              {(['login', 'register'] as const).map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setError(null);
                    }}
                    className="relative rounded-lg py-2 text-xs font-bold transition-colors"
                  >
                    {active && (
                      <motion.div
                        layoutId="auth-mode-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-zinc-800"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        active ? 'text-white' : 'text-zinc-400'
                      }`}
                    >
                      {m === 'login' ? 'Sign In' : 'Register Clinic'}
                    </span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="org-name"
                      className="block text-xs font-semibold text-zinc-300"
                    >
                      Hospital / Clinic Name
                    </label>
                    <input
                      id="org-name"
                      required
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="City Care Hospital"
                      className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doctor-name"
                      className="block text-xs font-semibold text-zinc-300"
                    >
                      Doctor / Staff Name
                    </label>
                    <input
                      id="doctor-name"
                      required
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="Dr. Aarav Mehta"
                      className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors focus:border-emerald-500"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-zinc-300"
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
                  className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-zinc-300"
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
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 pr-10 pl-3.5 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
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
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-full"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In to Portal'
                    : 'Create Clinic Account'}
              </Button>
            </form>

            {mode === 'login' && (
              <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-white">Demo Clinic Account</p>
                    <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                      clinic@carereport.ai / Clinic@12345
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEmail('clinic@carereport.ai');
                      setPassword('Clinic@12345');
                    }}
                  >
                    Auto-fill
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
