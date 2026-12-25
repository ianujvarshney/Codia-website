'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { Sparkles, X, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Automatically expires after New Year week (Jan 3, 2027 00:00 IST)
export const HOLIDAY_CAMPAIGN_END_MS = Date.parse('2027-01-03T00:00:00+05:30');

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${((idx * 41 + 7) % 96) + 2}%`,
  size: 3 + (idx % 4),
  duration: `${9 + (idx % 7) * 1.8}s`,
  delay: `${-((idx * 1.3) % 10)}s`,
  opacity: 0.22 + (idx % 4) * 0.08,
}));

// Classic Jingle Bells chorus frequencies (Hz) and durations (seconds)
const JINGLE_BELLS_NOTES: Array<[number, number, number]> = [
  [659.25, 0.0, 0.18],   // E5
  [659.25, 0.22, 0.18],  // E5
  [659.25, 0.44, 0.36],  // E5
  [659.25, 0.88, 0.18],  // E5
  [659.25, 1.1, 0.18],   // E5
  [659.25, 1.32, 0.36],  // E5
  [659.25, 1.76, 0.18],  // E5
  [783.99, 1.98, 0.18],  // G5
  [523.25, 2.2, 0.26],   // C5
  [587.33, 2.48, 0.14],  // D5
  [659.25, 2.66, 0.55],  // E5
];

export function HolidayOverlay() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const playingTimeoutRef = useRef<number | null>(null);

  const stopAudio = useCallback(() => {
    if (playingTimeoutRef.current !== null) {
      window.clearTimeout(playingTimeoutRef.current);
      playingTimeoutRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch (_) {}
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const playJingleChime = useCallback(async () => {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    stopAudio();

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state !== 'running') {
        await ctx.close().catch(() => {});
        return false;
      }

      audioCtxRef.current = ctx;
      setIsPlaying(true);

      const startAt = ctx.currentTime + 0.04;
      for (const [freq, offset, dur] of JINGLE_BELLS_NOTES) {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startAt + offset);

        // Soft bell-like octave harmonic
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, startAt + offset);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.18, startAt + offset);

        gain.gain.setValueAtTime(0.0001, startAt + offset);
        gain.gain.exponentialRampToValueAtTime(0.055, startAt + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + offset + dur + 0.25);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startAt + offset);
        overtone.start(startAt + offset);
        osc.stop(startAt + offset + dur + 0.3);
        overtone.stop(startAt + offset + dur + 0.3);
      }

      playingTimeoutRef.current = window.setTimeout(() => {
        stopAudio();
      }, 3600);

      try {
        sessionStorage.setItem('codia-jingle-played', '1');
      } catch (_) {}
      return true;
    } catch (_) {
      setIsPlaying(false);
      return false;
    }
  }, [stopAudio]);

  useEffect(() => {
    if (Date.now() > HOLIDAY_CAMPAIGN_END_MS) {
      setActive(false);
      return;
    }
    setActive(true);

    let isMuted = false;
    let alreadyPlayed = false;
    try {
      if (sessionStorage.getItem('codia-holiday-dismissed') === '1') {
        setDismissed(true);
      }
      if (localStorage.getItem('codia-jingle-muted') === '1') {
        isMuted = true;
        setMuted(true);
      }
      if (sessionStorage.getItem('codia-jingle-played') === '1') {
        alreadyPlayed = true;
      }
    } catch (_) {}

    if (isMuted || alreadyPlayed || reducedMotion) {
      return;
    }

    // Attempt gentle autoplay; if browser blocks sound prior to user gesture, play cleanly on first click/tap
    let unlocked = false;
    const handleFirstGesture = async () => {
      if (unlocked) return;
      unlocked = true;
      cleanupListeners();
      await playJingleChime();
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    void playJingleChime().then((started) => {
      if (!started) {
        window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
        window.addEventListener('keydown', handleFirstGesture, { once: true, passive: true });
      }
    });

    return () => {
      cleanupListeners();
      stopAudio();
    };
  }, [playJingleChime, stopAudio, reducedMotion]);

  if (!active) return null;

  const handleDismiss = () => {
    stopAudio();
    setDismissed(true);
    try {
      sessionStorage.setItem('codia-holiday-dismissed', '1');
    } catch (_) {}
  };

  const handleToggleJingle = async () => {
    if (isPlaying) {
      stopAudio();
      setMuted(true);
      try {
        localStorage.setItem('codia-jingle-muted', '1');
      } catch (_) {}
      return;
    }
    setMuted(false);
    try {
      localStorage.setItem('codia-jingle-muted', '0');
    } catch (_) {}
    await playJingleChime();
  };

  return (
    <>
      {/* Gentle 2D Snowfall Accent (Respects reduced-motion, non-interactive) */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
        >
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="codia-snowflake absolute -top-4 rounded-full bg-[#968BFF] dark:bg-[#E2E8F0]"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Bottom-Right Holiday Greeting Card */}
      {!dismissed && (
        <aside
          aria-label="Christmas and New Year 2027 Promotion"
          className="fixed bottom-4 right-4 z-40 max-w-xs w-[calc(100vw-2rem)] sm:w-80 rounded-2xl border border-amber-400/35 bg-[#141727]/95 text-[#FEFEFF] p-3.5 shadow-[0_16px_45px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/25 via-amber-400/20 to-[#968BFF]/25 border border-amber-300/35 text-sm">
                🎄
              </span>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Holiday · New Year 2027</span>
                </div>
                <p className="text-xs font-semibold text-[#FEFEFF] mt-0.5">
                  Start 2027 Prep with 5 Free Qs
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleJingle}
                aria-label={isPlaying ? 'Mute Jingle Bells chime' : 'Play Jingle Bells chime'}
                title={isPlaying ? 'Mute Jingle Bells chime' : 'Play Jingle Bells chime'}
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  isPlaying
                    ? 'text-amber-600 dark:text-amber-300 bg-amber-400/15'
                    : muted
                      ? 'text-[#A5A9C5] hover:text-[#FEFEFF]'
                      : 'text-emerald-600 dark:text-emerald-300 hover:bg-white/10'
                }`}
              >
                {muted && !isPlaying ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss holiday notice"
                className="p-1 rounded-lg text-[#A5A9C5] hover:text-[#FEFEFF] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-[#968BFF]/15">
            <span className="text-[11px] font-mono text-[#A5A9C5]">
              No card needed · Live till Jan 1
            </span>
            <Link
              href="/download"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white text-[11px] font-mono font-semibold hover:brightness-110 transition-all shrink-0"
            >
              <span>Try Free</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </aside>
      )}
    </>
  );
}
