import React, { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import type { CodeBlueprint as CodeBlueprintType } from '@/types/course';

interface CodeBlueprintProps {
  blueprint?: CodeBlueprintType;
  blueprints?: CodeBlueprintType[];
}

export const CodeBlueprint: React.FC<CodeBlueprintProps> = ({ blueprint, blueprints }) => {
  const list = blueprints && blueprints.length > 0 ? blueprints : blueprint ? [blueprint] : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (list.length === 0) return null;
  const active = list[activeIdx % list.length];
  const lines = active.code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silent
    }
  };

  return (
    <section
      id="code-blueprint"
      className="mt-10 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Code2 className="h-4 w-4 text-[var(--accent-primary)]" />
          <span className="text-xs font-bold text-[var(--text-primary)]">{active.title}</span>
          {list.length === 1 ? (
            <span className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]">
              {active.language}
            </span>
          ) : (
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {list.map((bp, idx) => (
                <button
                  key={bp.language}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                    idx === activeIdx % list.length
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {bp.language}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto bg-[#0d1117] p-4 text-xs leading-relaxed text-slate-200 font-mono">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex gap-4">
              <span className="select-none text-slate-600 w-5 text-right shrink-0">{i + 1}</span>
              <span className="whitespace-pre">{line}</span>
            </div>
          ))}
        </code>
      </pre>

      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
        {active.caption}
      </div>
    </section>
  );
};
