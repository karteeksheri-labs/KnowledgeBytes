import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Link2, Link2Off, Database, AlertCircle } from 'lucide-react';

export const CapPacelcLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<'CP' | 'AP'>('CP');
  const [partitioned, setPartitioned] = useState(false);
  const [dcAValue, setDcAValue] = useState('price=$49');
  const [dcBValue, setDcBValue] = useState('price=$49');
  const [writeCounter, setWriteCounter] = useState(1);
  const [dcBReadError, setDcBReadError] = useState(false);
  const [divergent, setDivergent] = useState(false);
  const [statusText, setStatusText] = useState(
    'Network link healthy. Toggle CP vs AP and try cutting the link between DC-A and DC-B.'
  );

  const togglePartition = () => {
    const next = !partitioned;
    setPartitioned(next);
    setDcBReadError(false);
    if (!next && dcAValue !== dcBValue) {
      // Heal: reconcile
      setDcBValue(dcAValue);
      setDivergent(false);
      setStatusText(`Link healed! Reconciled divergent state to "${dcAValue}" via LWW / merge.`);
    } else if (next) {
      setStatusText(
        `NETWORK PARTITION! Cross-DC link cut. ${
          mode === 'CP'
            ? 'CP mode keeps DC-B offline to prevent split-brain.'
            : 'AP mode keeps both DCs writable (risking divergence).'
        }`
      );
    } else {
      setStatusText('Link healed cleanly. Both DCs match.');
    }
  };

  const writeDcA = () => {
    const nextVal = `price=$${50 + writeCounter * 5}`;
    setWriteCounter((c) => c + 1);
    setDcAValue(nextVal);
    if (!partitioned) {
      setDcBValue(nextVal);
      setDivergent(false);
      completeExperiment(lesson.slug, 'exp-cap-1');
      setStatusText(
        mode === 'CP'
          ? `EC (Healthy Sync): Replicated "${nextVal}" to DC-B synchronously (85ms RTT).`
          : `EL (Healthy Async): Acked "${nextVal}" locally at DC-A (2ms) and shipped async to DC-B.`
      );
    } else {
      setDivergent(true);
      setStatusText(
        `Wrote "${nextVal}" to DC-A (majority side) during partition. DC-B could not receive it.`
      );
    }
  };

  const writeDcB = () => {
    if (partitioned && mode === 'CP') {
      setDcBReadError(true);
      setStatusText('CP REJECTION (503): DC-B cannot reach quorum across partition; write refused!');
      return;
    }
    const nextVal = `price=$${90 + writeCounter}`;
    setWriteCounter((c) => c + 1);
    setDcBValue(nextVal);
    setDcBReadError(false);
    if (!partitioned) {
      setDcAValue(nextVal);
      setDivergent(false);
      setStatusText(`Wrote "${nextVal}" to DC-B and synced to DC-A.`);
    } else {
      setDivergent(true);
      completeExperiment(lesson.slug, 'exp-cap-3');
      setStatusText(
        `AP SPLIT WRITE: DC-B accepted "${nextVal}" while partitioned! DC-A (${dcAValue}) ≠ DC-B (${nextVal}).`
      );
    }
  };

  const readDcB = () => {
    if (partitioned && mode === 'CP') {
      setDcBReadError(true);
      completeExperiment(lesson.slug, 'exp-cap-2');
      setStatusText('CP REFUSAL (503): DC-B refuses read rather than risk returning stale data.');
      return;
    }
    setDcBReadError(false);
    setStatusText(
      partitioned && divergent
        ? `AP STALE READ: DC-B served "${dcBValue}" (stale vs DC-A's "${dcAValue}") with 100% availability!`
        : `Read "${dcBValue}" from DC-B.`
    );
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="CAP Theorem & PACELC Partition Simulator"
      subtitle="Cut the WAN fiber between datacenters to experience CP vs. AP and healthy Latency vs. Consistency"
      experiments={lesson.experiments}
      presets={[
        { id: 'CP', label: 'CP / PC-EC (Consistent)' },
        { id: 'AP', label: 'AP / PA-EL (Available)' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => {
        setMode(id as 'CP' | 'AP');
        setDcBReadError(false);
      }}
      onReset={() => {
        setPartitioned(false);
        setDcAValue('price=$49');
        setDcBValue('price=$49');
        setDivergent(false);
        setDcBReadError(false);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Network Link', value: partitioned ? 'PARTITIONED' : 'CONNECTED', tone: partitioned ? 'bad' : 'good' },
        { label: 'Policy', value: mode === 'CP' ? 'CP / PC-EC' : 'AP / PA-EL' },
        {
          label: 'Write Latency (Healthy)',
          value: mode === 'CP' ? '85 ms (Sync)' : '2 ms (Local)',
        },
        {
          label: 'State Consistency',
          value: divergent ? 'DIVERGED' : 'IN SYNC',
          tone: divergent ? 'warn' : 'good',
        },
      ]}
    >
      <div className="space-y-5">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={togglePartition}
            className={`inline-flex items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              partitioned
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {partitioned ? (
              <>
                <Link2 className="h-4 w-4" /> Heal Network Link
              </>
            ) : (
              <>
                <Link2Off className="h-4 w-4" /> Cut Network Link (Trigger Partition)
              </>
            )}
          </button>
        </div>

        <TopologyCanvas
          height={150}
          viewBoxHeight={150}
          ariaLabel="Cross-datacenter replication and partition link"
          nodes={[
            { id: 'dca', x: 165, y: 75, label: 'DC-A (US-East)', sublabel: dcAValue, status: 'healthy' },
            {
              id: 'dcb',
              x: 595,
              y: 75,
              label: 'DC-B (EU-West)',
              sublabel: partitioned && mode === 'CP' ? '503 Refused' : dcBValue,
              status: partitioned && mode === 'CP' ? 'error' : divergent ? 'warn' : 'healthy',
            },
          ]}
          edges={[
            {
              from: 'dca',
              to: 'dcb',
              label: partitioned ? '⚡ FIBER CUT (PARTITION)' : mode === 'CP' ? 'Sync EC (85ms)' : 'Async EL (2ms)',
              active: !partitioned,
              dashed: partitioned,
              tone: partitioned ? 'error' : mode === 'CP' ? 'normal' : 'success',
              bidirectional: !partitioned,
            },
          ]}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {/* DC-A */}
          <div className="rounded-xl border border-blue-500/40 bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold">
                <Database className="h-4 w-4 text-blue-500" />
                Datacenter A (US-East · Majority)
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                ONLINE
              </span>
            </div>
            <div className="mt-3 rounded-lg bg-[var(--bg-elevated)] p-3 font-mono text-sm font-bold">
              {dcAValue}
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={writeDcA}
                className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                Write to DC-A
              </button>
            </div>
          </div>

          {/* DC-B */}
          <div
            className={`rounded-xl border p-4 ${
              dcBReadError
                ? 'border-rose-500 bg-rose-500/10'
                : divergent
                ? 'border-amber-500 bg-amber-500/10'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold">
                <Database className="h-4 w-4 text-indigo-500" />
                Datacenter B (EU-West · Minority)
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  partitioned && mode === 'CP'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {partitioned && mode === 'CP' ? 'CP UNAVAILABLE' : 'ONLINE'}
              </span>
            </div>

            <div className="mt-3 rounded-lg bg-[var(--bg-elevated)] p-3 font-mono text-sm font-bold flex items-center justify-between">
              <span>{dcBReadError ? '503 Unavailable (CP)' : dcBValue}</span>
              {divergent && !dcBReadError && <AlertCircle className="h-4 w-4 text-amber-500" />}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={readDcB}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold hover:border-[var(--border-strong)] cursor-pointer"
              >
                Read from DC-B
              </button>
              <button
                type="button"
                onClick={writeDcB}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold hover:border-[var(--border-strong)] cursor-pointer"
              >
                Write to DC-B
              </button>
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};
