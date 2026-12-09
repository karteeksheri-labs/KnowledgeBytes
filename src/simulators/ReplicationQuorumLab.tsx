import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  isStrongQuorum,
  performQuorumRead,
  performQuorumWrite,
  type ReplicaNodeState,
} from './engines/quorumEngine';
import { BookOpen, Edit3 } from 'lucide-react';

const INITIAL_REPLICAS: ReplicaNodeState[] = [
  { id: 'r1', label: 'Replica 1', version: 1, value: 'v1:init', lagMs: 20, healthy: true },
  { id: 'r2', label: 'Replica 2', version: 1, value: 'v1:init', lagMs: 40, healthy: true },
  { id: 'r3', label: 'Replica 3', version: 1, value: 'v1:init', lagMs: 600, healthy: true },
];

export const ReplicationQuorumLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [nodes, setNodes] = useState<ReplicaNodeState[]>(INITIAL_REPLICAS);
  const [w, setW] = useState(1);
  const [r, setR] = useState(1);
  const [globalVersion, setGlobalVersion] = useState(1);
  const [readRepair, setReadRepair] = useState(true);
  const [lastRead, setLastRead] = useState<{ val: string; ver: number; stale: boolean } | null>(null);
  const [statusText, setStatusText] = useState(
    'N=3 replicas. Notice Replica 3 has 600ms async lag. Tune W & R to test stale reads vs. strong overlap.'
  );

  const n = nodes.length;
  const strongOverlap = isStrongQuorum(n, w, r);

  const doWrite = () => {
    const nextVer = globalVersion + 1;
    const val = `color=${['blue', 'emerald', 'amber', 'violet'][nextVer % 4]}`;
    const res = performQuorumWrite(nodes, w, val, globalVersion);
    setNodes(res.nodes);
    if (res.success) setGlobalVersion(nextVer);
    setStatusText(res.note);
  };

  const doRead = () => {
    const res = performQuorumRead(nodes, r, globalVersion, readRepair);
    setNodes(res.nodes);
    setLastRead({ val: res.value, ver: res.version, stale: res.isStale });
    if (res.isStale) completeExperiment(lesson.slug, 'exp-rep-1');
    if (strongOverlap && !res.isStale && globalVersion > 1) {
      completeExperiment(lesson.slug, 'exp-rep-2');
    }
    if (res.repairedNodes.length > 0) {
      completeExperiment(lesson.slug, 'exp-rep-3');
    }
    setStatusText(
      res.isStale
        ? `STALE READ! Got "${res.value}" (v${res.version}) while latest committed is v${globalVersion} because W+R <= N!`
        : `FRESH READ: Got "${res.value}" (v${res.version}).${
            res.repairedNodes.length > 0
              ? ` Read Repair healed [${res.repairedNodes.join(', ')}].`
              : ''
          }`
    );
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Dynamo Quorum (W + R > N) & Read Repair Lab"
      subtitle="Tune Write Quorum (W) and Read Quorum (R) across N=3 replicas with simulated replication lag"
      experiments={lesson.experiments}
      onReset={() => {
        setNodes(INITIAL_REPLICAS);
        setW(1);
        setR(1);
        setGlobalVersion(1);
        setLastRead(null);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Overlap Guarantee',
          value: strongOverlap ? `W+R=${w + r} > ${n} (Strong)` : `W+R=${w + r} <= ${n} (Eventual)`,
          tone: strongOverlap ? 'good' : 'warn',
        },
        { label: 'Latest Global Ver', value: `v${globalVersion}` },
        {
          label: 'Last Read Result',
          value: lastRead ? `v${lastRead.ver} (${lastRead.stale ? 'STALE' : 'FRESH'})` : 'None yet',
          tone: lastRead ? (lastRead.stale ? 'bad' : 'good') : 'default',
        },
        { label: 'Read Repair', value: readRepair ? 'Enabled' : 'Disabled' },
      ]}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs space-x-2">
              <span className="font-bold">Write Quorum (W):</span>
              <select
                value={w}
                onChange={(e) => setW(Number(e.target.value))}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>

            <label className="text-xs space-x-2">
              <span className="font-bold">Read Quorum (R):</span>
              <select
                value={r}
                onChange={(e) => setR(Number(e.target.value))}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setReadRepair((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                readRepair
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Read Repair: {readRepair ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={doWrite}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" /> Write New Version
            </button>
            <button
              type="button"
              onClick={doRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-bold hover:border-[var(--border-strong)] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" /> Read (R={r})
            </button>
          </div>
        </div>

        <TopologyCanvas
          height={185}
          viewBoxHeight={185}
          ariaLabel="Dynamo Quorum Coordinator to 3 Replicas"
          nodes={[
            { id: 'coord', x: 140, y: 92, label: 'Coordinator', sublabel: `W=${w} · R=${r}`, status: 'accent' },
            ...nodes.map((node, idx) => ({
              id: node.id,
              x: 560,
              y: 34 + idx * 58,
              label: node.label,
              sublabel: `v${node.version} (${node.lagMs}ms)`,
              status: (!node.healthy ? 'offline' : node.version < globalVersion ? 'warn' : 'healthy') as 'offline' | 'warn' | 'healthy',
            })),
          ]}
          edges={nodes.map((node) => ({
            from: 'coord',
            to: node.id,
            active: node.healthy,
            dashed: !node.healthy || node.version < globalVersion,
            tone: !node.healthy ? 'error' : node.version < globalVersion ? 'warn' : 'success',
          }))}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          {nodes.map((node) => {
            const lagging = node.version < globalVersion;
            return (
              <div
                key={node.id}
                className={`rounded-xl border p-4 ${
                  !node.healthy
                    ? 'border-rose-500/50 bg-rose-500/5 opacity-60'
                    : lagging
                    ? 'border-amber-500/60 bg-amber-500/10'
                    : 'border-emerald-500/40 bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{node.label}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setNodes((prev) =>
                        prev.map((x) => (x.id === node.id ? { ...x, healthy: !x.healthy } : x))
                      )
                    }
                    className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                  >
                    {node.healthy ? 'Fail' : 'Heal'}
                  </button>
                </div>
                <div className="mt-2 font-mono text-sm font-bold">
                  v{node.version} · {node.value}
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>Replication Lag: {node.lagMs}ms</span>
                  {lagging && (
                    <span className="font-bold text-amber-600 dark:text-amber-400">LAGGING</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};
