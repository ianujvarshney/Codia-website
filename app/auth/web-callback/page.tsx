'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase';

export default function WebAuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const oauthErr = params.get('error_description') || params.get('error');
    if (oauthErr) {
      setErrorMessage(oauthErr);
      setStatus('error');
      return;
    }

    if (!isSupabaseConfigured()) {
      setErrorMessage('Web authentication environment variables are not configured.');
      setStatus('error');
      return;
    }

    const client = getSupabaseBrowserClient();
    if (!client) {
      setErrorMessage('Unable to initialize authentication client.');
      setStatus('error');
      return;
    }

    let cancelled = false;
    async function finalizeWebSession() {
      try {
        const code = params.get('code');
        if (code) {
          const { data: existing } = await client!.auth.getSession();
          if (!existing.session) {
            const { error } = await client!.auth.exchangeCodeForSession(code);
            if (error) {
              throw error;
            }
          }
        }

        const { data, error } = await client!.auth.getSession();
        if (error) {
          throw error;
        }
        if (!data.session) {
          throw new Error('Sign-in session was not established. Please try again.');
        }

        try {
          window.history.replaceState({}, '', '/auth/web-callback');
        } catch (_) {}

        if (cancelled) return;
        setStatus('success');
        window.setTimeout(() => {
          router.replace('/dashboard');
        }, 500);
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to finish sign-in.';
        setErrorMessage(msg);
        setStatus('error');
      }
    }

    finalizeWebSession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl bg-[#141727]/90 border border-[#968BFF]/30 p-8 sm:p-10 text-center shadow-2xl">
          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-6 border ${
              status === 'error'
                ? 'bg-red-500/15 border-red-500/40 text-red-400'
                : status === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-[#968BFF]/15 border-[#968BFF]/40 text-[#968BFF]'
            }`}
          >
            {status === 'error' ? (
              <AlertTriangle className="w-7 h-7" />
            ) : status === 'success' ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <Loader2 className="w-7 h-7 animate-spin" />
            )}
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#FEFEFF]">
            {status === 'error'
              ? 'Sign-In Failed'
              : status === 'success'
              ? 'Signed In Successfully'
              : 'Completing Sign-In...'}
          </h1>

          <p className="mt-3 text-sm text-[#A5A9C5] leading-relaxed">
            {status === 'error'
              ? errorMessage || 'Something went wrong during authentication.'
              : status === 'success'
              ? 'Redirecting you to your Codia Dashboard...'
              : 'Verifying your Codia account session.'}
          </p>

          {status === 'error' && (
            <div className="mt-7 flex justify-center gap-3">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-sm font-semibold hover:brightness-110 transition-all"
              >
                Try Again
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF] text-sm font-semibold hover:border-[#968BFF] transition-all"
              >
                Home
              </Link>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
