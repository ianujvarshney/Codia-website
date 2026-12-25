'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, MessageSquare, Sliders, Cpu, Mic, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface NodeItem {
  id: string;
  label: string;
  file: string;
  role: string;
  hotkey: string;
  icon: React.ElementType;
  accent: string;
}

const ARCH_NODES: NodeItem[] = [
  {
    id: 'island',
    label: 'Dynamic Island Dock',
    file: 'index.html',
    role: 'Top-anchored compact bar for mic state, skill switch & instant HUD toggle.',
    hotkey: 'Ctrl + Space',
    icon: Mic,
    accent: 'text-[#968BFF] border-[#968BFF]/35 bg-[#968BFF]/10',
  },
  {
    id: 'solution',
    label: 'AI Solution HUD',
    file: 'llm-response.html',
    role: 'Concise 2–4 sentence summaries, optimal code blocks, and Big-O breakdown.',
    hotkey: 'Ctrl + Shift + S',
    icon: Cpu,
    accent: 'text-[#5F84FF] border-[#5F84FF]/35 bg-[#5F84FF]/10',
  },
  {
    id: 'chat',
    label: 'Interactive Ask Window',
    file: 'chat.html',
    role: 'Multi-turn technical discussion, resume context injection & meeting recaps.',
    hotkey: 'Ctrl + Enter',
    icon: MessageSquare,
    accent: 'text-emerald-400 border-emerald-500/35 bg-emerald-500/10',
  },
  {
    id: 'prefs',
    label: 'Preferences & Privacy',
    file: 'settings.html',
    role: 'Audio source, opacity slider (10%–100%), themes, and global shortcuts.',
    hotkey: 'Ctrl + ,',
    icon: Sliders,
    accent: 'text-amber-400 border-amber-500/35 bg-amber-500/10',
  },
];

export function ProductArchitecture2D() {
  const [selectedId, setSelectedId] = useState<string>('solution');
  const reducedMotion = useReducedMotion();
  const activeNode = ARCH_NODES.find((n) => n.id === selectedId) || ARCH_NODES[1];

  return (
    <div className="w-full rounded-3xl bg-[#141727]/90 border border-[#968BFF]/25 p-5 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#968BFF]/15">
        <div className="flex items-center gap-2 text-xs font-mono text-[#968BFF]">
          <Layers className="w-4 h-4" />
          <span>ELECTRON IPC BUS · 4 SYNCHRONIZED DESKTOP PROCESSES</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Zero Browser Tab Switching
        </span>
      </div>

      {/* Interactive 4-Node 2D Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ARCH_NODES.map((node, idx) => {
          const Icon = node.icon;
          const isSelected = node.id === selectedId;
          return (
            <motion.button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              whileHover={reducedMotion ? undefined : { y: -3 }}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#0D0F1B] border-[#968BFF] shadow-[0_10px_30px_-8px_rgba(150,139,255,0.35)]'
                  : 'bg-[#0D0F1B]/65 border-[#968BFF]/15 hover:border-[#968BFF]/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${node.accent}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono text-[#A5A9C5]">0{idx + 1}</span>
                </div>
                <h3 className="text-sm font-bold text-[#FEFEFF]">{node.label}</h3>
                <p className="text-[11px] font-mono text-[#968BFF] mt-0.5">{node.file}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#968BFF]/10 flex items-center justify-between text-[10px] font-mono text-[#A5A9C5]">
                <span>{node.hotkey}</span>
                <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'text-[#968BFF] translate-x-0.5' : ''}`} />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Window Detail Strip */}
      <motion.div
        key={activeNode.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-5 p-4 rounded-2xl bg-[#0D0F1B]/90 border border-[#968BFF]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <span className="text-[11px] font-mono text-[#968BFF] uppercase font-semibold">
            {activeNode.label} ({activeNode.file})
          </span>
          <p className="text-xs sm:text-sm text-[#A5A9C5] mt-1">{activeNode.role}</p>
        </div>
        <span className="shrink-0 px-3 py-1.5 rounded-xl bg-[#141727] border border-[#968BFF]/25 text-xs font-mono text-[#DFD9FF]">
          Hotkey: {activeNode.hotkey}
        </span>
      </motion.div>
    </div>
  );
}
