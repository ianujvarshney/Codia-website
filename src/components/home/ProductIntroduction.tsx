'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Layers, Terminal, Zap, FileText } from 'lucide-react';
import { ProductArchitecture2D } from './ProductArchitecture2D';

export function ProductIntroduction() {
  return (
    <section
      id="introduction"
      className="relative py-20 sm:py-28 bg-[#0D0F1B] text-[#FEFEFF] overflow-hidden border-t border-[#968BFF]/15 transition-colors duration-300"
    >
      {/* Subtle background ambient beam */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-gradient-to-r from-[#968BFF]/15 via-[#5F84FF]/10 to-transparent blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Interactive 2D Four-Window Architecture Visual */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="mb-14 sm:mb-18"
        >
          <ProductArchitecture2D />
        </motion.div>

        {/* 2. Visual Hierarchy Step 2 & 3: Heading and Subtitle Reveal Afterward */}
        <div className="max-w-3xl mx-auto text-center mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141727] border border-[#968BFF]/25 text-[#968BFF] text-xs font-mono uppercase tracking-wider mb-4 shadow-sm"
          >
            <Terminal className="w-3.5 h-3.5" />
            Product Architecture
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FEFEFF]"
          >
            A Floating Desktop Native.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FEFEFF] via-[#968BFF] to-[#5F84FF]">
              Not Another Browser Tab.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-4 text-base sm:text-lg text-[#A5A9C5] leading-relaxed"
          >
            Conventional AI assistants interrupt engineering study and meetings: they require manual copy-pasting, clutter your editor, and generate verbose paragraphs. Codia runs cleanly on your desktop as four lightweight floating windows.
          </motion.p>
        </div>

        {/* 3. Visual Hierarchy Step 4: 3 Core Differentiating Architectural Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Pillar 1 */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative p-7 sm:p-8 rounded-2xl bg-[#141727]/80 border border-[#968BFF]/15 shadow-xl backdrop-blur-sm flex flex-col justify-between hover:border-[#968BFF]/40 transition-all"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 flex items-center justify-center text-[#968BFF] mb-5 shadow-sm">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#FEFEFF]">Zero-Switching Overlay</h3>
              <p className="mt-2.5 text-sm text-[#A5A9C5] leading-relaxed">
                Operates as transparent, click-through floating desktop windows over VS Code, terminal, or browser. Stay in your workflow without switching windows during coding practice or calls.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#968BFF]/15 flex items-center justify-between text-xs font-mono text-[#A5A9C5]">
              <span>Interaction Mode</span>
              <span className="text-[#FEFEFF] font-medium">Click-Through / Active</span>
            </div>
          </motion.div>

          {/* Pillar 2 */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="relative p-7 sm:p-8 rounded-2xl bg-[#141727]/80 border border-[#968BFF]/15 shadow-xl backdrop-blur-sm flex flex-col justify-between hover:border-[#968BFF]/40 transition-all"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#0D0F1B] border border-[#5F84FF]/30 flex items-center justify-center text-[#5F84FF] mb-5 shadow-sm">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#FEFEFF]">Concise Answer Engine</h3>
              <p className="mt-2.5 text-sm text-[#A5A9C5] leading-relaxed">
                Engineered with strict token clamping. Explanations are delivered in concise 2–4 sentence summaries, paired with complete optimal code blocks and Big-O complexity analysis.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#968BFF]/15 flex items-center justify-between text-xs font-mono text-[#A5A9C5]">
              <span>Verbal Format</span>
              <span className="text-[#FEFEFF] font-medium">2–4 Sentences + Code</span>
            </div>
          </motion.div>

          {/* Pillar 3 */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="relative p-7 sm:p-8 rounded-2xl bg-[#141727]/80 border border-[#968BFF]/15 shadow-xl backdrop-blur-sm flex flex-col justify-between hover:border-[#968BFF]/40 transition-all"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#0D0F1B] border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5 shadow-sm">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-[#FEFEFF]">Resume &amp; Project Context</h3>
              <p className="mt-2.5 text-sm text-[#A5A9C5] leading-relaxed">
                Ingests your resume (PDF/DOCX) into local session memory. Practice prep and technical discussions automatically reference your past frameworks, databases, and microservices work.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#968BFF]/15 flex items-center justify-between text-xs font-mono text-[#A5A9C5]">
              <span>Context Routing</span>
              <span className="text-[#FEFEFF] font-medium">Personal History</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}