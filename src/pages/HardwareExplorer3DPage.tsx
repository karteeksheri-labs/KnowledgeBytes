import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, CheckCircle2, Cpu, AlertTriangle } from 'lucide-react';
import { computerHardwareTrack } from '@/data/computerHardwareTrack';
import { useLearning } from '@/context/LearningContext';
import type { HardwareSubPart } from '@/types/course';

const Hardware3DStage = lazy(() =>
  import('@/components/hardware3d/Hardware3DStage').then((m) => ({ default: m.Hardware3DStage }))
);

const SUBSYSTEM_FILTERS: { id: string; label: string; moduleId?: string }[] = [
  { id: 'all', label: 'All 12 Components' },
  { id: 'hw-silicon', label: 'Compute Silicon', moduleId: 'hw-silicon' },
  { id: 'hw-memory', label: 'Memory & Storage', moduleId: 'hw-memory' },
  { id: 'hw-backbone', label: 'Backbone & Firmware', moduleId: 'hw-backbone' },
  { id: 'hw-power', label: 'Power, Case & I/O', moduleId: 'hw-power' },
];

export const HardwareExplorer3DPage: React.FC = () => {
  const { progress } = useLearning();
  const [subsystem, setSubsystem] = useState('all');
  const [selectedPartId, setSelectedPartId] = useState<string>(
    computerHardwareTrack.lessons[0].simulatorId
  );

  const visibleLessons = useMemo(
    () =>
      subsystem === 'all'
        ? computerHardwareTrack.lessons
        : computerHardwareTrack.lessons.filter((l) => l.moduleId === subsystem),
    [subsystem]
  );

  const subParts: HardwareSubPart[] = useMemo(
    () =>
      visibleLessons.map((l) => ({
        id: l.simulatorId,
        name: l.title,
        role: l.mentalModel,
        where: l.hardwareAnatomy?.whereItLives ?? '',
        significance: l.hardwareAnatomy?.whyItMatters ?? '',
        specs: `${l.difficulty} · ${l.hardwareAnatomy?.subParts.length ?? 4} internal parts`,
        colorHex:
          computerHardwareTrack.modules.find((m) => m.id === l.moduleId)?.accentColor ?? '#2563eb',
      })),
    [visibleLessons]
  );

  const selectedLesson =
    computerHardwareTrack.lessons.find((l) => l.simulatorId === selectedPartId) ??
    computerHardwareTrack.lessons[0];

  return (
    <div className="kb-shell py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Box className="h-3.5 w-3.5" /> FULL-PC 3D TEARDOWN EXPLORER
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Inside a Computer: Interactive 3D Hardware Assembly
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Rotate the 3D PC assembly, toggle <strong>Explode View</strong> to separate every layer,
            and click any component to inspect its role and open its deep-dive 3D lab.
          </p>
        </div>

        <Link
          to={`/courses/computer-hardware/lessons/${selectedLesson.slug}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:opacity-95"
        >
          Explore {selectedLesson.title.split('(')[0].trim()} 3D Lab
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Subsystem Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {SUBSYSTEM_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setSubsystem(f.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              subsystem === f.id
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 3D Full PC Stage + Sticky Inspector Cockpit */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(360px,0.85fr)] items-start">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-14 text-center font-mono text-xs text-[var(--text-muted)]">
              Initializing 3D Hardware Assembly...
            </div>
          }
        >
          <Hardware3DStage
            modelId="full-pc"
            title="Full Desktop Computer 3D Assembly"
            subParts={subParts}
            selectedPartId={selectedPartId}
            onSelectPart={setSelectedPartId}
            height={480}
          />
        </Suspense>

        {/* Selected Component Detailed Anatomy Strip */}
        <aside className="xl:sticky xl:top-20 space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                SELECTED COMPONENT #{String(selectedLesson.order).padStart(2, '0')}
              </span>
              {progress.completedLessons.includes(selectedLesson.slug) && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
              {selectedLesson.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{selectedLesson.subtitle}</p>

            <div className="grid gap-3 pt-2 text-xs">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
                <div className="font-bold text-[var(--text-primary)]">Where It Lives</div>
                <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                  {selectedLesson.hardwareAnatomy?.whereItLives}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
                <div className="font-bold text-[var(--text-primary)]">Why It Matters</div>
                <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                  {selectedLesson.hardwareAnatomy?.whyItMatters}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 p-4 space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" /> Common Failure Symptoms
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                {selectedLesson.hardwareAnatomy?.failureSymptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={`/courses/computer-hardware/lessons/${selectedLesson.slug}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95"
            >
              Open Dedicated 3D Model &amp; Simulator <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
