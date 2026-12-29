'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { useWebSession } from '@/hooks/useWebSession';
import {
  clearCloudAiContext,
  type CloudAiContext,
  DashboardApiError,
  downloadSavedResume,
  extractResumeTextFromFile,
  fetchCloudAiContext,
  fetchDashboardOverview,
  type PersonaStyle,
  saveCloudAiContext,
} from '@/lib/dashboard-api';

const PERSONA_OPTIONS: Array<{
  key: PersonaStyle;
  title: string;
  desc: string;
}> = [
  {
    key: 'balanced',
    title: 'Balanced Technical',
    desc: 'Direct answer first, then concise structured reasoning.',
  },
  {
    key: 'concise_bullets',
    title: 'Crisp Bullet Points',
    desc: 'Fast-scanning bullets built for rapid mock study review.',
  },
  {
    key: 'conversational',
    title: 'Spoken Conversational',
    desc: 'Natural first-person phrasing you can speak aloud naturally.',
  },
  {
    key: 'star_behavioral',
    title: 'STAR Behavioral',
    desc: 'Structured Situation, Task, Action, and Result framing.',
  },
];

function formatTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return 'Not saved yet';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Not saved yet';
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DashboardContextPage() {
  const router = useRouter();
  const { configured, loading: authLoading, session, accessToken, signOut } = useWebSession();

  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [clearing, setClearing] = useState<boolean>(false);
  const [extractingFile, setExtractingFile] = useState<boolean>(false);
  const [downloadingResume, setDownloadingResume] = useState<boolean>(false);
  const [hasProResumeFeature, setHasProResumeFeature] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [limits, setLimits] = useState<CloudAiContext['limits']>({
    maxResumeChars: 24_000,
    maxJobDescriptionChars: 16_000,
    maxCustomInstructionsChars: 4_000,
    unlimited: false,
  });
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const [targetRole, setTargetRole] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');
  const [personaStyle, setPersonaStyle] = useState<PersonaStyle>('balanced');
  const [resumeText, setResumeText] = useState<string>('');
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState<string>('');
  const [customInstructions, setCustomInstructions] = useState<string>('');
  const [isEnabled, setIsEnabled] = useState<boolean>(true);

  const applyLoadedContext = useCallback((ctx: CloudAiContext) => {
    setTargetRole(ctx.targetRole || '');
    setCompanyName(ctx.companyName || '');
    setPersonaStyle(ctx.personaStyle || 'balanced');
    setResumeText(ctx.resumeText || '');
    setResumeFileName(ctx.resumeFileName || null);
    setJobDescription(ctx.jobDescription || '');
    setCustomInstructions(ctx.customInstructions || '');
    setIsEnabled(ctx.isEnabled !== false);
    setUpdatedAt(ctx.updatedAt || null);
    if (ctx.limits) {
      setLimits(ctx.limits);
    }
  }, []);

  const loadContextAndPlan = useCallback(async () => {
    if (!accessToken) return;
    setLoadingData(true);
    setErrorBanner(null);
    try {
      const [ctxRes, overviewRes] = await Promise.all([
        fetchCloudAiContext(accessToken),
        fetchDashboardOverview(accessToken).catch(() => null),
      ]);
      applyLoadedContext(ctxRes.context);
      setHasProResumeFeature(Boolean(overviewRes?.quota?.features?.resume_profile));
    } catch (err: unknown) {
      if (err instanceof DashboardApiError && (err.status === 401 || err.code === 'SESSION_EXPIRED')) {
        await signOut();
        router.replace('/login');
        return;
      }
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load cloud AI context.');
    } finally {
      setLoadingData(false);
    }
  }, [accessToken, applyLoadedContext, router, signOut]);

  useEffect(() => {
    if (authLoading) return;
    if (!configured || !session) {
      router.replace('/login');
      return;
    }
    loadContextAndPlan();
  }, [authLoading, configured, session, router, loadContextAndPlan]);

  async function handleSaveContext(e: React.FormEvent) {
    e.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await saveCloudAiContext(accessToken, {
        targetRole,
        companyName,
        personaStyle,
        resumeText,
        resumeFileName: resumeText.trim() ? (resumeFileName || 'Manual Entry') : '',
        jobDescription,
        customInstructions,
        isEnabled,
      });
      applyLoadedContext(res.context);
      setSuccessBanner(
        hasProResumeFeature
          ? 'Cloud Resume, Target JD, and AI Persona saved. Codia will inject this automatically.'
          : 'Draft saved! Upgrade to Codia Pro or Team to enable live AI prompt injection.'
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not save context.');
    } finally {
      setSaving(false);
    }
  }

  async function handleClearContext() {
    if (!accessToken) return;
    setClearing(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await clearCloudAiContext(accessToken);
      applyLoadedContext(res.context);
      setSuccessBanner('Cloud Resume, JD, and Persona cleared.');
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to clear context.');
    } finally {
      setClearing(false);
    }
  }

  async function handleRemoveResumeOnly() {
    if (!accessToken) return;
    setSaving(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await saveCloudAiContext(accessToken, {
        resumeText: '',
        resumeFileName: '',
      });
      setResumeText(res.context.resumeText || '');
      setResumeFileName(res.context.resumeFileName || null);
      setUpdatedAt(res.context.updatedAt || null);
      setSuccessBanner('Attached resume removed from Cloud and Desktop sync.');
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to remove resume.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadSavedResume() {
    if (!accessToken) return;
    setDownloadingResume(true);
    setErrorBanner(null);
    try {
      const { blob, fileName } = await downloadSavedResume(accessToken);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to download saved resume.');
    } finally {
      setDownloadingResume(false);
    }
  }

  async function handleResumeFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !accessToken) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorBanner('File is larger than 10MB. Please upload a smaller PDF, DOCX, TXT, or MD file.');
      return;
    }

    setExtractingFile(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(new Error('Could not read the selected file.'));
        reader.readAsDataURL(file);
      });

      const extracted = await extractResumeTextFromFile(accessToken, {
        fileName: file.name,
        mimeType: file.type || '',
        dataBase64,
      });

      setResumeText(extracted.resumeText);
      setResumeFileName(extracted.fileName);

      // Retain original binary (up to 5MB) so user can re-download the exact PDF/DOCX on website
      const canStoreBinary = file.size <= 5 * 1024 * 1024;
      const saved = await saveCloudAiContext(accessToken, {
        resumeText: extracted.resumeText,
        resumeFileName: extracted.fileName,
        ...(canStoreBinary
          ? {
              resumeMimeType: file.type || (extracted.fileName.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'),
              resumeFileBase64: dataBase64,
            }
          : {}),
      });
      setUpdatedAt(saved.context.updatedAt || null);
      setSuccessBanner(
        canStoreBinary
          ? `Uploaded "${extracted.fileName}" (${extracted.characterCount.toLocaleString()} chars). Original file saved & extracted text shown below.`
          : `Uploaded "${extracted.fileName}" (${extracted.characterCount.toLocaleString()} chars) and extracted text below (file >5MB stored as text).`
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not extract text from this file.');
    } finally {
      setExtractingFile(false);
    }
  }

  if (authLoading || (!session && configured)) {
    return (
      <div className="min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
        <SiteNavbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading your AI context...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl w-full mx-auto">
        <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-mono text-[#968BFF] hover:underline">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Overview</span>
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/history" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Questions History
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/sessions" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Sessions
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/analytics" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Analytics
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FEFEFF] flex items-center gap-2.5">
              <Briefcase className="w-7 h-7 text-[#968BFF]" />
              <span>Resume, Target JD &amp; AI Persona</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A9C5]">
              Configure your background and target role once here so live Codia answers match your actual experience.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
            <span
              className={`text-[11px] font-mono px-3 py-1 rounded-full border inline-flex items-center gap-1.5 ${
                hasProResumeFeature
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{hasProResumeFeature ? 'Pro Active · Auto-Injected' : 'Draft Only · Requires Pro/Team'}</span>
            </span>
            <span className="text-[11px] font-mono text-[#A5A9C5]">
              Updated: {formatTimestamp(updatedAt)}
            </span>
          </div>
        </div>

        {!loadingData && !hasProResumeFeature && (
          <div className="mt-5 rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 text-xs sm:text-sm text-amber-200 flex flex-wrap items-center justify-between gap-3">
            <span>
              You can draft and save your Resume &amp; Job Description now. Live injection into Codia Desktop answers unlocks on Codia Pro &amp; Team.
            </span>
            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold"
            >
              Upgrade Plan →
            </Link>
          </div>
        )}

        {errorBanner && (
          <div className="mt-5 rounded-2xl bg-red-500/10 border border-red-500/35 p-4 text-sm text-red-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <span>{errorBanner}</span>
          </div>
        )}

        {successBanner && (
          <div className="mt-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-4 text-sm text-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{successBanner}</span>
          </div>
        )}

        {loadingData ? (
          <div className="mt-6 rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-12 flex items-center justify-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading saved context...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveContext} className="mt-6 space-y-6">
            {/* Enable Toggle + Role & Company */}
            <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#968BFF]/15">
                <div>
                  <h2 className="text-base font-bold text-[#FEFEFF]">Use Cloud Context in Live Answers</h2>
                  <p className="text-xs text-[#A5A9C5] mt-0.5">
                    Pause this switch anytime to answer general questions without Resume/JD context.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEnabled((prev) => !prev)}
                  className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                    isEnabled
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                      : 'bg-[#0D0F1B] border-[#968BFF]/25 text-[#A5A9C5]'
                  }`}
                >
                  {isEnabled ? '✓ Enabled' : 'Paused'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#DFD9FF] mb-1.5">
                    Target Role
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Full-Stack Engineer"
                    className="w-full rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 px-3.5 py-2.5 text-sm text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#DFD9FF] mb-1.5">
                    Target Company (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Stripe / Vercel"
                    className="w-full rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 px-3.5 py-2.5 text-sm text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF]"
                  />
                </div>
              </div>
            </section>

            {/* AI Response Persona */}
            <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-[#968BFF]" />
                <h2 className="text-base font-bold text-[#FEFEFF]">AI Answer Persona</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PERSONA_OPTIONS.map((opt) => {
                  const selected = personaStyle === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setPersonaStyle(opt.key)}
                      className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#968BFF]/15 border-[#968BFF]'
                          : 'bg-[#0D0F1B]/80 border-[#968BFF]/20 hover:border-[#968BFF]/50'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#FEFEFF]">{opt.title}</p>
                      <p className="text-xs text-[#A5A9C5] mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Resume Text + Local PDF/DOCX/TXT/MD Upload */}
            <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#968BFF]" />
                  <h2 className="text-base font-bold text-[#FEFEFF]">Resume / Experience Summary</h2>
                </div>
                <div className="flex items-center gap-3">
                  <label className={`px-3 py-1.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 ${extractingFile ? 'opacity-60 pointer-events-none' : 'cursor-pointer'}`}>
                    {extractingFile ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#968BFF]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#968BFF]" />
                    )}
                    <span>{extractingFile ? 'Extracting...' : 'Import PDF / DOCX / TXT / MD'}</span>
                    <input
                      type="file"
                      disabled={extractingFile}
                      accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
                      onChange={handleResumeFileImport}
                      className="hidden"
                    />
                  </label>
                  <span className="text-xs font-mono text-[#A5A9C5]">
                    {resumeText.length.toLocaleString()} / {limits.maxResumeChars.toLocaleString()} chars
                  </span>
                </div>
              </div>

              {(resumeFileName || resumeText.trim().length > 0) && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0D0F1B]/90 border border-emerald-500/30 px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-semibold text-emerald-200 truncate">
                        {resumeFileName || 'Manual Resume Text'}
                      </p>
                      <p className="text-[11px] text-[#A5A9C5]">
                        Extracted text is shown below — edit anytime or upload another PDF to replace
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={saving || extractingFile || downloadingResume}
                      onClick={handleDownloadSavedResume}
                      className="px-2.5 py-1 rounded-lg bg-[#968BFF]/15 border border-[#968BFF]/35 text-[11px] font-mono text-[#DFD9FF] hover:bg-[#968BFF]/25 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {downloadingResume ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Download className="w-3 h-3" />
                      )}
                      <span>{downloadingResume ? 'Downloading...' : 'Download'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving || extractingFile || downloadingResume}
                      onClick={handleRemoveResumeOnly}
                      className="px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/30 text-[11px] font-mono text-red-300 hover:bg-red-500/20 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove Resume</span>
                    </button>
                  </div>
                </div>
              )}

              <textarea
                rows={9}
                maxLength={limits.maxResumeChars}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Import a PDF/DOCX/TXT/MD resume above or paste your resume highlights, key projects, metrics, and tech stack..."
                className="w-full rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/25 p-4 text-sm text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF] leading-relaxed"
              />
            </section>

            {/* Target Job Description & Custom Instructions */}
            <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-[#FEFEFF]">Target Job Description (JD)</label>
                  <span className="text-xs font-mono text-[#A5A9C5]">
                    {jobDescription.length.toLocaleString()} / {limits.maxJobDescriptionChars.toLocaleString()} chars
                  </span>
                </div>
                <textarea
                  rows={5}
                  maxLength={limits.maxJobDescriptionChars}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description requirements so AI emphasizes matching skills..."
                  className="w-full rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/25 p-4 text-sm text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF] leading-relaxed"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-[#FEFEFF]">Custom AI Instructions</label>
                  <span className="text-xs font-mono text-[#A5A9C5]">
                    {customInstructions.length.toLocaleString()} / {limits.maxCustomInstructionsChars.toLocaleString()} chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={limits.maxCustomInstructionsChars}
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="e.g. Always mention latency numbers from my checkout service project; keep answers under 45 seconds spoken length."
                  className="w-full rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/25 p-4 text-sm text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF] leading-relaxed"
                />
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={clearing || saving}
                onClick={handleClearContext}
                className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono font-semibold text-red-300 hover:bg-red-500/20 inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {clearing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>Clear Saved Context</span>
              </button>

              <button
                type="submit"
                disabled={saving || clearing}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold inline-flex items-center gap-2 shadow-[0_4px_20px_-2px_rgba(150,139,255,0.45)] hover:brightness-110 disabled:opacity-50 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Cloud Context</span>
              </button>
            </div>
          </form>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
