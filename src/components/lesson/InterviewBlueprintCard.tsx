import React, { useState } from 'react';
import { Briefcase, Calculator, Database, Layers, ShieldCheck } from 'lucide-react';
import type { InterviewBlueprint } from '@/types/course';
import { InlineCodeText } from './InlineCodeText';

type TabId = 'scope' | 'math' | 'contracts' | 'deepdives';

export const InterviewBlueprintCard: React.FC<{ blueprint: InterviewBlueprint }> = ({ blueprint }) => {
  const [tab, setTab] = useState<TabId>('scope');

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'scope', label: '1. Scope & SLAs', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
    { id: 'math', label: '2. Capacity Math', icon: <Calculator className="h-3.5 w-3.5" /> },
    { id: 'contracts', label: '3. API & Schema', icon: <Database className="h-3.5 w-3.5" /> },
    { id: 'deepdives', label: '4. Staff+ Deep-Dives', icon: <Layers className="h-3.5 w-3.5" /> },
  ];

  return (
    <section
      id="interview-blueprint"
      className="mt-10 overflow-hidden rounded-2xl border border-indigo-500/30 bg-[var(--bg-surface)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-indigo-500/[0.06] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
            Staff System Design Interview Playbook (45-Min Blueprint)
          </h2>
        </div>
        <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {tab === 'scope' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Functional Requirements
              </div>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {blueprint.functionalReqs.map((req, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span><InlineCodeText text={req} /></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Non-Functional SLAs &amp; Constraints
              </div>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {blueprint.nonFunctionalReqs.map((req, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                    <span><InlineCodeText text={req} /></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'math' && (
          <div className="space-y-2.5">
            {blueprint.capacityMath.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                  #{i + 1}
                </span>
                <span><InlineCodeText text={item} /></span>
              </div>
            ))}
          </div>
        )}

        {tab === 'contracts' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                API Contracts &amp; Headers
              </div>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {blueprint.apiContracts.map((api, i) => (
                  <li key={i} className="font-mono text-[11px] leading-relaxed">
                    <InlineCodeText text={api} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Sharded Data Schema &amp; Indexes
              </div>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {blueprint.dataSchema.map((schema, i) => (
                  <li key={i} className="leading-relaxed">
                    <InlineCodeText text={schema} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'deepdives' && (
          <div className="space-y-2.5">
            {blueprint.staffDeepDives.map((dive, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span><InlineCodeText text={dive} /></span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
