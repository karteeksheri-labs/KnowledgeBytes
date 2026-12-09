import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ExperimentStep } from '@/types/course';
import { useLearning } from '@/context/LearningContext';
import { Sparkline } from './Sparkline';

export interface TelemetryMetric {
  label: string;
  value: string;
  tone?: 'default' | 'good' | 'warn' | 'bad';
  sparkline?: number[];
  sparklineMax?: number;
}

export interface LabPreset {
  id: string;
  label: string;
}

interface LabShellProps {
  lessonSlug: string;
  title: string;
  subtitle: string;
  experiments: ExperimentStep[];
  telemetry?: TelemetryMetric[];
  presets?: LabPreset[];
  activePreset?: string;
  onSelectPreset?: (id: string) => void;
  isRunning?: boolean;
  onToggleRun?: () => void;
  onReset?: () => void;
  statusText?: string;
  children: React.ReactNode;
}

export const LabShell: React.FC<LabShellProps> = ({
  lessonSlug,
  title,
  subtitle,
  experiments,
  telemetry = [],
  presets = [],
  activePreset,
  onSelectPreset,
  isRunning,
  onToggleRun,
  onReset,
  statusText,
  children,
}) => {
  const { progress, markExperimentDone, recentlyCompletedExp } = useLearning();
  const [showExperiments, setShowExperiments] = useState(true);
  const completedIds = progress.completedExperiments[lessonSlug] ?? [];
  const justVerifiedHere =
    recentlyCompletedExp?.lessonSlug === lessonSlug ? recentlyCompletedExp.experimentId : null;

  const toneClass = (tone?: TelemetryMetric['tone']) => {
    switch (tone) {
      case 'good':
        return 'text-emerald-600 dark:text-emerald-400';
      case 'warn':
        return 'text-amber-600 dark:text-amber-400';
      case 'bad':
        return 'text-rose-600 dark:text-rose-400';
      default:
        return 'text-[var(--text-primary)]';
    }
  };

  return (
    <section
      aria-label={`Interactive Lab: ${title}`}
      className="my-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden"
    >
      {/* Top Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-[var(--text-primary)] truncate">
                {title}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE LAB
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] truncate">{subtitle}</p>
          </div>
        </div>

        {/* Controls & Presets */}
        <div className="flex flex-wrap items-center gap-2">
          {presets.length > 0 && onSelectPreset && (
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPreset(p.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    activePreset === p.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {onToggleRun !== undefined && (
            <button
              type="button"
              onClick={onToggleRun}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
            >
              {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isRunning ? 'Pause' : 'Play'}
            </button>
          )}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              title="Reset simulator"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Canvas */}
      <div className="bg-lab-grid p-4 sm:p-6 border-b border-[var(--border-subtle)]">
        {children}
        {statusText && (
          <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3.5 py-2 text-xs font-mono text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--accent-primary)]">EVENT &gt; </span>
            {statusText}
          </div>
        )}
      </div>

      {/* Live Telemetry Strip */}
      {telemetry.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {telemetry.map((metric) => (
            <div key={metric.label} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {metric.label}
                </div>
                <div className={`mt-0.5 font-mono text-base font-bold ${toneClass(metric.tone)}`}>
                  {metric.value}
                </div>
              </div>
              {metric.sparkline && (
                <Sparkline
                  data={metric.sparkline}
                  maxValue={metric.sparklineMax}
                  width={72}
                  height={28}
                  label={metric.label}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Guided Experiments Checklist */}
      {experiments.length > 0 && (
        <div className="bg-[var(--bg-elevated)]/35">
          <button
            type="button"
            onClick={() => setShowExperiments((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-2.5 text-left text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Guided Lab Experiments ({completedIds.length}/{experiments.length} completed)
              {justVerifiedHere && (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 animate-pulse">
                  Auto-verified!
                </span>
              )}
            </span>
            {showExperiments ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showExperiments && (
            <div className="grid gap-2.5 px-5 pb-4 md:grid-cols-2 lg:grid-cols-3">
              {experiments.map((exp, idx) => {
                const done = completedIds.includes(exp.id);
                const isJustVerified = justVerifiedHere === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => markExperimentDone(lessonSlug, exp.id)}
                    className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      isJustVerified
                        ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/30'
                        : done
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {idx + 1}. {exp.title}
                        </span>
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {exp.instruction}
                      </p>
                    </div>
                    <p className="mt-2 border-t border-[var(--border-subtle)] pt-1.5 text-[11px] text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-secondary)]">Watch for:</span>{' '}
                      {exp.observation}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
