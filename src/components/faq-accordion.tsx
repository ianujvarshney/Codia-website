'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  HelpCircle,
  Command,
  Keyboard,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  category: string;
  answerText: string;
  technicalHighlight?: string;
  hasShortcutTable?: boolean;
}

const FAQS: FaqItem[] = [
  {
    id: 'faq-intended-use',
    question: 'Can Codia be used during proctored, recorded, or live assessments?',
    category: 'Intended Use Policy',
    answerText:
      'No. Codia’s interview assistance features are intended strictly for mock practice, interview preparation, algorithmic study, and personal engineering notes, and are not permitted during proctored, recorded, or live assessments. Codia does not guarantee undetectability, does not conceal its use from interviewers or proctoring tools, and makes no claims of bypassing any assessment.',
    technicalHighlight: 'Mock Practice & Study Only · Not Permitted in Live/Proctored Assessments',
  },
  {
    id: 'faq-screen-share',
    question: 'How does Codia keep my workspace clean and distraction-free?',
    category: 'Workspace Privacy',
    answerText:
      'Codia floats as a compact translucent overlay (10% to 100% opacity) anchored to the top of your display. You can toggle visibility anytime with Alt+H or Ctrl/Cmd+Shift+C, or turn on click-through mode with Alt+A so mouse clicks go straight to your code editor.',
    technicalHighlight: 'Adjustable Opacity (10%–100%) + Instant Toggle (Ctrl/Cmd+Shift+C)',
  },
  {
    id: 'faq-cursor',
    question: 'Does Codia change my mouse cursor or interrupt IDE focus?',
    category: 'Cursor & Focus',
    answerText:
      'No. Codia preserves a clean default arrow cursor across its floating overlay controls and never hijacks your editor layout while you study algorithms, debug code, or review meeting notes.',
    technicalHighlight: 'Consistent Default Cursor · Non-Intrusive HUD',
  },
  {
    id: 'faq-click-through',
    question: 'Can I type in my code editor while Codia is on top of my screen?',
    category: 'Usability & Input',
    answerText:
      'Yes. Pressing Alt+A (or Ctrl/Cmd+Shift+I) toggles interaction mode using Electron setIgnoreMouseEvents with forward: true. In click-through mode, mouse events pass through Codia’s overlay to underlying applications so you can interact with your code editor without hiding the HUD. Keyboard events continue to follow standard operating system window focus.',
    technicalHighlight: 'Mouse Passthrough: Electron setIgnoreMouseEvents({ forward: true })',
  },
  {
    id: 'faq-resume-injection',
    question: 'How does Codia know about my personal background and past projects?',
    category: 'Personalization',
    answerText:
      'In settings, you can attach your resume (PDF or DOCX). Codia’s local parser extracts your genuine career roles, past projects, and technical stack (e.g., Kubernetes, Kafka, Go, React) into session memory. When you ask behavioral or technical questions, Codia grounds responses in your actual work experience.',
    technicalHighlight: 'Local Resume Grounding: Grounded in your authentic projects and tech stack',
  },
  {
    id: 'faq-shortcuts',
    question: 'What shortcuts control Codia during coding or practice sessions?',
    category: 'Keyboard Shortcuts',
    answerText:
      'Codia is built with low-level global hotkeys so you can stay focused in your IDE without hunting through windows. All shortcuts can be customized in settings:',
    hasShortcutTable: true,
  },
];

const OFFICIAL_KEYBOARD_SHORTCUTS = [
  {
    key: 'Ctrl / Cmd + Enter',
    action: 'Send Question / Quick Assist',
    desc: 'Submits active prompt or triggers immediate adaptive answer generation',
  },
  {
    key: 'Ctrl / Cmd + Space (or Alt + R)',
    action: 'Toggle Voice Listening',
    desc: 'Activates/pauses low-latency local Whisper speech transcription',
  },
  {
    key: 'Ctrl / Cmd + Shift + S',
    action: 'Capture Screen & OCR LeetCode/Problem',
    desc: 'Performs instant OCR extraction of selected screen area (<1 sec)',
  },
  {
    key: 'Ctrl / Cmd + Shift + C (or Alt + H)',
    action: 'Toggle Codia Copilot HUD (Hide/Show)',
    desc: 'Emergency instant hide or restore of the entire floating copilot interface',
  },
  {
    key: 'Alt + A (or Ctrl / Cmd + Shift + I)',
    action: 'Toggle Click-Through Mode',
    desc: 'Toggles mouse-event pass-through to click through to underlying desktop windows',
  },
  {
    key: '↑ / ↓ (Arrow Keys)',
    action: 'Cycle Previous Questions & OCR History',
    desc: 'Quickly scrolls through transcript history and previous problem analyses',
  },
  {
    key: 'Ctrl / Cmd + ,',
    action: 'Open Preferences Modal',
    desc: 'Configures LLM models, API keys, resume context, and audio devices',
  },
  {
    key: 'Esc',
    action: 'Close Modal / Collapse HUD to Top Pill',
    desc: 'Instantly collapses the expanded solution card into the minimal dynamic notch',
  },
];

interface FaqAccordionProps {
  showHeader?: boolean;
}

export function FaqAccordion({ showHeader = false }: FaqAccordionProps) {
  const [openItemIds, setOpenItemIds] = useState<string[]>(['faq-intended-use', 'faq-screen-share', 'faq-shortcuts']);

  const toggleItem = (id: string) => {
    setOpenItemIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section id="faq" className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Background Accent */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[750px] h-[400px] bg-gradient-to-tr from-[#968BFF]/15 via-[#5F84FF]/10 to-transparent blur-[130px] pointer-events-none -z-10" />

      {/* Optional Standalone Section Header */}
      {showHeader && (
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141727] border border-[#968BFF]/30 text-xs text-[#968BFF] uppercase tracking-wider mb-4 shadow-sm font-semibold font-mono"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <HelpCircle className="w-3.5 h-3.5 text-[#968BFF]" />
            <span>Developer Questions Answered</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl sm:text-5xl font-extrabold text-[#FEFEFF] tracking-tight leading-[1.15]"
          >
            Frequently Asked{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FEFEFF] via-[#968BFF] to-[#5F84FF]">
              Technical Questions.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-base sm:text-lg text-[#A5A9C5] leading-relaxed"
          >
            Everything you need to know about OS-level window protection, interaction modes, latency, and global hotkeys.
          </motion.p>
        </div>
      )}

      {/* ACCORDION LIST (WAI-ARIA Pattern) */}
      <div className="space-y-4" role="region" aria-label="Frequently Asked Questions">
        {FAQS.map((faq, idx) => {
          const isOpen = openItemIds.includes(faq.id);
          const controlId = `faq-content-${faq.id}`;
          const headerId = `faq-header-${faq.id}`;

          return (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 * idx }}
              className={`rounded-2xl transition-all overflow-hidden ${
                isOpen
                  ? 'bg-[#141727]/95 border-2 border-[#968BFF]/60 shadow-xl'
                  : 'bg-[#141727]/80 border border-[#968BFF]/20 hover:border-[#968BFF]/45 shadow-sm'
              }`}
            >
              {/* Accordion Trigger Header */}
              <h3>
                <button
                  id={headerId}
                  aria-expanded={isOpen}
                  aria-controls={controlId}
                  onClick={() => toggleItem(faq.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleItem(faq.id);
                    }
                  }}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#968BFF]/60 rounded-2xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <span className="text-[#968BFF] uppercase px-2.5 py-0.5 rounded-full bg-[#0D0F1B] border border-[#968BFF]/25 self-start sm:self-auto text-[10px] font-mono font-bold tracking-wider">
                      {faq.category}
                    </span>
                    <span className="font-bold text-sm sm:text-base text-[#FEFEFF]">
                      {faq.question}
                    </span>
                  </div>

                  <div className="w-8 h-8 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 flex items-center justify-center shrink-0 text-[#968BFF]">
                    <ChevronDown
                      className={`w-4 h-4 text-[#968BFF] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>
              </h3>

              {/* Accordion Content Panel */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={controlId}
                    role="region"
                    aria-labelledby={headerId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#A5A9C5] leading-relaxed border-t border-[#968BFF]/15 space-y-4">
                      <p className="text-[#A5A9C5] leading-relaxed">{faq.answerText}</p>

                      {/* Technical Highlight Callout */}
                      {faq.technicalHighlight && (
                        <div className="p-3.5 rounded-xl bg-[#0D0F1B] border border-[#968BFF]/25 flex items-center gap-2 text-xs text-[#968BFF] font-medium font-mono">
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{faq.technicalHighlight}</span>
                        </div>
                      )}

                      {/* Official 8-Shortcut Table */}
                      {faq.hasShortcutTable && (
                        <div className="mt-3 rounded-2xl border border-[#968BFF]/20 overflow-hidden bg-[#0D0F1B] shadow-sm">
                          <div className="grid grid-cols-12 bg-[#141727] border-b border-[#968BFF]/20 p-3 text-[11px] tracking-[0.2px] font-bold text-[#A5A9C5]">
                            <span className="col-span-5 sm:col-span-4">Keyboard Shortcut</span>
                            <span className="col-span-7 sm:col-span-4">Command Action</span>
                            <span className="col-span-12 sm:col-span-4 hidden sm:inline">Purpose / Function</span>
                          </div>
                          <div className="divide-y divide-[#968BFF]/15 text-xs font-mono">
                            {OFFICIAL_KEYBOARD_SHORTCUTS.map((row, sIdx) => (
                              <div
                                key={sIdx}
                                className="grid grid-cols-12 p-3 items-center hover:bg-[#141727]/50 transition-colors"
                              >
                                <div className="col-span-5 sm:col-span-4 pr-2">
                                  <kbd className="bg-[#141727] text-[#968BFF] border border-[#968BFF]/30 px-2 py-0.5 rounded-md inline-block shadow-sm">
                                    {row.key}
                                  </kbd>
                                </div>
                                <div className="col-span-7 sm:col-span-4 text-[#FEFEFF] font-semibold text-[11px] tracking-[0.2px]">
                                  {row.action}
                                </div>
                                <div className="col-span-12 sm:col-span-4 text-[#A5A9C5] text-[11px] tracking-[0.2px] hidden sm:inline mt-1 sm:mt-0 font-sans">
                                  {row.desc}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}