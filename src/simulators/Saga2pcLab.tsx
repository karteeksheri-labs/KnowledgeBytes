import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Play, RotateCcw, ShieldAlert } from 'lucide-react';

type Protocol = 'saga' | '2pc';
type StepStatus = 'idle' | 'locked' | 'committed' | 'failed' | 'compensated';

interface ServiceNode {
  name: string;
  status: StepStatus;
}

export const Saga2pcLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [protocol, setProtocol] = useState<Protocol>('saga');
  const [inventoryShouldFail, setInventoryShouldFail] = useState(true);
  const [coordinatorCrashed, setCoordinatorCrashed] = useState(false);
  const [services, setServices] = useState<ServiceNode[]>([
    { name: '1. Order DB', status: 'idle' },
    { name: '2. Payment API', status: 'idle' },
    { name: '3. Inventory DB', status: 'idle' },
    { name: '4. Shipping', status: 'idle' },
  ]);
  const [statusText, setStatusText] = useState(
    'Compare Two-Phase Commit (blocking locks) vs. Saga Orchestration (compensating rollbacks).'
  );

  const resetNodes = () => {
    setCoordinatorCrashed(false);
    setServices([
      { name: '1. Order DB', status: 'idle' },
      { name: '2. Payment API', status: 'idle' },
      { name: '3. Inventory DB', status: 'idle' },
      { name: '4. Shipping', status: 'idle' },
    ]);
  };

  const runWorkflow = () => {
    setCoordinatorCrashed(false);
    if (protocol === '2pc') {
      if (inventoryShouldFail) {
        setServices([
          { name: '1. Order DB', status: 'locked' },
          { name: '2. Payment API', status: 'locked' },
          { name: '3. Inventory DB', status: 'failed' },
          { name: '4. Shipping', status: 'idle' },
        ]);
        setStatusText(
          '2PC Phase 1: Order & Payment locked rows; Inventory voted ABORT! Coordinator sends Rollback across all locks.'
        );
      } else {
        setServices([
          { name: '1. Order DB', status: 'committed' },
          { name: '2. Payment API', status: 'committed' },
          { name: '3. Inventory DB', status: 'committed' },
          { name: '4. Shipping', status: 'committed' },
        ]);
        setStatusText('2PC Phase 1 Prepare → Phase 2 Commit: All 4 databases committed atomically.');
      }
      return;
    }

    // SAGA Orchestrator
    if (inventoryShouldFail) {
      completeExperiment(lesson.slug, 'exp-saga-2');
      setServices([
        { name: '1. Order DB', status: 'compensated' },
        { name: '2. Payment API', status: 'compensated' },
        { name: '3. Inventory DB', status: 'failed' },
        { name: '4. Shipping', status: 'idle' },
      ]);
      setStatusText(
        'SAGA ROLLBACK: Order & Payment committed locally → Inventory FAILED → Orchestrator ran Refund Payment & Cancel Order!'
      );
    } else {
      completeExperiment(lesson.slug, 'exp-saga-3');
      setServices([
        { name: '1. Order DB', status: 'committed' },
        { name: '2. Payment API', status: 'committed' },
        { name: '3. Inventory DB', status: 'committed' },
        { name: '4. Shipping', status: 'committed' },
      ]);
      setStatusText('SAGA COMPLETE: All 4 local ACID steps succeeded sequentially with zero cross-service locks.');
    }
  };

  const crash2pcCoordinator = () => {
    setProtocol('2pc');
    setCoordinatorCrashed(true);
    completeExperiment(lesson.slug, 'exp-saga-1');
    setServices([
      { name: '1. Order DB', status: 'locked' },
      { name: '2. Payment API', status: 'locked' },
      { name: '3. Inventory DB', status: 'locked' },
      { name: '4. Shipping', status: 'locked' },
    ]);
    setStatusText(
      'COORDINATOR CRASHED IN PHASE 1! All 4 participants voted YES and hold exclusive row locks indefinitely until recovery!'
    );
  };

  const badgeStyle = (s: StepStatus) => {
    switch (s) {
      case 'committed':
        return 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
      case 'locked':
        return 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300';
      case 'failed':
        return 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
      case 'compensated':
        return 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-300';
      default:
        return 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]';
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="2PC vs. Saga Orchestrator Workflow Lab"
      subtitle="Inject downstream failures or coordinator crashes to see blocking locks vs. semantic compensation"
      experiments={lesson.experiments}
      presets={[
        { id: 'saga', label: 'Saga Orchestrator' },
        { id: '2pc', label: 'Two-Phase Commit (2PC)' },
      ]}
      activePreset={protocol}
      onSelectPreset={(id) => {
        setProtocol(id as Protocol);
        resetNodes();
      }}
      onReset={resetNodes}
      statusText={statusText}
      telemetry={[
        { label: 'Protocol', value: protocol === 'saga' ? 'Saga (Async)' : '2PC (Blocking)' },
        {
          label: 'Inventory Health',
          value: inventoryShouldFail ? 'FAILING' : 'HEALTHY',
          tone: inventoryShouldFail ? 'bad' : 'good',
        },
        {
          label: 'Locks Held',
          value: services.some((s) => s.status === 'locked') ? 'BLOCKING LOCKS' : 'None',
          tone: services.some((s) => s.status === 'locked') ? 'bad' : 'good',
        },
        { label: 'Coordinator', value: coordinatorCrashed ? 'CRASHED' : 'Active', tone: coordinatorCrashed ? 'bad' : 'good' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={runWorkflow}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" /> Start Checkout Flow
          </button>

          <button
            type="button"
            onClick={() => setInventoryShouldFail((v) => !v)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              inventoryShouldFail
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            Inventory Service: {inventoryShouldFail ? 'Force Failure' : 'Healthy'}
          </button>

          {protocol === '2pc' && (
            <button
              type="button"
              onClick={crash2pcCoordinator}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Crash Coordinator After Prepare
            </button>
          )}

          <button
            type="button"
            onClick={resetNodes}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          {services.map((svc) => (
            <div key={svc.name} className={`rounded-xl border-2 p-4 transition-all ${badgeStyle(svc.status)}`}>
              <div className="text-xs font-bold">{svc.name}</div>
              <div className="mt-2 font-mono text-xs font-extrabold uppercase">{svc.status}</div>
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};
