'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Check, Clock, Copy, Loader2, Mail, Sparkles } from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { fetchPublicRecap, type PublicRecapSummary } from '@/lib/dashboard-api';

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

export default function PublicRecapSharePage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [recap, setRecap] = useState<PublicRecapSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token')?.trim();
    if (!token) {
      setErrorMessage('Share token is missing from this link.');
      setLoading(false);
      return;
    }

    fetchPublicRecap(token)
      .then((res) => {
        setRecap(res.recap);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setErrorMessage(err instanceof Error ? err.message : 'Shared recap is unavailable.');
        setLoading(false);
      });
  }, []);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1500);
    } catch (_) {}
  }

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl w-full mx-auto">
        {loading ? (
          <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-12 flex items-center justify-center gap-3 text-sm font-mono text-[#A5A9C5]">
            <Loader2 className="w-5 h-5 animate-spin text-[#968BFF]" />
            <span>Loading shared recap...</span>
          </div>
        ) : errorMessage || !recap ? (
          <div className="rounded-3xl bg-[#141727]/85 border border-red-500/30 p-10 text-center">
            <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-extrabold text-[#FEFEFF]">Recap Unavailable</h1>
            <p className="mt-2 text-sm text-[#A5A9C5]">
              {errorMessage || 'This recap link may have been disabled by its owner.'}
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-mono font-bold"
            >
              Visit Codia
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#141727]/85 border border-[#968BFF]/25 p-7 sm:p-9 space-y-6 shadow-2xl">
            <div className="pb-5 border-b border-[#968BFF]/20">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#968BFF]/15 border border-[#968BFF]/30 text-[#968BFF] text-[11px] font-mono mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Shared Codia Session Recap</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FEFEFF]">{recap.title}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-mono text-[#A5A9C5]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#968BFF]" />
                  <span>{formatTimestamp(recap.startedAt)} → {formatTimestamp(recap.lastActivityAt)}</span>
                </span>
                <span>· {recap.questionCount} question{recap.questionCount === 1 ? '' : 's'}</span>
                {recap.skill && <span className="text-emerald-300">· {recap.skill}</span>}
              </div>
            </div>

            {recap.summaryMarkdown ? (
              <section className="rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/20 p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#968BFF]">Summary Notes</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('summary', recap.summaryMarkdown || '')}
                    className="text-xs font-mono text-[#DFD9FF] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'summary' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy</span>
                  </button>
                </div>
                <div className="text-sm text-[#FEFEFF] whitespace-pre-wrap leading-relaxed">
                  {recap.summaryMarkdown}
                </div>
              </section>
            ) : (
              <div className="rounded-2xl bg-[#0D0F1B] border border-dashed border-[#968BFF]/20 p-6 text-center text-sm text-[#A5A9C5]">
                An AI summary has not been generated for this shared session yet.
              </div>
            )}

            {recap.followUpEmail && (
              <section className="rounded-2xl bg-[#0D0F1B] border border-emerald-500/25 p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-300 inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>Follow-Up Email</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', recap.followUpEmail || '')}
                    className="text-xs font-mono text-[#DFD9FF] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy</span>
                  </button>
                </div>
                <div className="text-sm text-[#DFD9FF] whitespace-pre-wrap leading-relaxed">
                  {recap.followUpEmail}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
