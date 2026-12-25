import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'FAQ & Global Hotkeys — Technical Prep & Copilot Questions',
  description:
    'Frequently asked questions about Codia: workspace overlay privacy, cursor behavior, mouse click-through mode, resume grounding, and global keyboard shortcuts.',
  alternates: {
    canonical: '/faq',
  },
  openGraph: {
    title: 'FAQ & Global Hotkeys — Technical Prep & Copilot Questions | Codia AI',
    description:
      'Frequently asked questions about Codia: workspace overlay privacy, cursor behavior, mouse click-through mode, resume grounding, and global keyboard shortcuts.',
    url: `${SITE_URL}/faq`,
    images: [
      {
        url: `${SITE_URL}/codia-christmas-og.jpg?v=xmas26`,
        type: 'image/jpeg',
        width: 1200,
        height: 628,
        alt: 'Codia Frequently Asked Questions',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAQ & Global Hotkeys — Technical Prep & Copilot Questions | Codia AI',
    description:
      'Frequently asked questions about Codia: workspace overlay privacy, cursor behavior, mouse click-through mode, resume grounding, and global keyboard shortcuts.',
    images: [`${SITE_URL}/codia-christmas-og.jpg?v=xmas26`],
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does Codia keep my workspace clean and distraction-free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Codia floats as a compact translucent overlay (10% to 100% opacity) anchored to the top of your display. You can toggle visibility anytime with Alt+H or Ctrl/Cmd+Shift+C, or enable click-through mode with Alt+A so your mouse interacts directly with your IDE or notes without moving windows around.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does Codia change my mouse cursor or steal focus during workflows?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Codia preserves a clean, consistent system arrow cursor across its floating overlay controls so your desktop environment stays predictable while switching between your IDE, terminal, and documentation.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I type in my code editor while Codia is on top of my screen?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Pressing Alt+A (or Ctrl/Cmd+Shift+I) toggles interaction mode using Electron setIgnoreMouseEvents with forward: true. In click-through mode, mouse events pass through Codia’s overlay to underlying applications so you can interact with your code editor without hiding the HUD. Keyboard events continue to follow standard operating system window focus.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does Codia know about my personal background and past projects?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'In settings, you can attach your resume (PDF or DOCX). Codia’s local parser extracts your genuine career roles, past projects, and technical stack (e.g., Kubernetes, Kafka, Go, React) into session memory. When you ask behavioral or technical questions, Codia grounds responses in your actual work experience.',
      },
    },
    {
      '@type': 'Question',
      name: 'What shortcuts control Codia during practice or coding sessions?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Codia is built with low-level global hotkeys so you can navigate smoothly without leaving your IDE: Ctrl/Cmd + Enter (Send Question / Quick Assist), Ctrl/Cmd + Space (Toggle Voice Listening), Ctrl/Cmd + Shift + S (Capture Screen & OCR), Ctrl/Cmd + Shift + C (Toggle HUD), Alt + A (Toggle Click-Through Mode), and Arrow Keys (Cycle History).',
      },
    },
  ],
};

export default function FaqLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {children}
    </>
  );
}
