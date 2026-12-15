'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Github, ShieldCheck, Sparkles, AlertTriangle, Loader2, ArrowRight } from 'lucide-react';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import { signInWithOAuthProvider } from '@/lib/supabase';
import { useWebSession } from '@/hooks/useWebSession';

export default function LoginPage() {
  const router = useRouter();
  const { configured, loading, session } = useWebSession();
  const [submittingProvider, setSubmittingProvider] = useState<'github' | 'google' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session) {
      router.replace('/dashboard');
    }
  }, [loading, session, router]);

  async function handleOAuthLogin(provider: 'github' | 'google') {
    setErrorMessage(null);
    setSubmittingProvider(provider);
    const result = await signInWithOAuthProvider(provider);
    if (result.error) {
      setErrorMessage(result.error);
      setSubmittingProvider(null);
    }
  }

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col">
      <SiteNavbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl bg-[#141727]/90 border border-[#968BFF]/25 p-8 sm:p-10 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#968BFF]/10 border border-[#968BFF]/25 text-[#968BFF] text-xs font-mono mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Codia Web Account</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FEFEFF]">
            Sign in to your Dashboard
          </h1>
          <p className="mt-2.5 text-sm text-[#A5A9C5] leading-relaxed">
            Use the same GitHub or Google account as your Codia desktop app to check question history,
            remaining credits, memory limits, and billing.
          </p>

          {!configured && !loading && (
            <div className="mt-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-left text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-300">Environment configuration required</p>
                <p className="mt-1 text-amber-200/80">
                  Set <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{' '}
                  <code className="font-mono">NEXT_PUBLIC_CODIA_BACKEND_URL</code> in{' '}
                  <code className="font-mono">.env.local</code> or Vercel project settings.
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="mt-5 rounded-2xl bg-red-500/10 border border-red-500/35 p-3.5 text-xs text-red-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              disabled={!configured || loading || submittingProvider !== null}
              onClick={() => handleOAuthLogin('google')}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-[0_4px_20px_-2px_rgba(150,139,255,0.45)] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {submittingProvider === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span className="font-bold text-base leading-none">G</span>
              )}
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              disabled={!configured || loading || submittingProvider !== null}
              onClick={() => handleOAuthLogin('github')}
              className="w-full py-3.5 px-5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/30 text-[#FEFEFF] hover:border-[#968BFF] font-semibold text-sm flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {submittingProvider === 'github' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Github className="w-4 h-4" />
              )}
              <span>Continue with GitHub</span>
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-[#968BFF]/15 flex items-center justify-between text-xs text-[#A5A9C5]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>PKCE OAuth secured</span>
            </span>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 text-[#968BFF] hover:underline font-mono"
            >
              <span>View Plans</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
