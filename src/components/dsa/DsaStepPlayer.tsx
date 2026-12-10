import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Gauge,
  MessageCircle,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { LabShell, type LabPreset, type TelemetryMetric } from '@/components/lab/LabShell';
import type { ExperimentStep } from '@/types/course';

export interface DsaTraceStep {
  narration: string;
  activeLine: number;
  variables?: Record<string, string | number>;
  badge?: string;
}

interface DsaStepPlayerProps<T extends DsaTraceStep> {
  lessonSlug: string;
  title: string;
  subtitle: string;
  experiments: ExperimentStep[];
  presets?: LabPreset[];
  activePreset?: string;
  onSelectPreset?: (id: string) => void;
  onReset?: () => void;
  telemetry?: (step: T, stepIndex: number) => TelemetryMetric[];
  steps: T[];
  codeLines: string[];
  controlsBar?: React.ReactNode;
  renderVisual: (step: T, stepIndex: number) => React.ReactNode;
  onStepChange?: (step: T, stepIndex: number) => void;
  traceKey?: string | number;
}

const SPEEDS = [0.5, 1, 2, 3] as const;

export function DsaStepPlayer<T extends DsaTraceStep>({
  lessonSlug,
  title,
  subtitle,
  experiments,
  presets,
  activePreset,
  onSelectPreset,
  onReset,
  telemetry,
  steps,
  codeLines,
  controlsBar,
  renderVisual,
  onStepChange,
  traceKey,
}: DsaStepPlayerProps<T>) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);

  const safeIdx = steps.length > 0 ? Math.min(stepIdx, steps.length - 1) : 0;
  const currentStep = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [traceKey]);

  useEffect(() => {
    if (!currentStep) return;
    onStepChange?.(currentStep, safeIdx);
  }, [safeIdx, currentStep, onStepChange]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.round(900 / speed);
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, steps.length, speed]);

  const handleToggleRun = () => {
    if (steps.length <= 1) return;
    if (!isPlaying && safeIdx >= steps.length - 1) {
      setStepIdx(0);
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(0);
    onReset?.();
  };

  const resolvedTelemetry =
    currentStep && telemetry ? telemetry(currentStep, safeIdx) : [];

  return (
    <LabShell
      lessonSlug={lessonSlug}
      title={title}
      subtitle={subtitle}
      experiments={experiments}
      presets={presets}
      activePreset={activePreset}
      onSelectPreset={onSelectPreset}
      isRunning={isPlaying}
      onToggleRun={handleToggleRun}
      onReset={handleReset}
      telemetry={resolvedTelemetry}
      statusText={currentStep ? currentStep.narration : undefined}
    >
      <div className="space-y-4">
        {controlsBar && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            {controlsBar}
          </div>
        )}

        {/* Main Visual Canvas */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 overflow-x-auto">
          {currentStep && renderVisual(currentStep, safeIdx)}
        </div>

        {/* Time-Travel Scrubber & Speed Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              disabled={safeIdx === 0}
              aria-label="Jump to first step"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              disabled={safeIdx === 0}
              aria-label="Step backward"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleToggleRun}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700 cursor-pointer"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : safeIdx >= steps.length - 1 ? 'Replay' : 'Step Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              disabled={safeIdx >= steps.length - 1}
              aria-label="Step forward"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(Math.max(0, steps.length - 1));
              }}
              disabled={safeIdx >= steps.length - 1}
              aria-label="Jump to last step"
              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-1 items-center gap-3 min-w-[180px]">
            <input
              type="range"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={safeIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              aria-label="Algorithm timeline scrubber"
              className="w-full accent-violet-600 cursor-pointer"
            />
            <span className="font-mono text-[11px] font-bold text-[var(--text-secondary)] whitespace-nowrap">
              Step {steps.length > 0 ? safeIdx + 1 : 0}/{steps.length}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-0.5">
            <Gauge className="ml-1.5 h-3 w-3 text-[var(--text-muted)]" />
            {SPEEDS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                  speed === sp
                    ? 'bg-violet-600 text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>

        {/* Dual-Coding Split: Plain-English Narrator + Synchronized Code Trace */}
        {currentStep && (
          <div className="grid gap-3 lg:grid-cols-[1fr_1.1fr]">
            <div className="rounded-xl border border-violet-500/25 bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    <MessageCircle className="h-3.5 w-3.5" />
                    What&apos;s Happening Right Now
                  </span>
                  {currentStep.badge && (
                    <span className="rounded-full bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-600 dark:text-violet-300">
                      {currentStep.badge}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs sm:text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                  {currentStep.narration}
                </p>
              </div>

              {currentStep.variables && Object.keys(currentStep.variables).length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
                  {Object.entries(currentStep.variables).map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-2 py-0.5 font-mono text-[11px]"
                    >
                      <span className="text-[var(--text-muted)]">{k}=</span>
                      <strong className="text-[var(--text-primary)]">{String(v)}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[#0d1117] p-3 text-slate-200 font-mono text-[11px] overflow-x-auto">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
                <Code2 className="h-3 w-3 text-violet-400" />
                Live Synchronized Pseudocode
              </div>
              <div className="space-y-0.5">
                {codeLines.map((line, idx) => {
                  const isActive = idx === currentStep.activeLine;
                  return (
                    <div
                      key={idx}
                      className={`flex gap-3 rounded px-2 py-0.5 transition-colors ${
                        isActive ? 'bg-violet-500/25 text-white font-semibold' : 'text-slate-400'
                      }`}
                    >
                      <span className="w-4 text-right text-slate-600 select-none shrink-0">
                        {idx + 1}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </LabShell>
  );
}
