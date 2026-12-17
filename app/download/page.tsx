'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { SiteNavbar } from '@/components/home/SiteNavbar';
import { SiteFooter } from '@/components/home/SiteFooter';
import {
  Download,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Apple,
  Monitor,
  Terminal,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Github,
  Clock,
  Info,
} from 'lucide-react';

type SupportedOS = 'windows' | 'mac-arm' | 'mac-intel';

interface OSInfo {
  name: string;
  label: string;
  targetFormat: string;
  arch: string;
  primaryShortcut: string;
  releaseAvailable: boolean;
  downloadUrl?: string;
  versionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WINDOWS_INSTALLER_URL =
  (process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL || '').trim() ||
  'https://github.com/ianujvarshney/Codia/releases/download/v1.0.0/Codia-Setup-1.0.0.exe';

const CODIA_REPO_URL = 'https://github.com/ianujvarshney/Codia';

const OS_DATA: Record<SupportedOS, OSInfo> = {
  windows: {
    name: 'Windows',
    label: 'Windows 10 / 11 (64-bit)',
    targetFormat: 'NSIS Installer (.exe)',
    arch: 'x86_64',
    primaryShortcut: 'Ctrl + Space',
    releaseAvailable: true,
    downloadUrl: WINDOWS_INSTALLER_URL,
    versionLabel: 'v1.0.0 Available',
    icon: Monitor,
  },
  'mac-arm': {
    name: 'macOS (Apple Silicon)',
    label: 'macOS 12.0+ (M1 / M2 / M3 / M4)',
    targetFormat: 'Apple Disk Image (.dmg)',
    arch: 'arm64',
    primaryShortcut: 'Cmd + Space',
    releaseAvailable: false,
    versionLabel: 'Coming Soon',
    icon: Apple,
  },
  'mac-intel': {
    name: 'macOS (Intel)',
    label: 'macOS 12.0+ (Intel x86_64)',
    targetFormat: 'Apple Disk Image (.dmg)',
    arch: 'x86_64',
    primaryShortcut: 'Cmd + Space',
    releaseAvailable: false,
    versionLabel: 'Coming Soon',
    icon: Apple,
  },
};

export default function DownloadPage() {
  const [selectedOs, setSelectedOs] = useState<SupportedOS>('windows');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = window.navigator.userAgent.toLowerCase();
      if (userAgent.includes('mac')) {
        setSelectedOs('mac-arm');
      } else {
        setSelectedOs('windows');
      }
    }
  }, []);

  const activeOsInfo = OS_DATA[selectedOs];
  const IconComp = activeOsInfo.icon;

  return (
    <div className="relative min-h-screen bg-[#0D0F1B] text-[#FEFEFF] flex flex-col transition-colors duration-300">
      <SiteNavbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-20">
        {/* Ambient Top Glow */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-tr from-[#968BFF]/20 via-[#5F84FF]/15 to-transparent blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with Homepage-Grade Staggered Entrance Animations */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#141727] border border-[#968BFF]/30 p-2.5 shadow-xl flex items-center justify-center"
            >
              <Image
                src="/logo.png"
                alt="Codia Logo"
                width={56}
                height={56}
                className="w-full h-full object-contain"
                priority
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141727] border border-[#968BFF]/25 text-xs font-mono text-[#968BFF] uppercase tracking-wider mb-4 shadow-sm font-semibold"
            >
              <span className={`w-2 h-2 rounded-full animate-pulse ${activeOsInfo.releaseAvailable ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              {activeOsInfo.releaseAvailable ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>
                {activeOsInfo.releaseAvailable
                  ? 'Official v1.0.0 Windows Installer Live'
                  : 'macOS Binary Packaging In Progress'}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-5xl font-extrabold text-[#FEFEFF] tracking-tight leading-[1.15]"
            >
              Download Codia for{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FEFEFF] via-[#968BFF] to-[#5F84FF]">
                {activeOsInfo.name}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 text-base sm:text-lg text-[#A5A9C5] leading-relaxed max-w-xl mx-auto"
            >
              {activeOsInfo.releaseAvailable
                ? 'Install Codia on Windows 10/11 in seconds. Sign in with your GitHub or Google account inside the app to get 5 free trial questions and sync with your web dashboard.'
                : 'Pre-built macOS .dmg binaries are currently undergoing notarization and packaging. Clone and run the Electron client locally today.'}
            </motion.p>

            {/* Quick Pills */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex flex-wrap items-center justify-center gap-2"
            >
              {['Native Electron 28', 'Windows 10/11 & macOS 12+', 'Node.js 18+ Local Build', 'Zero Cloud Telemetry'].map((tag) => (
                <span
                  key={tag}
                  className="px-3.5 py-1 rounded-full text-xs font-mono bg-[#141727]/80 border border-[#968BFF]/20 text-[#DFD9FF] shadow-sm"
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>

          {/* OS Selector Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8"
          >
            <span className="text-xs text-[#A5A9C5] block mb-2 font-semibold text-center font-mono uppercase tracking-wider">
              Select platform architecture:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(Object.keys(OS_DATA) as SupportedOS[]).map((osKey) => {
                const info = OS_DATA[osKey];
                const isSelected = selectedOs === osKey;
                const TabIcon = info.icon;

                return (
                  <button
                    key={osKey}
                    type="button"
                    onClick={() => setSelectedOs(osKey)}
                    className={`p-3.5 rounded-2xl text-xs font-semibold transition-all flex items-center justify-center gap-2 border cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white shadow-[0_4px_20px_-2px_rgba(150,139,255,0.45)] border-transparent font-bold scale-[1.02]'
                        : 'bg-[#141727] border-[#968BFF]/20 text-[#A5A9C5] hover:text-[#FEFEFF] hover:border-[#968BFF]/50 shadow-sm'
                    }`}
                  >
                    <TabIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{info.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Download Action Card with Scroll Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="p-7 sm:p-9 rounded-3xl bg-[#141727]/90 border border-[#968BFF]/20 shadow-2xl relative overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#968BFF]/15">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/25 flex items-center justify-center text-[#968BFF] shadow-sm shrink-0">
                  <IconComp className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#FEFEFF]">
                      {activeOsInfo.label}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                        activeOsInfo.releaseAvailable
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                      }`}
                    >
                      {activeOsInfo.versionLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#A5A9C5] mt-1 font-mono">
                    <span>{activeOsInfo.targetFormat}</span>
                    <span>•</span>
                    <span>Arch: {activeOsInfo.arch}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={CODIA_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0D0F1B] border border-[#968BFF]/25 hover:border-[#968BFF] text-[#DFD9FF] hover:text-[#FEFEFF] px-5 py-3.5 rounded-xl font-semibold text-xs shadow-sm active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Github className="w-4 h-4 text-[#968BFF]" />
                  <span>View Repository</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#A5A9C5]" />
                </a>

                {activeOsInfo.releaseAvailable && activeOsInfo.downloadUrl ? (
                  <a
                    href={activeOsInfo.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white font-bold text-xs shadow-[0_4px_20px_-2px_rgba(150,139,255,0.45)] hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Codia v1.0.0 (.exe)</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="px-6 py-3.5 rounded-xl bg-[#0D0F1B]/60 border border-[#968BFF]/15 text-[#A5A9C5] font-semibold text-xs flex items-center justify-center gap-2 cursor-not-allowed whitespace-nowrap"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Binary Coming Soon</span>
                  </button>
                )}
              </div>
            </div>

            {/* Official Release Notice */}
            <div className="py-4 border-b border-[#968BFF]/15 flex items-start gap-3 text-xs text-[#A5A9C5]">
              <Info className="w-4 h-4 text-[#968BFF] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {activeOsInfo.releaseAvailable
                  ? 'Run Codia-Setup-1.0.0.exe to install Codia with Desktop & Start Menu shortcuts. If Windows SmartScreen prompts on first launch, click "More info" -> "Run anyway". Sign in inside the app with the same GitHub or Google account you use on this dashboard.'
                  : 'Compiled macOS .dmg builds require Apple notarization and are coming soon. You can inspect or run the full source client locally from the GitHub repository.'}
              </p>
            </div>

            {/* Local Build Steps */}
            <div className="pt-6">
              <span className="text-xs uppercase tracking-wider text-[#968BFF] font-bold block mb-4 font-mono">
                Run From Source (Requires Node.js 18+):
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/15 text-xs shadow-sm">
                  <div className="flex items-center gap-2 text-[#FEFEFF] font-bold mb-1">
                    <span className="w-5 h-5 rounded-full bg-[#968BFF]/20 text-[#968BFF] flex items-center justify-center text-[11px] font-mono font-bold">
                      1
                    </span>
                    <span>Clone Repository</span>
                  </div>
                  <pre className="text-[11px] text-[#DFD9FF] font-mono mt-2 p-2 rounded-xl bg-[#070913] border border-[#968BFF]/20 overflow-x-auto">
                    git clone https://github.com/ianujvarshney/Codia.git
                  </pre>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/15 text-xs shadow-sm">
                  <div className="flex items-center gap-2 text-[#FEFEFF] font-bold mb-1">
                    <span className="w-5 h-5 rounded-full bg-[#968BFF]/20 text-[#968BFF] flex items-center justify-center text-[11px] font-mono font-bold">
                      2
                    </span>
                    <span>Install Dependencies</span>
                  </div>
                  <pre className="text-[11px] text-[#DFD9FF] font-mono mt-2 p-2 rounded-xl bg-[#070913] border border-[#968BFF]/20 overflow-x-auto">
                    npm install
                  </pre>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0D0F1B] border border-[#968BFF]/15 text-xs shadow-sm">
                  <div className="flex items-center gap-2 text-[#FEFEFF] font-bold mb-1">
                    <span className="w-5 h-5 rounded-full bg-[#968BFF]/20 text-[#968BFF] flex items-center justify-center text-[11px] font-mono font-bold">
                      3
                    </span>
                    <span>Launch Application</span>
                  </div>
                  <pre className="text-[11px] text-[#DFD9FF] font-mono mt-2 p-2 rounded-xl bg-[#070913] border border-[#968BFF]/20 overflow-x-auto">
                    npm start
                  </pre>
                </div>
              </div>
            </div>

            {/* Platform Content Protection Transparency Notice */}
            <div className="mt-6 pt-4 border-t border-[#968BFF]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A5A9C5]">
              <span className="flex items-center gap-1.5 text-[#FEFEFF]">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                OS Content Protection: SetWindowDisplayAffinity (Win) / NSWindowSharingNone (macOS)
              </span>
              <span className="text-[#A5A9C5] font-mono text-[11px]">
                Capture resistance is platform-dependent
              </span>
            </div>
          </motion.div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
