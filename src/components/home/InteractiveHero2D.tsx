'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Layers,
  Camera,
  Mic,
  Sparkles,
  Sliders,
  CheckCircle2,
  Code2,
  Cpu,
  MousePointerClick,
  ArrowRight,
  Pause,
  Play,
} from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { HolidayHeroBanner } from '@/components/holiday/HolidayHeroBanner';

interface InteractiveHero2DProps {
  onOpenDownload?: () => void;
}

type DemoTabId = 'ocr' | 'voice' | 'ask' | 'privacy';

interface DemoTab {
  id: DemoTabId;
  label: string;
  hotkey: string;
  icon: React.ElementType;
  badge: string;
}

const DEMO_TABS: DemoTab[] = [
  { id: 'ocr', label: 'Screen Study', hotkey: 'Ctrl+Shift+S', icon: Camera, badge: 'Zero-OCR Vision' },
  { id: 'voice', label: 'Voice Notes', hotkey: 'Ctrl+Space', icon: Mic, badge: 'Local Whisper' },
  { id: 'ask', label: 'Quick Transforms', hotkey: 'Ctrl+Enter', icon: Sparkles, badge: 'Gemini & Claude' },
  { id: 'privacy', label: 'Overlay Controls', hotkey: 'Alt+A', icon: Sliders, badge: 'Workspace HUD' },
];

export function InteractiveHero2D({ onOpenDownload }: InteractiveHero2DProps) {
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<DemoTabId>('ocr');
  const [autoPlay, setAutoPlay] = useState(true);
  const [hudOpacity, setHudOpacity] = useState(92);
  const [clickThrough, setClickThrough] = useState(false);
  const [activeChip, setActiveChip] = useState<'bullets' | 'code' | 'bigo'>('bullets');

  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const timer = setInterval(() => {
      setActiveTab((prev) => {
        const idx = DEMO_TABS.findIndex((t) => t.id === prev);
        return DEMO_TABS[(idx + 1) % DEMO_TABS.length].id;
      });
    }, 5500);
    return () => clearInterval(timer);
  }, [autoPlay, reducedMotion]);

  const handleSelectTab = (id: DemoTabId) => {
    setAutoPlay(false);
    setActiveTab(id);
  };

  return (
    <section
      aria-label="Codia AI Desktop Copilot Hero"
      className="relative pt-24 sm:pt-28 pb-16 sm:pb-24 w-full bg-[#0D0F1B] text-[#FEFEFF] overflow-hidden transition-colors duration-300"
    >
      {/* Ambient Radial Backdrops */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[520px] pointer-events-none -z-10">
        <div className="w-full h-full bg-gradient-to-tr from-[#968BFF]/22 via-[#5F84FF]/14 to-transparent blur-[130px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Hero Copy */}
        <motion.div
          initial={false}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-4xl mx-auto flex flex-col items-center"
        >
          <HolidayHeroBanner onOpenDownload={onOpenDownload} />

          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141727]/90 border border-[#968BFF]/25 backdrop-blur-md mb-5 shadow-lg">
            <span className={`w-2 h-2 rounded-full bg-emerald-400 ${reducedMotion ? '' : 'animate-pulse'}`} />
            <span className="text-xs font-mono font-medium tracking-wider text-[#968BFF] uppercase">
              Private Workspace Copilot · Native Electron Desktop
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#FEFEFF] leading-[1.12]">
            The Private AI Desktop Assistant{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#968BFF] via-[#7A8FFF] to-[#5F84FF]">
              Engineered for Focused Coding &amp; Calls.
            </span>
          </h1>

          <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-[#A5A9C5] max-w-2xl leading-relaxed">
            Four synchronized floating overlays for technical study, mock practice, and engineering meeting notes — powered by local Whisper transcription, fast multimodal vision, and workspace privacy controls.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onOpenDownload}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white shadow-[0_6px_25px_-4px_rgba(150,139,255,0.5)] hover:shadow-[0_10px_30px_-4px_rgba(150,139,255,0.7)] hover:brightness-110 font-semibold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4 text-white" />
              <span>Download Desktop Client</span>
            </button>

            <a
              href="#windows"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#141727] hover:bg-[#968BFF]/15 text-[#DFD9FF] hover:text-[#FEFEFF] border border-[#968BFF]/25 hover:border-[#968BFF] transition-all text-xs sm:text-sm font-medium backdrop-blur-sm shadow-sm"
            >
              <Layers className="w-4 h-4 text-[#968BFF]" />
              <span>Explore 4-Window System</span>
            </a>
          </div>
        </motion.div>

        {/* Interactive 2D Desktop Workspace Simulator */}
        <motion.div
          initial={false}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 sm:mt-14 rounded-3xl border border-[#968BFF]/25 bg-[#141727]/95 shadow-[0_24px_80px_-20px_rgba(95,132,255,0.28)] overflow-hidden backdrop-blur-xl"
        >
          {/* Simulator Top Chrome + Workflow Tabs */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-[#968BFF]/15 bg-[#0D0F1B]/80 flex flex-col lg:flex-row items-center justify-between gap-3">
            {/* Traffic Lights & Status */}
            <div className="flex items-center gap-2.5 w-full lg:w-auto justify-between lg:justify-start">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                <span className="ml-2 text-[11px] font-mono text-[#A5A9C5]">
                  codia-workspace · interactive preview
                </span>
              </div>

              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141727] border border-[#968BFF]/20 text-[10px] font-mono text-[#A5A9C5] hover:text-[#FEFEFF] cursor-pointer lg:hidden"
                aria-label={autoPlay ? 'Pause demo rotation' : 'Resume demo rotation'}
              >
                {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{autoPlay ? 'Auto' : 'Paused'}</span>
              </button>
            </div>

            {/* Interactive Tab Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {DEMO_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`relative px-3 py-1.5 rounded-xl text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-[#A5A9C5] hover:text-[#FEFEFF] bg-[#141727]/70 border border-[#968BFF]/15'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="hero-2d-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#968BFF] to-[#5F84FF] shadow-[0_4px_16px_-2px_rgba(150,139,255,0.45)] -z-0"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Autoplay Toggle Desktop */}
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141727] border border-[#968BFF]/20 text-[10px] font-mono text-[#A5A9C5] hover:text-[#FEFEFF] cursor-pointer"
              aria-label={autoPlay ? 'Pause demo rotation' : 'Resume demo rotation'}
            >
              {autoPlay ? <Pause className="w-3 h-3 text-[#968BFF]" /> : <Play className="w-3 h-3 text-emerald-400" />}
              <span>{autoPlay ? 'Autoplay On' : 'Paused'}</span>
            </button>
          </div>

          {/* 2D Animated Stage Body (Kept Crisp Dark Desktop Canvas for High-Contrast Readability) */}
          <div className="codia-mockup-dark relative p-5 sm:p-8 lg:p-10 bg-[#0A0C16] text-[#FEFEFF] min-h-[400px] sm:min-h-[430px] flex flex-col justify-between overflow-hidden">
            {/* Subtle 2D Blueprint Grid */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-25 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(150,139,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(150,139,255,0.08) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            {/* Floating Compact Dynamic Island Dock */}
            <div className="relative z-10 flex justify-center mb-6">
              <motion.div
                layout
                className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#141727]/95 border border-[#968BFF]/35 shadow-[0_8px_28px_rgba(0,0,0,0.65)]"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#968BFF] to-[#5F84FF]" />
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ${reducedMotion ? '' : 'animate-ping'}`} />
                  Active Workspace HUD
                </span>
                <span className="text-[#4B5073]">|</span>
                <span className="text-[11px] font-mono text-[#DFD9FF]">
                  {DEMO_TABS.find((t) => t.id === activeTab)?.hotkey}
                </span>
              </motion.div>
            </div>

            {/* Animated Interactive Scenario Area */}
            <div className="relative z-10 flex-1 flex items-center justify-center">
              <AnimatePresence initial={false} mode="wait">
                {activeTab === 'ocr' && (
                  <motion.div
                    key="tab-ocr"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.32 }}
                    className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
                  >
                    {/* Left: Code Editor Capture Area */}
                    <div className="lg:col-span-6 relative rounded-2xl bg-[#111424] border border-[#968BFF]/25 p-4 sm:p-5 overflow-hidden flex flex-col justify-between">
                      {!reducedMotion && (
                        <motion.div
                          initial={{ top: '0%' }}
                          animate={{ top: ['0%', '92%', '0%'] }}
                          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#968BFF] to-transparent shadow-[0_0_16px_#968BFF] pointer-events-none"
                        />
                      )}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#A5A9C5] mb-3">
                          <span className="flex items-center gap-1.5 text-[#968BFF]">
                            <Code2 className="w-3.5 h-3.5" />
                            lru-cache.ts · Editor Frame
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            In-Memory Buffer
                          </span>
                        </div>
                        <pre className="text-[11px] sm:text-xs font-mono leading-relaxed text-[#DFD9FF] overflow-x-auto">
{`// Design an O(1) get & put LRU Cache
class LRUCache {
  constructor(capacity: number) { ... }
  get(key: number): number { ... }
  put(key: number, value: number): void { ... }
}`}
                        </pre>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#968BFF]/15 flex items-center justify-between text-[10px] font-mono text-[#A5A9C5]">
                        <span>Captured via Ctrl+Shift+S</span>
                        <span className="text-emerald-400 font-semibold">0 Disk Writes</span>
                      </div>
                    </div>

                    {/* Right: Codia Floating Solution Card */}
                    <div className="lg:col-span-6 rounded-2xl bg-[#161A2E]/95 border border-[#5F84FF]/35 p-4 sm:p-5 shadow-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-mono font-bold text-[#968BFF] uppercase tracking-wider">
                            Codia Solution HUD
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#5F84FF]/20 text-[#9FB8FF] border border-[#5F84FF]/30">
                            O(1) Time · O(C) Space
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#FEFEFF] leading-relaxed">
                          Pair a <span className="text-[#968BFF] font-semibold">Map (ordered keys)</span> or Doubly Linked List + Hash Map. Every `get` and `put` deletes and re-inserts at the tail in constant time, evicting `map.keys().next().value` on overflow.
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-mono">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF]">
                          1. Hash Map Lookup
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#0D0F1B] border border-[#968BFF]/25 text-[#DFD9FF]">
                          2. Move Key to MRU Tail
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#0D0F1B] border border-emerald-500/30 text-emerald-300">
                          Evict Head When Full
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'voice' && (
                  <motion.div
                    key="tab-voice"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.32 }}
                    className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
                  >
                    <div className="lg:col-span-5 rounded-2xl bg-[#111424] border border-emerald-500/30 p-4 sm:p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400">
                        <span>LOCAL WHISPER STREAM</span>
                        <span>16kHz PCM</span>
                      </div>
                      <div className="flex items-end gap-1.5 h-20 my-4 px-1">
                        {[38, 70, 52, 95, 64, 86, 42, 100, 74, 58, 90, 48, 82, 60, 92, 50].map((val, idx) => (
                          <motion.div
                            key={idx}
                            animate={
                              reducedMotion
                                ? undefined
                                : { height: [`${val * 0.35}%`, `${val}%`, `${val * 0.4}%`] }
                            }
                            transition={{
                              duration: 1.1,
                              repeat: Infinity,
                              delay: idx * 0.06,
                              ease: 'easeInOut',
                            }}
                            style={{ height: `${val * 0.65}%` }}
                            className="flex-1 rounded-t bg-gradient-to-t from-emerald-600 to-emerald-300"
                          />
                        ))}
                      </div>
                      <p className="text-xs font-mono text-[#A5A9C5]">
                        Server: <span className="text-[#FEFEFF]">127.0.0.1:8178</span> · $0 Audio Fee
                      </p>
                    </div>

                    <div className="lg:col-span-7 rounded-2xl bg-[#161A2E]/95 border border-[#968BFF]/30 p-4 sm:p-5 flex flex-col justify-between gap-3">
                      <div className="p-3 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20">
                        <span className="text-[10px] font-mono text-emerald-400 uppercase block mb-1">
                          Transcribed Call Audio:
                        </span>
                        <p className="text-xs sm:text-sm text-[#FEFEFF] italic">
                          &ldquo;How would you prevent cache stampedes when thousands of requests hit an expired Redis key simultaneously?&rdquo;
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0D0F1B]/80 border border-[#5F84FF]/30 text-xs text-[#DFD9FF] space-y-1.5">
                        <div className="font-mono text-[10px] text-[#5F84FF] font-bold uppercase">
                          Synthesized Key Points (2–4 Sentences):
                        </div>
                        <p>• Use singleflight / distributed mutex locking so only one worker recomputes on cache miss.</p>
                        <p>• Pair with probabilistic early expiration (XFetch) and short stale-while-revalidate fallback.</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'ask' && (
                  <motion.div
                    key="tab-ask"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.32 }}
                    className="w-full max-w-4xl mx-auto rounded-2xl bg-[#161A2E]/95 border border-[#968BFF]/35 p-5 sm:p-6 shadow-2xl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#968BFF]/15">
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'bullets', label: '3-Bullet Summary' },
                          { id: 'code', label: 'TypeScript Solution' },
                          { id: 'bigo', label: 'O(N) Complexity' },
                        ].map((chip) => (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={() => {
                              setAutoPlay(false);
                              setActiveChip(chip.id as 'bullets' | 'code' | 'bigo');
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                              activeChip === chip.id
                                ? 'bg-gradient-to-r from-[#968BFF] to-[#5F84FF] text-white font-semibold'
                                : 'bg-[#0D0F1B] text-[#A5A9C5] border border-[#968BFF]/20 hover:text-white'
                            }`}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                      <span className="text-[11px] font-mono text-emerald-400">
                        Gemini &amp; Claude Streaming
                      </span>
                    </div>

                    <div className="mt-4 min-h-[120px] text-xs sm:text-sm text-[#FEFEFF] leading-relaxed">
                      {activeChip === 'bullets' && (
                        <ul className="space-y-2 text-[#DFD9FF]">
                          <li>• Keep explanations concise (2–4 sentences) so you never lose focus reading walls of text.</li>
                          <li>• Grounded automatically in your uploaded PDF/DOCX resume stack (Go, Node.js, PostgreSQL).</li>
                          <li>• One hotkey triggers follow-up comparisons, edge cases, or STAR-format study notes.</li>
                        </ul>
                      )}
                      {activeChip === 'code' && (
                        <pre className="p-3 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/20 font-mono text-xs text-[#DFD9FF] overflow-x-auto">
{`function twoSum(nums: number[], target: number): [number, number] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(nums[i], i);
  }
  throw new Error('No solution');
}`}
                        </pre>
                      )}
                      {activeChip === 'bigo' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3 rounded-xl bg-[#0D0F1B] border border-emerald-500/25">
                            <div className="text-[10px] font-mono text-emerald-400 uppercase">Time Complexity</div>
                            <div className="text-base font-bold font-mono text-white mt-1">O(n) Single Pass</div>
                            <p className="text-xs text-[#A5A9C5] mt-1">Constant O(1) average hash map lookup per element.</p>
                          </div>
                          <div className="p-3 rounded-xl bg-[#0D0F1B] border border-[#5F84FF]/25">
                            <div className="text-[10px] font-mono text-[#5F84FF] uppercase">Space Complexity</div>
                            <div className="text-base font-bold font-mono text-white mt-1">O(n) Auxiliary</div>
                            <p className="text-xs text-[#A5A9C5] mt-1">Stores at most n − 1 index pairs in volatile map state.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'privacy' && (
                  <motion.div
                    key="tab-privacy"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.32 }}
                    className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 items-center"
                  >
                    <div className="rounded-2xl bg-[#111424] border border-[#968BFF]/25 p-5 space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-xs font-mono mb-2">
                          <span className="text-[#FEFEFF] font-semibold">Live Overlay Opacity</span>
                          <span className="text-[#968BFF]">{hudOpacity}%</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          value={hudOpacity}
                          onChange={(e) => {
                            setAutoPlay(false);
                            setHudOpacity(Number(e.target.value));
                          }}
                          className="w-full accent-[#968BFF] cursor-pointer"
                          aria-label="Preview overlay opacity percentage"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#968BFF]/15">
                        <div>
                          <div className="text-xs font-semibold text-[#FEFEFF]">Click-Through Mode (Alt+A)</div>
                          <div className="text-[11px] text-[#A5A9C5]">Type in your IDE underneath without moving Codia</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlay(false);
                            setClickThrough((c) => !c);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-all ${
                            clickThrough
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                              : 'bg-[#0D0F1B] border-[#968BFF]/30 text-[#DFD9FF]'
                          }`}
                        >
                          {clickThrough ? 'Passthrough ON' : 'Interactive'}
                        </button>
                      </div>
                    </div>

                    <div
                      style={{ opacity: hudOpacity / 100 }}
                      className="rounded-2xl bg-[#161A2E] border border-[#5F84FF]/40 p-5 shadow-2xl transition-opacity duration-150"
                    >
                      <div className="flex items-center justify-between text-xs font-mono mb-2">
                        <span className="text-[#968BFF] flex items-center gap-1.5">
                          <MousePointerClick className="w-3.5 h-3.5" />
                          Overlay Preview
                        </span>
                        <span className="text-emerald-400">{clickThrough ? 'Mouse Ignores HUD' : 'Clickable HUD'}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#DFD9FF] leading-relaxed">
                        Drag the slider or toggle `Alt+A` to see how Codia stays crisp when needed and fades gently when coding or reviewing docs.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom 2D Metric Strip */}
            <div className="relative z-10 mt-6 pt-4 border-t border-[#968BFF]/15 flex flex-wrap items-center justify-center sm:justify-between gap-3 text-[11px] font-mono text-[#A5A9C5]">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Instant Workspace Preview · Low-Latency Desktop HUD
              </span>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5 text-[#968BFF]" />
                  Gemini &amp; Claude Routing
                </span>
                <a href="#introduction" className="inline-flex items-center gap-1 text-[#968BFF] hover:underline">
                  Architecture
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
