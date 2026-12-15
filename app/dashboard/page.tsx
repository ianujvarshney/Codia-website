'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  CreditCard,
  Database,
  Download,
  FolderKanban,
  Gift,
  History,
  Loader2,
  LogOut,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { useWebSession } from '@/hooks/useWebSession';
import {
  createBillingCheckout,
  createBillingPortal,
  DashboardApiError,
  type DashboardOverviewResponse,
  fetchDashboardOverview,
  formatBytes,
  redeemFestivalOffer,
  updateHistoryPreference,
} from '@/lib/dashboard-api';

const FEATURE_LABELS: Array<{ key: string; label: string }> = [
  { key: 'byok_chat', label: 'Managed AI Chat' },
  { key: 'screenshot_ocr', label: 'Screenshot OCR' },
  { key: 'live_transcription', label: 'Live Transcription' },
  { key: 'meeting_recap', label: 'Meeting Recap' },
  { key: 'resume_profile', label: 'Resume Context' },
];

function formatTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getPlanTitle(plan: string): string {
  if (plan === 'pro') return 'Codia Pro';
  if (plan === 'team') return 'Codia Team';
  return 'Free Trial';
}

export default function DashboardOverviewPage() {
  const router = useRouter();
  const { configured, loading: authLoading, session, user, accessToken, signOut } = useWebSession();

  const [overview, setOverview] = useState<DashboardOverviewResponse | null>(null);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [togglingSave, setTogglingSave] = useState<boolean>(false);
  const [billingLoading, setBillingLoading] = useState<string | null>(null);
  const [offerCode, setOfferCode] = useState<string>('');
  const [redeemingOffer, setRedeemingOffer] = useState<boolean>(false);

  const loadOverview = useCallback(async () => {
    if (!accessToken) return;
    setDataLoading(true);
    setErrorBanner(null);
    try {
      const payload = await fetchDashboardOverview(accessToken);
      setOverview(payload);
    } catch (err: unknown) {
      if (err instanceof DashboardApiError && (err.status === 401 || err.code === 'SESSION_EXPIRED')) {
        await signOut();
        router.replace('/login');
        return;
      }
      const msg = err instanceof Error ? err.message : 'Could not load dashboard overview.';
      setErrorBanner(msg);
    } finally {
      setDataLoading(false);
    }
  }, [accessToken, router, signOut]);

  useEffect(() => {
    if (authLoading) return;
    if (!configured || !session) {
      router.replace('/login');
      return;
    }
    loadOverview();
  }, [authLoading, configured, session, router, loadOverview]);

  async function handleToggleHistorySaving() {
    if (!accessToken || !overview) return;
    const nextValue = !overview.storage.saveHistoryContent;
    setTogglingSave(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await updateHistoryPreference(accessToken, nextValue);
      setOverview((prev) => (prev ? { ...prev, storage: res.storage } : prev));
      setSuccessBanner(
        nextValue
          ? 'History saving enabled. New questions and answers will be saved up to your storage cap.'
          : 'History saving paused. AI questions still work normally without saving Q&A text.'
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update preference.');
    } finally {
      setTogglingSave(false);
    }
  }

  async function handleRedeemOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!accessToken || !offerCode.trim()) return;
    setRedeemingOffer(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await redeemFestivalOffer(accessToken, offerCode.trim());
      setOverview((prev) =>
        prev
          ? { ...prev, storage: res.storage, quota: res.quota }
          : prev
      );
      setOfferCode('');
      setSuccessBanner(`Offer "${res.offer.label}" activated on your account.`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to redeem offer code.');
    } finally {
      setRedeemingOffer(false);
    }
  }

  async function handleUpgrade(plan: 'pro' | 'team') {
    if (!accessToken) return;
    setBillingLoading(plan);
    setErrorBanner(null);
    try {
      const res = await createBillingCheckout(accessToken, plan);
      if (res.checkoutUrl) {
        window.location.assign(res.checkoutUrl);
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to start checkout.');
      setBillingLoading(null);
    }
  }

  async function handleManageBilling() {
    if (!accessToken) return;
    setBillingLoading('portal');
    setErrorBanner(null);
    try {
      const res = await createBillingPortal(accessToken);
      if (res.portalUrl) {
        window.location.assign(res.portalUrl);
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to open Dodo billing portal.');
      setBillingLoading(null);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.replace('/login');
  }

  if (authLoading || (!session && configured)) {
    return (
      <div className="min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
        <SiteNavbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading your Codia account...</span>
          </div>
        </main>
      </div>
    );
  }

  const quota = overview?.quota;
  const storage = overview?.storage;
  const quotaPct = quota && quota.limit > 0
    ? Math.min(100, Math.round((quota.used / quota.limit) * 100))
    : 0;
  const storagePct = storage ? Math.min(100, Math.round(storage.percentUsed)) : 0;
  const providerName = String(user?.app_metadata?.provider || 'oauth').toUpperCase();

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
        {/* Account Header */}
        <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#968BFF]/15 border border-[#968BFF]/35 text-[#968BFF]">
                {quota ? getPlanTitle(quota.plan) : 'Codia Account'}
              </span>
              <span className="text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                {providerName} Verified
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FEFEFF]">
              Account & Usage Overview
            </h1>
            <p className="mt-1.5 text-sm text-[#A5A9C5] font-mono">
              {overview?.user?.email || user?.email || 'Signed-in user'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/analytics"
              className="px-4 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-2"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Analytics</span>
            </Link>
            <Link
              href="/dashboard/context"
              className="px-4 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-2"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Resume &amp; JD</span>
            </Link>
            <Link
              href="/dashboard/sessions"
              className="px-4 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-2"
            >
              <FolderKanban className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Sessions &amp; Recaps</span>
            </Link>
            <Link
              href="/dashboard/history"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold inline-flex items-center gap-2 hover:brightness-110 transition-all"
            >
              <History className="w-3.5 h-3.5" />
              <span>Questions History</span>
            </Link>
            <button
              type="button"
              onClick={loadOverview}
              disabled={dataLoading}
              className="px-4 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/download"
              className="px-4 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Desktop App</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono font-semibold text-red-300 hover:bg-red-500/20 inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Status Alerts */}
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

        {/* Primary Grid: Quota/Billing & Memory Storage Limit */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Questions Quota & Billing */}
          <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-[#968BFF]" />
                  <h2 className="text-lg font-bold text-[#FEFEFF]">AI Questions & Plan</h2>
                </div>
                <span className="text-xs font-mono text-[#A5A9C5]">
                  {quota?.lifetimeLimit ? 'Lifetime Trial' : 'Monthly Cycle'}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-extrabold text-[#FEFEFF]">
                      {quota ? quota.remaining : '—'}
                      <span className="text-sm font-normal text-[#A5A9C5] ml-2">remaining</span>
                    </p>
                    <p className="text-xs font-mono text-[#A5A9C5] mt-1">
                      Used {quota ? `${quota.used} / ${quota.limit}` : '—'}
                      {quota && (quota.bonusQuestions || 0) > 0
                        ? ` (includes +${quota.bonusQuestions} festival bonus)`
                        : ''}
                    </p>
                  </div>
                  {quota?.periodEnd && (
                    <span className="text-xs font-mono text-[#968BFF]">
                      Renews {formatTimestamp(quota.periodEnd)}
                    </span>
                  )}
                </div>

                <div className="mt-3 h-2.5 w-full rounded-full bg-[#0D0F1B] overflow-hidden border border-[#968BFF]/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#968BFF] to-[#5F84FF] transition-all duration-300"
                    style={{ width: `${quotaPct}%` }}
                  />
                </div>
              </div>

              {/* Capabilities */}
              <div className="mt-5 flex flex-wrap gap-2">
                {FEATURE_LABELS.map((item) => {
                  const unlocked = Boolean(quota?.features?.[item.key]);
                  return (
                    <span
                      key={item.key}
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                        unlocked
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-[#0D0F1B] border-[#968BFF]/15 text-[#A5A9C5]/70'
                      }`}
                    >
                      {unlocked ? '✓ ' : '🔒 '}
                      {item.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#968BFF]/15 flex flex-wrap gap-3">
              {quota?.paidAccess ? (
                <button
                  type="button"
                  onClick={handleManageBilling}
                  disabled={billingLoading !== null}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold inline-flex items-center gap-2 hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {billingLoading === 'portal' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CreditCard className="w-3.5 h-3.5" />
                  )}
                  <span>Manage Billing & Invoices</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleUpgrade('pro')}
                    disabled={billingLoading !== null}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold inline-flex items-center gap-2 hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  >
                    {billingLoading === 'pro' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Upgrade Pro ($15/mo)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpgrade('team')}
                    disabled={billingLoading !== null}
                    className="px-4 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/35 text-[#DFD9FF] text-xs font-mono font-semibold hover:border-[#968BFF] inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {billingLoading === 'team' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Upgrade Team ($45/mo)</span>
                  </button>
                </>
              )}
            </div>
          </section>

          {/* Memory Storage Cap + Save/Pause Privacy Toggle */}
          <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Database className="w-5 h-5 text-[#968BFF]" />
                  <h2 className="text-lg font-bold text-[#FEFEFF]">History Memory Cap</h2>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#0D0F1B] border border-[#968BFF]/25 text-[#A5A9C5]">
                  Fixed Limit · No Unlimited
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-extrabold text-[#FEFEFF]">
                      {storage ? formatBytes(storage.usedBytes) : '—'}
                      <span className="text-sm font-normal text-[#A5A9C5] ml-2">
                        / {storage ? formatBytes(storage.effectiveLimitBytes) : '—'}
                      </span>
                    </p>
                    <p className="text-xs font-mono text-[#A5A9C5] mt-1">
                      {storage ? `${formatBytes(storage.remainingBytes)} remaining (${storagePct}% used)` : '—'}
                      {storage && storage.bonusBytes > 0
                        ? ` · includes +${formatBytes(storage.bonusBytes)} festival bonus`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-3 h-2.5 w-full rounded-full bg-[#0D0F1B] overflow-hidden border border-[#968BFF]/20">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      storage?.isFull
                        ? 'bg-red-500'
                        : storagePct > 80
                        ? 'bg-amber-400'
                        : 'bg-gradient-to-r from-emerald-400 to-[#5F84FF]'
                    }`}
                    style={{ width: `${storagePct}%` }}
                  />
                </div>
              </div>

              {storage?.isFull && (
                <div className="mt-4 rounded-xl bg-amber-500/10 border border-amber-500/35 p-3 text-xs text-amber-200">
                  Memory storage is full. New AI questions still answer, but won&apos;t be saved until you
                  delete old items or redeem bonus storage.
                </div>
              )}

              {/* Stop / Start Saving Toggle */}
              <div className="mt-5 rounded-2xl bg-[#0D0F1B]/80 border border-[#968BFF]/20 p-4 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-4 h-4 text-[#968BFF] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#FEFEFF]">
                      {storage?.saveHistoryContent ? 'Saving Questions & Answers' : 'History Saving Paused'}
                    </p>
                    <p className="text-xs text-[#A5A9C5] mt-0.5">
                      {storage?.saveHistoryContent
                        ? 'New desktop AI questions are stored within your memory limit.'
                        : 'Incognito mode: only credit usage is counted; Q&A text is not stored.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleHistorySaving}
                  disabled={togglingSave || !storage}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:opacity-50 ${
                    storage?.saveHistoryContent
                      ? 'bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25'
                      : 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/25'
                  }`}
                >
                  {togglingSave ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : storage?.saveHistoryContent ? (
                    <PauseCircle className="w-3.5 h-3.5" />
                  ) : (
                    <PlayCircle className="w-3.5 h-3.5" />
                  )}
                  <span>{storage?.saveHistoryContent ? 'Pause Saving' : 'Start Saving'}</span>
                </button>
              </div>
            </div>

            {/* Redeem Festival / Promo Offer */}
            <form onSubmit={handleRedeemOffer} className="mt-5 pt-5 border-t border-[#968BFF]/15">
              <label className="text-xs font-mono text-[#A5A9C5] flex items-center gap-1.5 mb-2">
                <Gift className="w-3.5 h-3.5 text-[#968BFF]" />
                <span>Festival or Promotional Offer Code</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={offerCode}
                  onChange={(e) => setOfferCode(e.target.value)}
                  placeholder="Enter offer code (e.g. DIWALI_2026)"
                  className="flex-1 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 px-3.5 py-2 text-xs font-mono text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF]"
                />
                <button
                  type="submit"
                  disabled={redeemingOffer || !offerCode.trim()}
                  className="px-4 py-2 rounded-xl bg-[#968BFF]/20 border border-[#968BFF]/40 text-xs font-mono font-bold text-[#DFD9FF] hover:bg-[#968BFF]/30 disabled:opacity-40 cursor-pointer"
                >
                  {redeemingOffer ? 'Applying...' : 'Redeem'}
                </button>
              </div>
              {storage && storage.activeOffers.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {storage.activeOffers.map((offer) => (
                    <span
                      key={offer.code}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#968BFF]/15 border border-[#968BFF]/30 text-[#DFD9FF]"
                    >
                      🎁 {offer.label}
                    </span>
                  ))}
                </div>
              )}
            </form>
          </section>
        </div>

        {/* Stats + Recent Saved Questions Preview */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-[#968BFF]" />
              <h2 className="text-base font-bold text-[#FEFEFF]">Activity Snapshot</h2>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-[#968BFF]/10">
                <span className="text-[#A5A9C5]">Saved Questions</span>
                <span className="font-mono font-bold text-[#FEFEFF]">
                  {overview?.stats?.totalSavedQuestions ?? 0}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#968BFF]/10">
                <span className="text-[#A5A9C5] inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  <span>Starred Items</span>
                </span>
                <span className="font-mono font-bold text-[#FEFEFF]">
                  {overview?.stats?.starredCount ?? 0}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#A5A9C5] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#968BFF]" />
                  <span>Last Activity</span>
                </span>
                <span className="font-mono text-xs text-[#DFD9FF]">
                  {formatTimestamp(overview?.stats?.lastActivityAt)}
                </span>
              </div>
            </div>
          </section>

          <section className="lg:col-span-2 rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#FEFEFF]">Recent Questions</h2>
              <Link
                href="/dashboard/history"
                className="text-xs font-mono px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white font-semibold hover:brightness-110 transition-all"
              >
                Open Full History &amp; Filters →
              </Link>
            </div>

            {overview && overview.recentItems.length > 0 ? (
              <div className="space-y-3">
                {overview.recentItems.map((item) => (
                  <Link
                    key={item.requestId}
                    href={`/dashboard/history?requestId=${encodeURIComponent(item.requestId)}`}
                    className="block rounded-2xl bg-[#0D0F1B]/80 border border-[#968BFF]/15 hover:border-[#968BFF]/60 p-4 transition-all"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#A5A9C5] mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#968BFF]/15 text-[#DFD9FF]">
                          {item.feature}
                        </span>
                        <span>{item.provider}</span>
                        {item.skill && <span>· {item.skill}</span>}
                      </div>
                      <span>{formatTimestamp(item.createdAt)}</span>
                    </div>
                    <p className="text-sm font-medium text-[#FEFEFF] line-clamp-2">
                      {item.questionPreview}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#0D0F1B]/70 border border-dashed border-[#968BFF]/20 p-8 text-center text-sm text-[#A5A9C5]">
                No saved questions yet. Ask a question in the Codia desktop app while signed in to see it appear here.
              </div>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
