import React from 'react';
import { Gauge } from 'lucide-react';
import type { ComplexityProfile } from '@/types/course';

function badgeTone(notation: string): string {
  const s = notation.toLowerCase();
  if (s.includes('o(1)') || s.includes('log') && !s.includes('n log')) {
    return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  }
  if (s.includes('2^n') || s.includes('n!') || s.includes('n²') || s.includes('n^2') || s.includes('n*m') || s.includes('v*e')) {
    return 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300';
  }
  return 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300';
}

export const ComplexityCard: React.FC<{ complexity: ComplexityProfile }> = ({ complexity }) => {
  const cells = [
    { label: 'Best Time', value: complexity.timeBest },
    { label: 'Average Time', value: complexity.timeAvg },
    { label: 'Worst Time', value: complexity.timeWorst },
    { label: 'Extra Space', value: complexity.space },
  ];

  return (
    <section
      id="complexity-profile"
      className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <Gauge className="h-3.5 w-3.5 text-violet-500" />
          Speed &amp; Memory Cheat Sheet
        </div>
        {complexity.scaleExample && (
          <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {complexity.scaleExample}
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {cells.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {c.label}
            </div>
            <div
              className={`mt-1.5 inline-block rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${badgeTone(
                c.value
              )}`}
            >
              {c.value}
            </div>
          </div>
        ))}
      </div>

      {complexity.note && (
        <p className="mt-2.5 text-xs text-[var(--text-secondary)]">{complexity.note}</p>
      )}
    </section>
  );
};
