'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Database,
  Download,
  FileText,
  Filter,
  Loader2,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { useWebSession } from '@/hooks/useWebSession';
import {
  clearAllHistoryItems,
  DashboardApiError,
  deleteHistoryItem,
  fetchDashboardOverview,
  fetchHistoryItemDetail,
  fetchHistoryList,
  formatBytes,
  type HistoryItemSummary,
  type HistorySortBy,
  type HistorySortOrder,
  type StorageSummary,
  toggleHistoryItemStar,
} from '@/lib/dashboard-api';

const FEATURE_OPTIONS = [
  { key: 'managed_chat', label: 'AI Chat' },
  { key: 'screenshot_ocr', label: 'Screenshot OCR' },
  { key: 'live_transcription', label: 'Live Mic' },
  { key: 'meeting_recap', label: 'Meeting Recap' },
] as const;

const FEATURE_BADGE_MAP: Record<string, string> = {
  managed_chat: 'AI Chat',
  screenshot_ocr: 'Screenshot OCR',
  live_transcription: 'Live Mic',
  meeting_recap: 'Meeting Recap',
};

const DATE_PRESETS = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: 'custom', label: 'Custom Range' },
] as const;

type DatePreset = (typeof DATE_PRESETS)[number]['key'];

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
    second: '2-digit',
  });
}

function getDateRangeForPreset(preset: DatePreset, customFrom: string, customTo: string): { from?: string; to?: string } {
  const now = new Date();
  if (preset === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    return { from: start.toISOString(), to: now.toISOString() };
  }
  if (preset === '7d') {
    return { from: new Date(now.getTime() - 7 * 86_400_000).toISOString(), to: now.toISOString() };
  }
  if (preset === '30d') {
    return { from: new Date(now.getTime() - 30 * 86_400_000).toISOString(), to: now.toISOString() };
  }
  if (preset === 'custom') {
    const fromIso = customFrom ? new Date(`${customFrom}T00:00:00`).toISOString() : undefined;
    const toIso = customTo ? new Date(`${customTo}T23:59:59.999`).toISOString() : undefined;
    return { from: fromIso, to: toIso };
  }
  return {};
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export default function DashboardHistoryPage() {
  const router = useRouter();
  const { configured, loading: authLoading, session, accessToken, signOut } = useWebSession();

  // Filters & sorting
  const [searchInput, setSearchInput] = useState<string>('');
  const [appliedQuery, setAppliedQuery] = useState<string>('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [providerFilter, setProviderFilter] = useState<'gemini' | 'claude' | ''>('');
  const [skillFilter, setSkillFilter] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('skill')?.trim().toLowerCase() || '';
  });
  const [sessionIdFilter, setSessionIdFilter] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('sessionId')?.trim() || '';
  });
  const [starredOnly, setStarredOnly] = useState<boolean>(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customFrom, setCustomFrom] = useState<string>('');
  const [customTo, setCustomTo] = useState<string>('');
  const [sortBy, setSortBy] = useState<HistorySortBy>('created_at');
  const [sortOrder, setSortOrder] = useState<HistorySortOrder>('desc');
  const [pageSize] = useState<number>(20);
  const [offset, setOffset] = useState<number>(0);

  // Data state
  const [items, setItems] = useState<HistoryItemSummary[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [storage, setStorage] = useState<StorageSummary | null>(null);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Detail drawer & actions state
  const [selectedItem, setSelectedItem] = useState<HistoryItemSummary | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);
  const [clearingAll, setClearingAll] = useState<boolean>(false);
  const [confirmClearAll, setConfirmClearAll] = useState<boolean>(false);
  const [exportingFormat, setExportingFormat] = useState<'md' | 'txt' | null>(null);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (appliedQuery) count += 1;
    if (selectedFeatures.length > 0) count += 1;
    if (providerFilter) count += 1;
    if (skillFilter.trim()) count += 1;
    if (sessionIdFilter.trim()) count += 1;
    if (starredOnly) count += 1;
    if (datePreset !== 'all') count += 1;
    return count;
  }, [appliedQuery, selectedFeatures, providerFilter, skillFilter, sessionIdFilter, starredOnly, datePreset]);

  const loadStorageHeader = useCallback(async () => {
    if (!accessToken) return;
    try {
      const overview = await fetchDashboardOverview(accessToken);
      setStorage(overview.storage);
    } catch (_) {}
  }, [accessToken]);

  const loadHistory = useCallback(async () => {
    if (!accessToken) return;
    setLoadingList(true);
    setErrorBanner(null);

    try {
      const range = getDateRangeForPreset(datePreset, customFrom, customTo);
      const res = await fetchHistoryList(accessToken, {
        q: appliedQuery,
        feature: selectedFeatures,
        provider: providerFilter,
        skill: skillFilter,
        sessionId: sessionIdFilter,
        starred: starredOnly ? true : null,
        from: range.from,
        to: range.to,
        sortBy,
        sortOrder,
        limit: pageSize,
        offset,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err: unknown) {
      if (err instanceof DashboardApiError && (err.status === 401 || err.code === 'SESSION_EXPIRED')) {
        await signOut();
        router.replace('/login');
        return;
      }
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load question history.');
    } finally {
      setLoadingList(false);
    }
  }, [
    accessToken,
    appliedQuery,
    selectedFeatures,
    providerFilter,
    skillFilter,
    sessionIdFilter,
    starredOnly,
    datePreset,
    customFrom,
    customTo,
    sortBy,
    sortOrder,
    pageSize,
    offset,
    router,
    signOut,
  ]);

  const openDetailDrawer = useCallback(async (summary: HistoryItemSummary | string) => {
    if (!accessToken) return;
    const reqId = typeof summary === 'string' ? summary : summary.requestId;
    if (typeof summary !== 'string') {
      setSelectedItem(summary);
    }
    setLoadingDetail(true);
    try {
      const res = await fetchHistoryItemDetail(accessToken, reqId);
      setSelectedItem(res.item);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not load full question detail.');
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
    loadStorageHeader();
  }, [authLoading, configured, session, router, loadStorageHeader]);

  useEffect(() => {
    if (authLoading || !session) return;
    loadHistory();
  }, [authLoading, session, loadHistory]);

  // Open detail drawer automatically if navigated from /dashboard with ?requestId=...
  useEffect(() => {
    if (!accessToken || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const reqId = params.get('requestId');
    if (reqId) {
      openDetailDrawer(reqId);
    }
  }, [accessToken, openDetailDrawer]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOffset(0);
    setAppliedQuery(searchInput.trim());
  }

  function handleToggleFeature(key: string) {
    setOffset(0);
    setSelectedFeatures((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  function handleResetFilters() {
    setSearchInput('');
    setAppliedQuery('');
    setSelectedFeatures([]);
    setProviderFilter('');
    setSkillFilter('');
    setSessionIdFilter('');
    setStarredOnly(false);
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
    setSortBy('created_at');
    setSortOrder('desc');
    setOffset(0);
  }

  async function handleCopyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1500);
    } catch (_) {}
  }

  async function handleToggleStar(item: HistoryItemSummary, e?: React.MouseEvent) {
    if (e) e.stopPropagation();
    if (!accessToken) return;
    setBusyRequestId(item.requestId);
    try {
      const nextStar = !item.isStarred;
      const res = await toggleHistoryItemStar(accessToken, item.requestId, nextStar);
      setItems((prev) =>
        prev.map((row) => (row.requestId === item.requestId ? { ...row, isStarred: res.item.isStarred } : row))
      );
      if (selectedItem?.requestId === item.requestId) {
        setSelectedItem(res.item);
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not update bookmark.');
    } finally {
      setBusyRequestId(null);
    }
  }

  async function handleDeleteSingle(requestId: string, e?: React.MouseEvent) {
    if (e) e.stopPropagation();
    if (!accessToken) return;
    setBusyRequestId(requestId);
    try {
      const res = await deleteHistoryItem(accessToken, requestId);
      setStorage(res.storage);
      setItems((prev) => prev.filter((row) => row.requestId !== requestId));
      setTotal((prev) => Math.max(0, prev - 1));
      if (selectedItem?.requestId === requestId) {
        setSelectedItem(null);
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete question.');
    } finally {
      setBusyRequestId(null);
    }
  }

  async function handleClearAll() {
    if (!accessToken) return;
    setClearingAll(true);
    try {
      const res = await clearAllHistoryItems(accessToken);
      setStorage(res.storage);
      setItems([]);
      setTotal(0);
      setSelectedItem(null);
      setConfirmClearAll(false);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to clear history.');
    } finally {
      setClearingAll(false);
    }
  }

  async function resolveFullItemsForExport(baseList: HistoryItemSummary[]): Promise<HistoryItemSummary[]> {
    if (!accessToken) return baseList;
    const detailed = await Promise.all(
      baseList.map(async (item) => {
        if (item.questionText && item.answerText) return item;
        try {
          const res = await fetchHistoryItemDetail(accessToken, item.requestId);
          return res.item;
        } catch (_) {
          return item;
        }
      })
    );
    return detailed;
  }

  async function handleExport(format: 'md' | 'txt') {
    if (items.length === 0) return;
    setExportingFormat(format);
    try {
      const fullItems = await resolveFullItemsForExport(items);
      const stamp = new Date().toISOString().slice(0, 10);

      if (format === 'md') {
        const lines = [
          `# Codia AI Questions History (${stamp})`,
          '',
          `Exported ${fullItems.length} item(s).`,
          '',
          ...fullItems.flatMap((it, idx) => [
            `## ${idx + 1}. ${it.questionText || it.questionPreview}`,
            `- **Timestamp:** ${formatTimestamp(it.createdAt)}`,
            `- **Mode:** ${FEATURE_BADGE_MAP[it.feature] || it.feature} · **Provider:** ${it.provider}${it.skill ? ` · **Skill:** ${it.skill}` : ''}`,
            `- **Starred:** ${it.isStarred ? 'Yes' : 'No'}`,
            '',
            it.answerText || it.answerPreview || '',
            '',
            '---',
            '',
          ]),
        ];
        triggerFileDownload(`codia-history-${stamp}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
      } else {
        const lines = fullItems.flatMap((it, idx) => [
          `[${idx + 1}] ${formatTimestamp(it.createdAt)} | ${FEATURE_BADGE_MAP[it.feature] || it.feature} | ${it.provider}${it.skill ? ` | ${it.skill}` : ''}`,
          `Q: ${it.questionText || it.questionPreview}`,
          `A: ${it.answerText || it.answerPreview || ''}`,
          '============================================================',
          '',
        ]);
        triggerFileDownload(`codia-history-${stamp}.txt`, lines.join('\n'), 'text/plain;charset=utf-8');
      }
    } finally {
      setExportingFormat(null);
    }
  }

  if (authLoading || (!session && configured)) {
    return (
      <div className="min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
        <SiteNavbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading your history...</span>
          </div>
        </main>
      </div>
    );
  }

  const storagePct = storage ? Math.min(100, Math.round(storage.percentUsed)) : 0;
  const currentPage = Math.floor(offset / pageSize) + 1;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <div className="print:hidden">
        <SiteNavbar />
      </div>

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
        {/* Top Bar */}
        <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-6 sm:p-7 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5 print:border-none print:bg-transparent">
          <div>
            <div className="flex items-center gap-3 mb-2 print:hidden">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#968BFF] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Overview</span>
              </Link>
              <span className="text-[#A5A9C5]/40">·</span>
              <Link href="/dashboard/sessions" className="text-xs font-mono text-[#DFD9FF] hover:text-[#968BFF]">
                Sessions &amp; Recaps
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
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FEFEFF]">
              Questions & Activity History
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A9C5]">
              Filter by feature, skill, provider, bookmark, or date range — with exact timestamps and memory tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {storage && (
              <div className="px-3.5 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-xs font-mono flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-[#968BFF]" />
                <span>
                  {formatBytes(storage.usedBytes)} / {formatBytes(storage.effectiveLimitBytes)} ({storagePct}%)
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleExport('md')}
              disabled={items.length === 0 || exportingFormat !== null}
              className="px-3.5 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              {exportingFormat === 'md' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5 text-[#968BFF]" />}
              <span>Export .MD</span>
            </button>

            <button
              type="button"
              onClick={() => handleExport('txt')}
              disabled={items.length === 0 || exportingFormat !== null}
              className="px-3.5 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              {exportingFormat === 'txt' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5 text-[#968BFF]" />}
              <span>Export .TXT</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              disabled={items.length === 0}
              className="px-3.5 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono font-semibold text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Print / PDF</span>
            </button>

            {total > 0 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono font-semibold text-red-300 hover:bg-red-500/20 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        {/* Confirm Clear All Banner */}
        {confirmClearAll && (
          <div className="mt-4 rounded-2xl bg-red-500/15 border border-red-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="text-xs sm:text-sm text-red-200">
              Permanently delete all saved Q&A items and reset used memory to 0 B? (Used question credits remain tracked.)
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="px-3.5 py-1.5 rounded-lg bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono text-[#DFD9FF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={clearingAll}
                onClick={handleClearAll}
                className="px-3.5 py-1.5 rounded-lg bg-red-500 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {clearingAll && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Yes, Delete All</span>
              </button>
            </div>
          </div>
        )}

        {errorBanner && (
          <div className="mt-4 rounded-2xl bg-red-500/10 border border-red-500/35 p-4 text-sm text-red-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Multi-Filter & Sorting Panel */}
        <section className="mt-6 rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-5 sm:p-6 space-y-4 print:hidden">
          <div className="flex flex-col lg:flex-row gap-3">
            <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#A5A9C5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search questions, answers, or skills..."
                  className="w-full rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 pl-10 pr-4 py-2.5 text-sm text-[#FEFEFF] placeholder:text-[#A5A9C5]/60 focus:outline-none focus:border-[#968BFF]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold hover:brightness-110 cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Sort Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A5A9C5] px-2">
                <ArrowDownUp className="w-3.5 h-3.5 text-[#968BFF]" />
                <span>Sort:</span>
              </div>
              <select
                value={sortBy}
                onChange={(e) => {
                  setOffset(0);
                  setSortBy(e.target.value as HistorySortBy);
                }}
                aria-label="Sort field"
                className="rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 px-3 py-2 text-xs font-mono text-[#FEFEFF] focus:outline-none focus:border-[#968BFF]"
              >
                <option value="created_at">Timestamp</option>
                <option value="is_starred">Starred Status</option>
                <option value="feature_key">Mode / Feature</option>
                <option value="content_bytes">Memory Size (Bytes)</option>
                <option value="latency_ms">Response Time (ms)</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setOffset(0);
                  setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
                }}
                className="px-3 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-xs font-mono text-[#DFD9FF] hover:border-[#968BFF] cursor-pointer"
              >
                {sortOrder === 'desc' ? 'Newest / High ↓' : 'Oldest / Low ↑'}
              </button>
              <button
                type="button"
                onClick={loadHistory}
                disabled={loadingList}
                className="p-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] hover:border-[#968BFF] cursor-pointer"
                title="Refresh list"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Filter Chips & Dropdowns */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#968BFF]/15">
            <span className="inline-flex items-center gap-1 text-xs font-mono text-[#A5A9C5] mr-1">
              <Filter className="w-3.5 h-3.5 text-[#968BFF]" />
              <span>Filters:</span>
            </span>

            {FEATURE_OPTIONS.map((opt) => {
              const active = selectedFeatures.includes(opt.key);
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleToggleFeature(opt.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#968BFF]/25 border-[#968BFF] text-[#FEFEFF] font-semibold'
                      : 'bg-[#0D0F1B] border-[#968BFF]/20 text-[#A5A9C5] hover:border-[#968BFF]/50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setOffset(0);
                setStarredOnly((prev) => !prev);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                starredOnly
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                  : 'bg-[#0D0F1B] border-[#968BFF]/20 text-[#A5A9C5] hover:border-amber-400/50'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${starredOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>Starred Only</span>
            </button>

            <select
              value={providerFilter}
              onChange={(e) => {
                setOffset(0);
                setProviderFilter(e.target.value as 'gemini' | 'claude' | '');
              }}
              aria-label="Provider filter"
              className="rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20 px-3 py-1.5 text-xs font-mono text-[#DFD9FF] focus:outline-none focus:border-[#968BFF]"
            >
              <option value="">All Models</option>
              <option value="gemini">Gemini</option>
              <option value="claude">Claude</option>
            </select>

            <input
              type="text"
              value={skillFilter}
              onChange={(e) => {
                setOffset(0);
                setSkillFilter(e.target.value);
              }}
              placeholder="Skill (e.g. react)"
              className="w-36 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20 px-3 py-1.5 text-xs font-mono text-[#FEFEFF] placeholder:text-[#A5A9C5]/50 focus:outline-none focus:border-[#968BFF]"
            />

            <div className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#968BFF]" />
              <select
                value={datePreset}
                onChange={(e) => {
                  setOffset(0);
                  setDatePreset(e.target.value as DatePreset);
                }}
                aria-label="Date range filter"
                className="rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20 px-3 py-1.5 text-xs font-mono text-[#DFD9FF] focus:outline-none focus:border-[#968BFF]"
              >
                {DATE_PRESETS.map((preset) => (
                  <option key={preset.key} value={preset.key}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            {datePreset === 'custom' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => {
                    setOffset(0);
                    setCustomFrom(e.target.value);
                  }}
                  aria-label="From date"
                  className="rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20 px-2.5 py-1.5 text-xs font-mono text-[#FEFEFF]"
                />
                <span className="text-xs text-[#A5A9C5]">to</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => {
                    setOffset(0);
                    setCustomTo(e.target.value);
                  }}
                  aria-label="To date"
                  className="rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20 px-2.5 py-1.5 text-xs font-mono text-[#FEFEFF]"
                />
              </div>
            )}

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-auto px-3 py-1.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset ({activeFilterCount})</span>
              </button>
            )}
          </div>
        </section>

        {/* Results Count Bar */}
        <div className="mt-5 flex items-center justify-between text-xs font-mono text-[#A5A9C5] px-1">
          <span>
            Showing {items.length} of {total} matching question{total === 1 ? '' : 's'}
          </span>
          <span>
            Page {currentPage} / {totalPages}
          </span>
        </div>

        {/* History List */}
        <div className="mt-3 space-y-3">
          {loadingList && items.length === 0 ? (
            <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/20 p-12 text-center text-sm font-mono text-[#A5A9C5] flex items-center justify-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
              <span>Loading history items...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl bg-[#141727]/85 border border-dashed border-[#968BFF]/25 p-12 text-center">
              <p className="text-base font-semibold text-[#FEFEFF]">No matching questions found</p>
              <p className="mt-1 text-sm text-[#A5A9C5]">
                {activeFilterCount > 0
                  ? 'Try clearing or widening one of your active filters.'
                  : 'Ask questions in Codia Desktop while history saving is active to build your archive.'}
              </p>
            </div>
          ) : (
            items.map((item) => {
              const isBusy = busyRequestId === item.requestId;
              return (
                <article
                  key={item.requestId}
                  onClick={() => openDetailDrawer(item)}
                  className="rounded-2xl bg-[#141727]/85 border border-[#968BFF]/20 hover:border-[#968BFF]/60 p-5 transition-all cursor-pointer shadow-lg"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#968BFF]/15 border border-[#968BFF]/30 text-[#DFD9FF] font-semibold">
                        {FEATURE_BADGE_MAP[item.feature] || item.feature}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#0D0F1B] border border-[#968BFF]/15 text-[#A5A9C5] uppercase">
                        {item.provider}
                      </span>
                      {item.skill && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                          {item.skill}
                        </span>
                      )}
                      <span className="text-[#A5A9C5]">
                        {formatBytes(item.contentBytes)} · {item.latencyMs}ms
                      </span>
                    </div>

                    <div className="flex items-center gap-2 print:hidden">
                      <span className="text-[11px] font-mono text-[#A5A9C5] inline-flex items-center gap-1 mr-1">
                        <Clock className="w-3 h-3 text-[#968BFF]" />
                        <span>{formatTimestamp(item.createdAt)}</span>
                      </span>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={(e) => handleToggleStar(item, e)}
                        title={item.isStarred ? 'Remove star' : 'Star question'}
                        className="p-1.5 rounded-lg bg-[#0D0F1B] border border-[#968BFF]/20 hover:border-amber-400/60 transition-colors cursor-pointer"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            item.isStarred ? 'fill-amber-400 text-amber-400' : 'text-[#A5A9C5]'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyText(item.requestId, item.answerText || item.answerPreview || '');
                        }}
                        title="Copy answer"
                        className="p-1.5 rounded-lg bg-[#0D0F1B] border border-[#968BFF]/20 hover:border-[#968BFF] text-[#A5A9C5] hover:text-[#FEFEFF] transition-colors cursor-pointer"
                      >
                        {copiedId === item.requestId ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={(e) => handleDeleteSingle(item.requestId, e)}
                        title="Delete question and reclaim storage"
                        className="p-1.5 rounded-lg bg-[#0D0F1B] border border-red-500/25 hover:border-red-500 text-red-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[#FEFEFF] line-clamp-2">
                    {item.questionPreview}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#A5A9C5] line-clamp-2 leading-relaxed">
                    {item.answerPreview}
                  </p>
                </article>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {total > pageSize && (
          <div className="mt-6 flex items-center justify-between print:hidden">
            <button
              type="button"
              disabled={offset === 0 || loadingList}
              onClick={() => setOffset((prev) => Math.max(0, prev - pageSize))}
              className="px-4 py-2 rounded-xl bg-[#141727] border border-[#968BFF]/25 text-xs font-mono text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs font-mono text-[#A5A9C5]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={offset + pageSize >= total || loadingList}
              onClick={() => setOffset((prev) => prev + pageSize)}
              className="px-4 py-2 rounded-xl bg-[#141727] border border-[#968BFF]/25 text-xs font-mono text-[#DFD9FF] hover:border-[#968BFF] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      {/* Slide-Over Full Q&A Detail Drawer */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end print:hidden"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-2xl h-full bg-[#141727] border-l border-[#968BFF]/30 p-6 sm:p-8 overflow-y-auto shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#968BFF]/20">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono mb-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#968BFF]/20 border border-[#968BFF]/35 text-[#DFD9FF]">
                    {FEATURE_BADGE_MAP[selectedItem.feature] || selectedItem.feature}
                  </span>
                  <span className="text-[#A5A9C5]">{selectedItem.model}</span>
                  {selectedItem.skill && <span className="text-emerald-300">· {selectedItem.skill}</span>}
                </div>
                <p className="text-xs font-mono text-[#A5A9C5]">
                  {formatTimestamp(selectedItem.createdAt)} · {formatBytes(selectedItem.contentBytes)} ·{' '}
                  {selectedItem.inputTokens} in / {selectedItem.outputTokens} out tokens · {selectedItem.latencyMs}ms
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#A5A9C5] hover:text-[#FEFEFF] cursor-pointer"
                aria-label="Close detail view"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingDetail && !selectedItem.answerText ? (
              <div className="flex-1 flex items-center justify-center gap-2 text-sm font-mono text-[#A5A9C5]">
                <Loader2 className="w-4 h-4 animate-spin text-[#968BFF]" />
                <span>Loading full Q&amp;A...</span>
              </div>
            ) : (
              <div className="flex-1 py-5 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#968BFF]">
                      Question Asked
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          `q-${selectedItem.requestId}`,
                          selectedItem.questionText || selectedItem.questionPreview
                        )
                      }
                      className="text-xs font-mono text-[#DFD9FF] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === `q-${selectedItem.requestId}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy Question</span>
                    </button>
                  </div>
                  <div className="rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/20 p-4 text-sm text-[#FEFEFF] whitespace-pre-wrap leading-relaxed">
                    {selectedItem.questionText || selectedItem.questionPreview}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-emerald-300">
                      Codia AI Response
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          `a-${selectedItem.requestId}`,
                          selectedItem.answerText || selectedItem.answerPreview
                        )
                      }
                      className="text-xs font-mono text-[#DFD9FF] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === `a-${selectedItem.requestId}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy Answer</span>
                    </button>
                  </div>
                  <div className="rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/20 p-4 text-sm text-[#DFD9FF] whitespace-pre-wrap leading-relaxed">
                    {selectedItem.answerText || selectedItem.answerPreview}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#968BFF]/20 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={busyRequestId === selectedItem.requestId}
                onClick={() => handleToggleStar(selectedItem)}
                className="px-4 py-2 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-xs font-mono text-[#DFD9FF] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    selectedItem.isStarred ? 'fill-amber-400 text-amber-400' : 'text-[#A5A9C5]'
                  }`}
                />
                <span>{selectedItem.isStarred ? 'Starred' : 'Bookmark / Star'}</span>
              </button>

              <button
                type="button"
                disabled={busyRequestId === selectedItem.requestId}
                onClick={() => handleDeleteSingle(selectedItem.requestId)}
                className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono text-red-300 hover:bg-red-500/20 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete &amp; Free {formatBytes(selectedItem.contentBytes)}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
