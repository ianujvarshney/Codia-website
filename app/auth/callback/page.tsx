'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';

const ALLOWED_OAUTH_QUERY_KEYS = ['code', 'state', 'error', 'error_description', 'error_code'] as const;

export default function OAuthCallbackPage() {
  const [deepLinkUrl, setDeepLinkUrl] = useState<string>('codia://auth/callback');
  const [authError, setAuthError] = useState<string | null>(null);
  const [handoffState, setHandoffState] = useState<'launching' | 'ready' | 'error'>('launching');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const incoming = new URLSearchParams(window.location.search);
    const forwarded = new URLSearchParams();
    for (const key of ALLOWED_OAUTH_QUERY_KEYS) {
      const value = incoming.get(key);
      if (typeof value === 'string' && value.trim().length > 0) {
        forwarded.set(key, value.trim());
      }
    }

    const queryStr = forwarded.toString();
    const target = queryStr ? `codia://auth/callback?${queryStr}` : 'codia://auth/callback';
    setDeepLinkUrl(target);

    // Strip authorization code / OAuth parameters from browser history immediately
    try {
      window.history.replaceState({}, '', '/auth/callback');
    } catch (_) {}

    const errDesc = forwarded.get('error_description') || forwarded.get('error');
    if (errDesc) {
      setAuthError(errDesc);
      setHandoffState('error');
    }

    if (forwarded.has('code') || forwarded.has('error')) {
      window.location.assign(target);
    }

    const timer = window.setTimeout(() => {
      if (!errDesc) {
        setHandoffState('ready');
      }
      try {
        window.close();
      } catch (_) {}
    }, 1200);

    return () => window.clearTimeout(timer);
  }, []);

  const isError = handoffState === 'error';

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-lg w-full rounded-3xl bg-[#141727]/90 border border-[#968BFF]/30 p-8 sm:p-10 text-center shadow-2xl">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-6 border ${
              isError
                ? 'bg-red-500/15 border-red-500/40 text-red-400'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
            }`}
          >
            {isError ? <AlertTriangle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
          </div>

          <span
            className={`text-xs font-mono uppercase tracking-wider block mb-2 ${
              isError ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {isError ? 'Authentication Cancelled' : 'Sign-In Complete'}
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FEFEFF] tracking-tight">
            {isError
              ? 'Could Not Complete Sign-In'
              : handoffState === 'ready'
              ? 'You Can Close This Tab'
              : 'Returning to Codia...'}
          </h1>

          <p className="mt-4 text-sm text-[#A5A9C5] leading-relaxed">
            {isError
              ? authError || 'Authentication failed or was cancelled. Return to the Codia app and try again.'
              : handoffState === 'ready'
              ? 'Your Codia session has been verified. If the desktop app did not focus automatically, click Open Codia App below or close this tab.'
              : 'Handing off your verified sign-in to the Codia desktop app...'}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={deepLinkUrl}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all"
            >
              <span>Open Codia App</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] hover:border-[#968BFF] text-sm font-semibold inline-flex items-center justify-center transition-all"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
