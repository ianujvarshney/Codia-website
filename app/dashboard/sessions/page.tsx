'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FolderKanban,
  Globe,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { useWebSession } from '@/hooks/useWebSession';
import {
  DashboardApiError,
  deleteSession,
  fetchSessionDetail,
  fetchSessionsList,
  generateSessionRecap,
  type SessionDetailResponse,
  type SessionSummary,
  updateSessionMeta,
} from '@/lib/dashboard-api';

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

export default function DashboardSessionsPage() {
  const router = useRouter();
  const { configured, loading: authLoading, session, accessToken, signOut } = useWebSession();

  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [searchInput, setSearchInput] = useState<string>('');
  const [appliedQuery, setAppliedQuery] = useState<string>('');
  const [loadingList, setLoadingList] = useState<boolean>(false);

  const [selectedDetail, setSelectedDetail] = useState<SessionDetailResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  const [editingTitle, setEditingTitle] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>('');
  const [savingMeta, setSavingMeta] = useState<boolean>(false);
  const [generatingRecap, setGeneratingRecap] = useState<boolean>(false);
  const [deletingSession, setDeletingSession] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [upgradePrompt, setUpgradePrompt] = useState<boolean>(false);

  const loadSessions = useCallback(async () => {
    if (!accessToken) return;
    setLoadingList(true);
    setErrorBanner(null);
    try {
      const res = await fetchSessionsList(accessToken, { q: appliedQuery, limit: 30, offset: 0 });
      setSessions(res.sessions);
      setTotal(res.total);
    } catch (err: unknown) {
      if (err instanceof DashboardApiError && (err.status === 401 || err.code === 'SESSION_EXPIRED')) {
        await signOut();
        router.replace('/login');
        return;
      }
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load sessions.');
    } finally {
      setLoadingList(false);
    }
  }, [accessToken, appliedQuery, router, signOut]);

  const openSession = useCallback(async (sessionId: string) => {
    if (!accessToken) return;
    setLoadingDetail(true);
    setErrorBanner(null);
    setUpgradePrompt(false);
    setEditingTitle(false);
    try {
      const detail = await fetchSessionDetail(accessToken, sessionId);
      setSelectedDetail(detail);
      setTitleDraft(detail.session.title);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not load session detail.');
    } finally {
      setLoadingDetail(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (authLoading) return;
    if (!configured || !session) {
      router.replace('/login');
      return;
    }
    loadSessions();
  }, [authLoading, configured, session, router, loadSessions]);

  useEffect(() => {
    if (!accessToken || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sid = params.get('sessionId');
    if (sid) {
      openSession(sid);
    }
  }, [accessToken, openSession]);

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1500);
    } catch (_) {}
  }

  async function handleSaveTitle(e: React.FormEvent) {
    e.preventDefault();
    if (!accessToken || !selectedDetail || !titleDraft.trim()) return;
    setSavingMeta(true);
    setErrorBanner(null);
    try {
      const res = await updateSessionMeta(accessToken, selectedDetail.session.id, {
        title: titleDraft.trim(),
      });
      setSelectedDetail((prev) => (prev ? { ...prev, session: res.session } : prev));
      setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
      setEditingTitle(false);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to rename session.');
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleToggleShare() {
    if (!accessToken || !selectedDetail) return;
    setSavingMeta(true);
    setErrorBanner(null);
    try {
      const res = await updateSessionMeta(accessToken, selectedDetail.session.id, {
        isShared: !selectedDetail.session.isShared,
      });
      setSelectedDetail((prev) => (prev ? { ...prev, session: res.session } : prev));
      setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not update share state.');
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleGenerateRecap() {
    if (!accessToken || !selectedDetail) return;
    setGeneratingRecap(true);
    setErrorBanner(null);
    setUpgradePrompt(false);
    try {
      const res = await generateSessionRecap(accessToken, selectedDetail.session.id);
      setSelectedDetail((prev) => (prev ? { ...prev, session: res.session } : prev));
      setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
    } catch (err: unknown) {
      if (err instanceof DashboardApiError && (err.status === 403 || err.code === 'ENTITLEMENT_REQUIRED')) {
        setUpgradePrompt(true);
      }
      setErrorBanner(err instanceof Error ? err.message : 'Failed to generate AI recap.');
    } finally {
      setGeneratingRecap(false);
    }
  }

  async function handleDeleteSession(deleteItems: boolean) {
    if (!accessToken || !selectedDetail) return;
    setDeletingSession(true);
    setErrorBanner(null);
    try {
      const idToRemove = selectedDetail.session.id;
      await deleteSession(accessToken, idToRemove, deleteItems);
      setSessions((prev) => prev.filter((s) => s.id !== idToRemove));
      setTotal((prev) => Math.max(0, prev - 1));
      setSelectedDetail(null);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete session.');
    } finally {
      setDeletingSession(false);
    }
  }

  if (authLoading || (!session && configured)) {
    return (
      <div className="min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
        <SiteNavbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading your sessions...</span>
          </div>
        </main>
      </div>
    );
  }

  const shareUrl = selectedDetail?.session.isShared && selectedDetail.session.shareToken && typeof window !== 'undefined'
    ? `${window.location.origin}/recap?token=${encodeURIComponent(selectedDetail.session.shareToken)}`
    : null;

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
        <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6 sm:p-7 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-mono text-[#968BFF] hover:underline">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Overview</span>
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/history" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                All Questions
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/context" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Resume &amp; JD
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/analytics" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Analytics
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FEFEFF] flex items-center gap-2.5">
              <FolderKanban className="w-7 h-7 text-[#968BFF]" />
              <span>Sessions &amp; AI Recaps</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A9C5]">
              Conversations grouped by Codia Desktop session with AI summaries, follow-up emails, and shareable links.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAppliedQuery(searchInput.trim());
            }}
            className="flex items-center gap-2"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-[#A5A9C5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search sessions..."
                className="rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 pl-9 pr-3 py-2 text-xs font-mono text-[#FEFEFF] placeholder:text-[#A5A9C5]/60 focus:outline-none focus:border-[#968BFF]"
              />
            </div>
            <button
              type="button"
              onClick={loadSessions}
              disabled={loadingList}
              className="p-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] hover:border-[#968BFF] cursor-pointer"
              title="Refresh sessions"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            </button>
          </form>
        </div>

        {errorBanner && (
          <div className="mt-4 rounded-2xl bg-red-500/10 border border-red-500/35 p-4 text-sm text-red-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{errorBanner}</span>
            </div>
            {upgradePrompt && (
              <Link
                href="/dashboard"
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold"
              >
                Upgrade to Pro →
              </Link>
            )}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Session Cards */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-mono text-[#A5A9C5] px-1">
              {total} session{total === 1 ? '' : 's'}
            </div>

            {loadingList && sessions.length === 0 ? (
              <div className="rounded-2xl bg-[#141727]/85 border border-[#968BFF]/20 p-8 text-center text-xs font-mono text-[#A5A9C5]">
                Loading sessions...
              </div>
            ) : sessions.length === 0 ? (
              <div className="rounded-2xl bg-[#141727]/85 border border-dashed border-[#968BFF]/25 p-8 text-center text-sm text-[#A5A9C5]">
                No grouped sessions yet. Questions asked inside a Codia Desktop session appear here automatically.
              </div>
            ) : (
              sessions.map((item) => {
                const isSelected = selectedDetail?.session.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openSession(item.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#968BFF]/15 border-[#968BFF] shadow-lg'
                        : 'bg-[#141727]/85 border-[#968BFF]/20 hover:border-[#968BFF]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#A5A9C5] mb-1.5">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-[#968BFF]" />
                        <span>{item.questionCount} question{item.questionCount === 1 ? '' : 's'}</span>
                      </span>
                      <span>{formatTimestamp(item.lastActivityAt)}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#FEFEFF] line-clamp-2">{item.title}</h3>
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-mono">
                      {item.skill && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                          {item.skill}
                        </span>
                      )}
                      {item.hasSummary && (
                        <span className="px-2 py-0.5 rounded bg-[#968BFF]/15 border border-[#968BFF]/30 text-[#DFD9FF]">
                          AI Recap Ready
                        </span>
                      )}
                      {item.isShared && (
                        <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-sky-300">
                          Shared Link
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Column: Session Detail & Recap */}
          <div className="lg:col-span-7">
            {loadingDetail ? (
              <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-12 flex items-center justify-center gap-2 text-sm font-mono text-[#A5A9C5]">
                <Loader2 className="w-4 h-4 animate-spin text-[#968BFF]" />
                <span>Loading session transcript...</span>
              </div>
            ) : !selectedDetail ? (
              <div className="rounded-3xl bg-[#141727]/85 border border-dashed border-[#968BFF]/25 p-12 text-center text-sm text-[#A5A9C5]">
                Select a session on the left to view its chronological Q&amp;A log, generate an AI Recap &amp; Follow-Up Email, or share a public recap link.
              </div>
            ) : (
              <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6 space-y-6">
                {/* Title + Controls */}
                <div className="pb-4 border-b border-[#968BFF]/20">
                  {editingTitle ? (
                    <form onSubmit={handleSaveTitle} className="flex gap-2">
                      <input
                        type="text"
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        className="flex-1 rounded-xl bg-[#0D0F1B] border border-[#968BFF] px-3 py-1.5 text-sm font-bold text-[#FEFEFF]"
                      />
                      <button
                        type="submit"
                        disabled={savingMeta}
                        className="px-3.5 py-1.5 rounded-xl bg-[#968BFF] text-white text-xs font-mono font-bold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTitle(false)}
                        className="px-3 py-1.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-xs font-mono text-[#A5A9C5] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-extrabold text-[#FEFEFF]">
                          {selectedDetail.session.title}
                        </h2>
                        <p className="mt-1 text-xs font-mono text-[#A5A9C5] inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#968BFF]" />
                          <span>
                            {formatTimestamp(selectedDetail.session.startedAt)} →{' '}
                            {formatTimestamp(selectedDetail.session.lastActivityAt)}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingTitle(true)}
                        className="p-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#A5A9C5] hover:text-[#FEFEFF] cursor-pointer"
                        title="Rename session"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGenerateRecap}
                      disabled={generatingRecap || selectedDetail.items.length === 0}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 hover:brightness-110 disabled:opacity-50 cursor-pointer"
                    >
                      {generatingRecap ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{selectedDetail.session.summaryMarkdown ? 'Regenerate AI Recap' : 'Generate AI Recap & Email'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleShare}
                      disabled={savingMeta}
                      className={`px-3.5 py-2 rounded-xl text-xs font-mono font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                        selectedDetail.session.isShared
                          ? 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                          : 'bg-[#0D0F1B] border-[#968BFF]/30 text-[#DFD9FF]'
                      }`}
                    >
                      {selectedDetail.session.isShared ? (
                        <Globe className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span>{selectedDetail.session.isShared ? 'Public Share ON' : 'Share Recap'}</span>
                    </button>

                    <Link
                      href={`/dashboard/history?sessionId=${encodeURIComponent(selectedDetail.session.id)}`}
                      className="px-3.5 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-xs font-mono text-[#DFD9FF] hover:border-[#968BFF]"
                    >
                      Filter in History →
                    </Link>

                    <button
                      type="button"
                      disabled={deletingSession}
                      onClick={() => handleDeleteSession(false)}
                      className="ml-auto px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-300 hover:bg-red-500/20 inline-flex items-center gap-1 cursor-pointer"
                      title="Delete session grouping (keeps individual Q&A history)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Group</span>
                    </button>
                  </div>

                  {shareUrl && (
                    <div className="mt-3 rounded-xl bg-[#0D0F1B] border border-sky-400/30 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="truncate text-sky-200">{shareUrl}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy('share-link', shareUrl)}
                          className="text-[#DFD9FF] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'share-link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy</span>
                        </button>
                        <Link
                          href={`/recap?token=${encodeURIComponent(selectedDetail.session.shareToken || '')}`}
                          target="_blank"
                          className="text-sky-300 hover:underline inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Summary & Follow-Up Email */}
                {(selectedDetail.session.summaryMarkdown || selectedDetail.session.followUpEmail) && (
                  <div className="space-y-4">
                    {selectedDetail.session.summaryMarkdown && (
                      <div className="rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/25 p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono uppercase tracking-wider text-[#968BFF]">
                            AI Meeting / Interview Summary
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy('summary', selectedDetail.session.summaryMarkdown || '')}
                            className="text-xs font-mono text-[#DFD9FF] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === 'summary' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>Copy</span>
                          </button>
                        </div>
                        <div className="text-sm text-[#FEFEFF] whitespace-pre-wrap leading-relaxed">
                          {selectedDetail.session.summaryMarkdown}
                        </div>
                      </div>
                    )}

                    {selectedDetail.session.followUpEmail && (
                      <div className="rounded-2xl bg-[#0D0F1B] border border-emerald-500/25 p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono uppercase tracking-wider text-emerald-300 inline-flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5" />
                            <span>Suggested Follow-Up Email</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy('email', selectedDetail.session.followUpEmail || '')}
                            className="text-xs font-mono text-[#DFD9FF] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>Copy Draft</span>
                          </button>
                        </div>
                        <div className="text-sm text-[#DFD9FF] whitespace-pre-wrap leading-relaxed">
                          {selectedDetail.session.followUpEmail}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Chronological Q&A Log */}
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#A5A9C5] mb-3">
                    Session Transcript ({selectedDetail.items.length})
                  </h3>
                  <div className="space-y-3">
                    {selectedDetail.items.map((qa, idx) => (
                      <div key={qa.requestId} className="rounded-2xl bg-[#0D0F1B]/80 border border-[#968BFF]/15 p-4">
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#A5A9C5] mb-1.5">
                          <span>#{idx + 1} · {qa.feature} · {qa.provider}</span>
                          <span>{formatTimestamp(qa.createdAt)}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#FEFEFF] whitespace-pre-wrap">
                          {qa.questionText || qa.questionPreview}
                        </p>
                        <p className="mt-2 text-xs sm:text-sm text-[#A5A9C5] whitespace-pre-wrap leading-relaxed">
                          {qa.answerText || qa.answerPreview}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
