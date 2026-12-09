import React, { useMemo, useRef, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  assignKeysToRing,
  buildVirtualRing,
  computeLoadDistribution,
  type RingNode,
} from './engines/consistentHashEngine';
import { Plus, Trash2 } from 'lucide-react';

const NODE_PALETTE: RingNode[] = [
  { id: 'node-a', label: 'Node A', color: '#2563eb' },
  { id: 'node-b', label: 'Node B', color: '#059669' },
  { id: 'node-c', label: 'Node C', color: '#d97706' },
  { id: 'node-d', label: 'Node D', color: '#7c3aed' },
  { id: 'node-e', label: 'Node E', color: '#dc2626' },
];

const SAMPLE_KEYS = Array.from({ length: 30 }, (_, i) => `user:${100 + i}`);

function polarToXY(angleDeg: number, radius: number, cx = 150, cy = 150) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export const ConsistentHashingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [activeCount, setActiveCount] = useState(3);
  const [vnodesPerNode, setVnodesPerNode] = useState(4);
  const [keysMoved, setKeysMoved] = useState(0);
  const prevAssignmentsRef = useRef<Record<string, string>>({});

  const activeNodes = useMemo(() => NODE_PALETTE.slice(0, activeCount), [activeCount]);
  const ring = useMemo(
    () => buildVirtualRing(activeNodes, vnodesPerNode),
    [activeNodes, vnodesPerNode]
  );
  const assignments = useMemo(() => assignKeysToRing(SAMPLE_KEYS, ring), [ring]);
  const { counts, stdDev } = useMemo(
    () => computeLoadDistribution(activeNodes, assignments),
    [activeNodes, assignments]
  );

  const updateTopology = (nextCount: number, nextVnodes: number) => {
    const prevMap: Record<string, string> = {};
    for (const a of assignments) prevMap[a.key] = a.assignedNodeId;
    prevAssignmentsRef.current = prevMap;

    const nextRing = buildVirtualRing(NODE_PALETTE.slice(0, nextCount), nextVnodes);
    const nextAssignments = assignKeysToRing(SAMPLE_KEYS, nextRing);
    let moved = 0;
    for (const a of nextAssignments) {
      if (prevMap[a.key] && prevMap[a.key] !== a.assignedNodeId) moved++;
    }
    setKeysMoved(moved);
    setActiveCount(nextCount);
    setVnodesPerNode(nextVnodes);
    if (nextVnodes === 1) completeExperiment(lesson.slug, 'exp-ch-1');
    if (nextVnodes >= 16) completeExperiment(lesson.slug, 'exp-ch-2');
    if (nextCount > activeCount) completeExperiment(lesson.slug, 'exp-ch-3');
  };

  const movedPct = Math.round((keysMoved / SAMPLE_KEYS.length) * 100);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Interactive Consistent Hashing Ring"
      subtitle="Add/remove servers and tune virtual nodes to watch key movement (~1/N) and load-skew smoothing"
      experiments={lesson.experiments}
      onReset={() => {
        setKeysMoved(0);
        setActiveCount(3);
        setVnodesPerNode(4);
      }}
      statusText={`Cluster has ${activeCount} physical nodes × ${vnodesPerNode} vnodes = ${ring.length} ring points. Last change moved ${keysMoved}/${SAMPLE_KEYS.length} keys (${movedPct}%).`}
      telemetry={[
        { label: 'Physical Nodes', value: String(activeCount) },
        { label: 'Virtual Nodes / Server', value: String(vnodesPerNode) },
        {
          label: 'Load Skew (StdDev)',
          value: String(stdDev),
          tone: stdDev > 4 ? 'warn' : 'good',
        },
        { label: 'Keys Moved on Change', value: `${keysMoved} (${movedPct}%)` },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-[320px_1fr] items-center">
        {/* SVG 360° Ring */}
        <div className="flex justify-center">
          <svg
            viewBox="0 0 300 300"
            className="h-72 w-72 overflow-visible"
            aria-label="Consistent Hashing Ring"
          >
            <circle
              cx={150}
              cy={150}
              r={105}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth={2}
              strokeDasharray="4 4"
            />
            <text
              x={150}
              y={146}
              textAnchor="middle"
              className="fill-[var(--text-primary)] font-mono text-xs font-bold"
            >
              2^32 Hash Space
            </text>
            <text
              x={150}
              y={164}
              textAnchor="middle"
              className="fill-[var(--text-muted)] font-mono text-[10px]"
            >
              Clockwise Lookup →
            </text>

            {/* Key Dots (inner orbit) */}
            {assignments.map((a) => {
              const owner = activeNodes.find((n) => n.id === a.assignedNodeId);
              const pos = polarToXY(a.angle, 85);
              return (
                <circle
                  key={a.key}
                  cx={pos.x}
                  cy={pos.y}
                  r={3.5}
                  fill={owner?.color ?? '#9ca3af'}
                  opacity={0.75}
                >
                  <title>{`${a.key} (${a.angle}°) → ${owner?.label}`}</title>
                </circle>
              );
            })}

            {/* Virtual Node Tokens (ring perimeter) */}
            {ring.map((vn) => {
              const pos = polarToXY(vn.angle, 105);
              return (
                <g key={`${vn.nodeId}-${vn.vnodeIndex}`}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={6.5}
                    fill={vn.color}
                    stroke="var(--bg-surface)"
                    strokeWidth={2}
                  >
                    <title>{`${vn.label} vnode #${vn.vnodeIndex} (${vn.angle}°)`}</title>
                  </circle>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Controls & Distribution Bars */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <button
              type="button"
              onClick={() => updateTopology(Math.min(5, activeCount + 1), vnodesPerNode)}
              disabled={activeCount >= 5}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Server
            </button>
            <button
              type="button"
              onClick={() => updateTopology(Math.max(2, activeCount - 1), vnodesPerNode)}
              disabled={activeCount <= 2}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove Server
            </button>

            <label className="flex-1 min-w-[180px] space-y-1 pl-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold">Virtual Nodes / Server</span>
                <span className="font-mono font-bold">{vnodesPerNode}</span>
              </div>
              <input
                type="range"
                min={1}
                max={32}
                step={1}
                value={vnodesPerNode}
                onChange={(e) => updateTopology(activeCount, Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </label>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Key Distribution Across {SAMPLE_KEYS.length} Keys
            </div>
            {activeNodes.map((n) => {
              const count = counts[n.id] ?? 0;
              const pct = Math.round((count / SAMPLE_KEYS.length) * 100);
              return (
                <div key={n.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: n.color }} />
                      {n.label}
                    </span>
                    <span className="font-mono">
                      {count} keys ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: n.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </LabShell>
  );
};
