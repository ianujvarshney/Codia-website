'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Download, Monitor, Apple, X, ShieldCheck, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DownloadModal({ isOpen, onClose }: DownloadModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // 1. Save currently focused element to restore focus on close
    previousActiveElement.current = document.activeElement as HTMLElement;

    // 2. Prevent background scroll while dialog is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 3. Move focus to the close button inside modal
    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    // 4. Keyboard trap: Escape to close, Tab / Shift+Tab cycling
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab') {
        if (!modalRef.current) return;

        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) {
          event.preventDefault();
          return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      // Restore focus to the trigger button that opened the modal
      previousActiveElement.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      aria-describedby="download-modal-description"
      onClick={(e) => {
        // Close when clicking the backdrop outside the dialog box
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050711]/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-lg rounded-3xl bg-[#141727] border border-[#968BFF]/25 p-6 sm:p-8 shadow-2xl text-[#FEFEFF] transition-colors duration-300"
      >
        {/* Close Button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#A5A9C5] hover:text-[#FEFEFF] bg-[#0D0F1B] border border-[#968BFF]/20 hover:border-[#968BFF]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#968BFF] shadow-sm cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D0F1B] border border-[#968BFF]/25 text-[#968BFF] text-xs font-mono uppercase tracking-wider mb-3 shadow-sm">
            <Download className="w-3.5 h-3.5" />
            Download Codia Desktop
          </div>
          <h3 id="download-modal-title" className="text-xl sm:text-2xl font-bold text-[#FEFEFF]">
            Select Your Operating System
          </h3>
          <p id="download-modal-description" className="mt-1.5 text-xs sm:text-sm text-[#A5A9C5]">
            Native 64-bit desktop client. Sign in with Google or GitHub inside the app for 5 free questions — no card needed.
          </p>
        </div>

        {/* Download Targets */}
        <div className="space-y-3">
          {/* Windows Installer (LIVE v1.0.0) */}
          <div className="p-4 rounded-2xl bg-[#0D0F1B]/90 border border-emerald-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#141727] border border-[#968BFF]/35 flex items-center justify-center text-[#968BFF] shadow-sm shrink-0">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-[#FEFEFF]">Windows (x64 Installer)</h4>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    v1.0.0 Live
                  </span>
                </div>
                <p className="text-xs text-[#A5A9C5]">Windows 10 / 11 · NSIS Setup (.exe)</p>
              </div>
            </div>
            <a
              href="/api/download/windows"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-xs font-bold shadow-[0_4px_20px_-2px_rgba(150,139,255,0.45)] hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download (.exe)</span>
            </a>
          </div>

          {/* Full Download & Setup Guide */}
          <Link
            href="/download"
            onClick={onClose}
            className="p-4 rounded-2xl bg-[#0D0F1B]/80 border border-[#968BFF]/20 hover:border-[#968BFF]/55 flex items-center justify-between transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#141727] border border-[#5F84FF]/25 flex items-center justify-center text-[#5F84FF] shadow-sm shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#FEFEFF]">Full Download &amp; Setup Page</h4>
                <p className="text-xs text-[#A5A9C5]">Install steps, hotkeys &amp; platform compatibility</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#968BFF] group-hover:translate-x-0.5 transition-transform">
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          {/* macOS Universal */}
          <div className="p-4 rounded-2xl bg-[#0D0F1B]/80 border border-[#968BFF]/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#141727] border border-[#968BFF]/25 flex items-center justify-center text-[#DFD9FF] shadow-sm">
                <Apple className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#FEFEFF]">macOS (Apple Silicon & Intel)</h4>
                <p className="text-xs text-[#A5A9C5]">macOS 12.0+ Monterey or later (.dmg)</p>
              </div>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141727] border border-[#968BFF]/20 text-[#A5A9C5] text-xs font-mono select-none cursor-not-allowed shadow-sm"
              aria-disabled="true"
            >
              <Clock className="w-3 h-3 text-[#A5A9C5]" />
              Coming Soon
            </span>
          </div>
        </div>

        {/* Modal Footnote */}
        <div className="mt-6 pt-4 border-t border-[#968BFF]/15 flex items-center justify-between text-[11px] font-mono text-[#A5A9C5]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            5 Free Questions Included
          </span>
          <span>Windows v1.0.0 Available</span>
        </div>
      </div>
    </div>
  );
}
