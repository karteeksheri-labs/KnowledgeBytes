import React from 'react';
import { Activity, ShieldAlert } from 'lucide-react';
import type { ArchitectureProfile } from '@/types/course';
import { InlineCodeText } from './InlineCodeText';

export const ArchitectureProfileCard: React.FC<{ profile: ArchitectureProfile }> = ({ profile }) => {
  const cells = [
    { label: 'Read Path Latency', value: profile.readLatency, tone: 'text-emerald-700 dark:text-emerald-300 border-emerald-500/35 bg-emerald-500/10' },
    { label: 'Write Path Latency', value: profile.writeLatency, tone: 'text-blue-700 dark:text-blue-300 border-blue-500/35 bg-blue-500/10' },
    { label: 'Throughput Ceiling', value: profile.throughputCeiling, tone: 'text-violet-700 dark:text-violet-300 border-violet-500/35 bg-violet-500/10' },
    { label: 'State & Storage', value: profile.stateFootprint, tone: 'text-cyan-700 dark:text-cyan-300 border-cyan-500/35 bg-cyan-500/10' },
  ];

  return (
    <section
      id="architecture-profile"
      className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <Activity className="h-3.5 w-3.5 text-blue-500" />
          Scale &amp; Latency Profile
        </div>
        {profile.scaleBenchmark && (
          <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {profile.scaleBenchmark}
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
            <div className={`mt-1.5 inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${c.tone}`}>
              {c.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 text-xs text-[var(--text-secondary)]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
        <div>
          <span className="font-bold text-[var(--text-primary)]">Failure Blast Radius: </span>
          <InlineCodeText text={profile.blastRadius} />
        </div>
      </div>
    </section>
  );
};
