import React from 'react';
import { Compass, ArrowLeftRight } from 'lucide-react';
import type { EverydayAnalogy } from '@/types/course';
import { InlineCodeText } from './InlineCodeText';

interface EverydayAnalogyCardProps {
  analogy: EverydayAnalogy;
}

export const EverydayAnalogyCard: React.FC<EverydayAnalogyCardProps> = ({ analogy }) => {
  return (
    <section
      id="everyday-analogy"
      className="mt-6 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/[0.07] via-[var(--bg-surface)] to-violet-500/[0.04] p-5 sm:p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <Compass className="h-3.5 w-3.5" />
          Step 1 · Everyday Intuition (Zero Prior Knowledge Needed)
        </div>
        <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
          Concrete → Abstract
        </span>
      </div>

      <h2 className="mt-2 font-editorial text-2xl sm:text-[26px] tracking-tight text-[var(--text-primary)] leading-snug">
        {analogy.title}
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        <InlineCodeText text={analogy.story} />
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {analogy.mapping.map((item) => (
          <div
            key={item.concept}
            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-3.5 py-2.5 text-xs"
          >
            <span className="font-semibold text-[var(--text-secondary)]">{item.realWorld}</span>
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span className="font-mono font-bold text-[var(--text-primary)] text-right">
              {item.concept}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
