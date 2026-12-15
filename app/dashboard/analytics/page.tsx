'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Cpu,
  Download,
  ExternalLink,
  FolderKanban,
  Gauge,
  Laptop,
  Loader2,
  MessageSquare,
  RefreshCw,
  Star,
} from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { useWebSession } from '@/hooks/useWebSession';
import {
  DashboardApiError,
  type DashboardAnalyticsResponse,
  fetchDashboardAnalytics,
  formatBytes,
} from '@/lib/dashboard-api';

const FEATURE_LABELS: Record<string, string> = {
  managed_chat: 'AI Chat',
  screenshot_ocr: 'Screenshot OCR',
  live_transcription: 'Live Mic',
  meeting_recap: 'Meeting Recap',
};

export default function DashboardAnalyticsPage() {
  const router = useRouter();
  const { configured, loading: authLoading, session, user, accessToken, signOut } = useWebSession();

  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [analytics, setAnalytics] = useState<DashboardAnalyticsResponse | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (!accessToken) return;
    setLoadingData(true);
    setErrorBanner(null);
    try {
      const payload = await fetchDashboardAnalytics(accessToken, days);
      setAnalytics(payload);
    } catch (err: unknown) {
      if (err instanceof DashboardApiError && (err.status === 401 || err.code === 'SESSION_EXPIRED')) {
        await signOut();
        router.replace('/login');
        return;
      }
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoadingData(false);
    }
  }, [accessToken, days, router, signOut]);

  useEffect(() => {
    if (authLoading) return;
    if (!configured || !session) {
      router.replace('/login');
      return;
    }
    loadAnalytics();
  }, [authLoading, configured, session, router, loadAnalytics]);

  const maxDailyCount = useMemo(() => {
    if (!analytics?.dailyActivity?.length) return 1;
    return Math.max(1, ...analytics.dailyActivity.map((d) => d.count));
  }, [analytics]);

  if (authLoading || (!session && configured)) {
    return (
      <div className="min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
        <SiteNavbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading analytics...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
        {/* Header */}
        <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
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
              <Link href="/dashboard/context" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Resume &amp; JD
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FEFEFF] flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-[#968BFF]" />
              <span>Usage &amp; Topic Analytics</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A9C5]">
              Discover your most-asked technical topics, mode distribution, response speeds, and daily activity.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {([7, 30, 90] as const).map((win) => (
              <button
                key={win}
                type="button"
                onClick={() => setDays(win)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                  days === win
                    ? 'bg-[#968BFF]/25 border-[#968BFF] text-[#FEFEFF]'
                    : 'bg-[#0D0F1B] border-[#968BFF]/20 text-[#A5A9C5] hover:border-[#968BFF]/55'
                }`}
              >
                {win}d
              </button>
            ))}
            <button
              type="button"
              onClick={loadAnalytics}
              disabled={loadingData}
              className="p-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] hover:border-[#968BFF] cursor-pointer"
              title="Refresh analytics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {errorBanner && (
          <div className="mt-5 rounded-2xl bg-red-500/10 border border-red-500/35 p-4 text-sm text-red-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#141727]/85 border border-[#968BFF]/20 p-5">
            <div className="text-xs font-mono text-[#A5A9C5] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Questions ({days}d)</span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#FEFEFF]">
              {analytics?.totals?.totalQuestions ?? 0}
            </p>
          </div>

          <div className="rounded-2xl bg-[#141727]/85 border border-[#968BFF]/20 p-5">
            <div className="text-xs font-mono text-[#A5A9C5] flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Sessions</span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#FEFEFF]">
              {analytics?.totals?.totalSessions ?? 0}
            </p>
          </div>

          <div className="rounded-2xl bg-[#141727]/85 border border-[#968BFF]/20 p-5">
            <div className="text-xs font-mono text-[#A5A9C5] flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>Avg Latency</span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#FEFEFF]">
              {analytics?.totals?.avgLatencyMs ? `${analytics.totals.avgLatencyMs}ms` : '—'}
            </p>
          </div>

          <div className="rounded-2xl bg-[#141727]/85 border border-[#968BFF]/20 p-5">
            <div className="text-xs font-mono text-[#A5A9C5] flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span>Starred ({formatBytes(analytics?.totals?.totalContentBytes ?? 0)})</span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#FEFEFF]">
              {analytics?.totals?.starredCount ?? 0}
            </p>
          </div>
        </div>

        {/* Daily Activity Bar Chart */}
        <section className="mt-6 rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#968BFF]" />
              <h2 className="text-base font-bold text-[#FEFEFF]">Daily Question Activity ({days} Days)</h2>
            </div>
            <span className="text-xs font-mono text-[#A5A9C5]">
              Peak: {maxDailyCount} question{maxDailyCount === 1 ? '' : 's'}
            </span>
          </div>

          {analytics && analytics.dailyActivity.length > 0 ? (
            <div className="h-36 flex items-end gap-1 pt-4">
              {analytics.dailyActivity.map((day) => {
                const heightPct = day.count > 0 ? Math.max(10, Math.round((day.count / maxDailyCount) * 100)) : 4;
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} question${day.count === 1 ? '' : 's'}`}
                    className="flex-1 h-full flex flex-col justify-end items-center group"
                  >
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        day.count > 0
                          ? 'bg-gradient-to-t from-[#5F84FF] to-[#968BFF] group-hover:brightness-125'
                          : 'bg-[#0D0F1B] border border-[#968BFF]/10'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-xs font-mono text-[#A5A9C5]">
              No activity recorded in this period.
            </div>
          )}
        </section>

        {/* Breakdown Grid: Skills + Features + Providers + Desktop Sync */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Topics / Skills */}
          <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6">
            <h2 className="text-base font-bold text-[#FEFEFF] mb-1">Top Topics &amp; Skills</h2>
            <p className="text-xs text-[#A5A9C5] mb-4">Click any topic to filter your Questions History.</p>

            {analytics && analytics.bySkill.length > 0 ? (
              <div className="space-y-3">
                {analytics.bySkill.map((entry) => (
                  <Link
                    key={entry.skill}
                    href={`/dashboard/history?skill=${encodeURIComponent(entry.skill)}`}
                    className="block group"
                  >
                    <div className="flex items-center justify-between text-xs font-mono mb-1">
                      <span className="text-[#FEFEFF] group-hover:text-[#968BFF] transition-colors">
                        {entry.skill}
                      </span>
                      <span className="text-[#A5A9C5]">
                        {entry.count} ({entry.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0D0F1B] overflow-hidden border border-[#968BFF]/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#968BFF] to-[#5F84FF]"
                        style={{ width: `${Math.max(4, entry.percentage)}%` }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#A5A9C5]">Ask questions in Codia Desktop to see your topic breakdown.</p>
            )}
          </section>

          {/* Feature Modes, Models & Desktop Sync */}
          <div className="space-y-6">
            <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-4 h-4 text-[#968BFF]" />
                <h2 className="text-base font-bold text-[#FEFEFF]">Modes &amp; AI Providers</h2>
              </div>

              <div className="space-y-3">
                {(analytics?.byFeature || []).map((entry) => (
                  <div key={entry.feature}>
                    <div className="flex items-center justify-between text-xs font-mono mb-1">
                      <span className="text-[#DFD9FF]">{FEATURE_LABELS[entry.feature] || entry.feature}</span>
                      <span className="text-[#A5A9C5]">
                        {entry.count} ({entry.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0D0F1B] overflow-hidden border border-[#968BFF]/15">
                      <div
                        className="h-full rounded-full bg-emerald-400/80"
                        style={{ width: `${Math.max(4, entry.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {(!analytics || analytics.byFeature.length === 0) && (
                  <p className="text-sm text-[#A5A9C5]">No mode data in this window yet.</p>
                )}
              </div>

              {analytics && analytics.byProvider.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#968BFF]/15 flex flex-wrap gap-2">
                  {analytics.byProvider.map((p) => (
                    <span
                      key={p.provider}
                      className="text-xs font-mono px-3 py-1 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] uppercase"
                    >
                      {p.provider}: {p.count} ({p.percentage}%)
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Desktop Client Sync & Quick-Install Card */}
            <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-emerald-300 text-xs font-mono mb-1">
                    <Laptop className="w-4 h-4" />
                    <span>Codia Desktop Sync Active</span>
                  </div>
                  <h2 className="text-base font-bold text-[#FEFEFF]">Connected Windows Client</h2>
                  <p className="text-xs text-[#A5A9C5] mt-1">
                    Signed in as <span className="font-mono text-[#DFD9FF]">{user?.email || 'your account'}</span>.
                    Desktop sessions, quotas, memory cap, and Cloud Context sync automatically.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href="codia://open"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 hover:brightness-110"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Codia Desktop</span>
                </a>
                <Link
                  href="/download"
                  className="px-4 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-[#DFD9FF] text-xs font-mono font-semibold hover:border-[#968BFF] inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#968BFF]" />
                  <span>Download Latest .exe</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
