import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  generateFenwickPrefixSteps,
  generateSegmentQuerySteps,
  simulateBloomFilter,
} from './engines/module5Engines';

export const SegmentTreeLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arr, setArr] = useState([2, 5, 1, 4, 9, 3, 6, 8]);
  const [ql, setQl] = useState(1);
  const [qr, setQr] = useState(5);

  const steps = useMemo(
    () => generateSegmentQuerySteps(arr, Math.min(ql, qr), Math.max(ql, qr)),
    [arr, ql, qr]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Segment Tree Range-Sum Query Visualizer"
      subtitle="Watch O(log n) interval queries grab whole precomputed segments instead of scanning element by element"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${arr.join(',')}-${ql}-${qr}`}
      codeLines={[
        'query(node, l, r, ql, qr):',
        '  if qr < l or ql > r: return 0  // outside',
        '  if ql <= l and r <= qr: return tree[node] // whole!',
        '  mid = (l + r) / 2',
        '  return query(left, l, mid) + query(right, mid+1, r)',
      ]}
      onStepChange={(s) => {
        if (s.acceptedNodeIndices.length > 0) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.acceptedNodeIndices.length >= 2) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Query Range', value: `[${Math.min(ql, qr)}..${Math.max(ql, qr)}]` },
        { label: 'Segments Used', value: String(s.acceptedNodeIndices.length), tone: 'good' },
        { label: 'Running Sum', value: String(s.runningSum), tone: 'good' },
        { label: 'Query Complexity', value: 'O(log n)' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <label className="font-semibold">
              L:
              <select
                value={ql}
                onChange={(e) => setQl(Number(e.target.value))}
                className="ml-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              >
                {arr.map((_, i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </label>
            <label className="font-semibold">
              R:
              <select
                value={qr}
                onChange={(e) => setQr(Number(e.target.value))}
                className="ml-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              >
                {arr.map((_, i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = [...arr];
              next[3] = next[3] === 4 ? 12 : 4;
              setArr(next);
              completeExperiment(lesson.slug, lesson.experiments[2].id);
            }}
            className="rounded-lg bg-violet-600 px-3 py-1 font-bold text-white cursor-pointer"
          >
            Point Update arr[3] ({arr[3] === 4 ? '4 → 12' : '12 → 4'})
          </button>
        </div>
      }
      renderVisual={(s) => {
        const depths = [0, 1, 2, 3];
        return (
          <div className="space-y-2">
            {depths.map((d) => {
              const rowNodes = s.nodes.filter((n) => n.depth === d);
              if (rowNodes.length === 0) return null;
              return (
                <div key={d} className="flex flex-wrap justify-center gap-1.5">
                  {rowNodes.map((n) => {
                    const isAccepted = s.acceptedNodeIndices.includes(n.nodeIdx);
                    const isPartial = s.partialNodeIndices.includes(n.nodeIdx);
                    const isActive = s.activeNodeIdx === n.nodeIdx;
                    return (
                      <div
                        key={n.nodeIdx}
                        className={`rounded-lg border px-2.5 py-1 text-center font-mono text-[11px] transition-all ${
                          isAccepted
                            ? 'border-emerald-500 bg-emerald-500/20 font-bold'
                            : isActive
                            ? 'border-violet-500 bg-violet-500/15 font-bold'
                            : isPartial
                            ? 'border-amber-500/50 bg-amber-500/10'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 opacity-75'
                        }`}
                      >
                        <div className="text-[9px] text-[var(--text-muted)]">
                          [{n.start}..{n.end}]
                        </div>
                        <div>{n.sum}</div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      }}
    />
  );
};

export const FenwickTreeLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arr] = useState([3, 2, -1, 6, 5, 4, -3, 3]);
  const [targetIdx, setTargetIdx] = useState(7);

  const steps = useMemo(
    () => generateFenwickPrefixSteps(arr, targetIdx),
    [arr, targetIdx]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Fenwick Tree (Binary Indexed Tree) Bit-Jump Visualizer"
      subtitle="See how stripping the lowest set bit (idx -= idx & -idx) hops across power-of-2 ranges in O(log n)"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={targetIdx}
      codeLines={[
        'sum = 0',
        'while idx > 0:',
        '  sum += BIT[idx]   // add range of size (idx & -idx)',
        '  idx -= (idx & -idx)',
        'return sum',
      ]}
      onStepChange={(s) => {
        if (s.visitedBitIndices.length >= 2) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.currentIdx === 0 || s.visitedBitIndices.length >= 3) {
          completeExperiment(lesson.slug, lesson.experiments[1].id);
        }
      }}
      telemetry={(s) => [
        { label: 'Target Prefix', value: `1..${targetIdx}` },
        { label: 'BIT Hops Taken', value: String(s.visitedBitIndices.length), tone: 'good' },
        { label: 'Prefix Sum', value: String(s.sum), tone: 'good' },
        { label: 'Memory Overhead', value: 'N + 1 ints (1×)' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">Prefix End Index (1-based):</span>
          {[3, 6, 7, 8].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTargetIdx(idx);
                if (idx === 8) completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className={`rounded-lg px-2.5 py-1 font-mono font-bold cursor-pointer ${
                targetIdx === idx
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              idx = {idx} ({idx.toString(2)})
            </button>
          ))}
        </div>
      }
      renderVisual={(s) => (
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 py-2">
          {s.bit.slice(1).map((val, zeroIdx) => {
            const bitIdx = zeroIdx + 1;
            const hit = s.visitedBitIndices.includes(bitIdx);
            const lsb = bitIdx & -bitIdx;
            return (
              <div
                key={bitIdx}
                className={`rounded-xl border-2 p-2.5 text-center font-mono transition-all ${
                  hit
                    ? 'border-emerald-500 bg-emerald-500/20 scale-105'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="text-[10px] text-[var(--text-muted)]">BIT[{bitIdx}]</div>
                <div className="text-base font-extrabold">{val}</div>
                <div className="text-[9px] text-violet-600 dark:text-violet-400">
                  covers {lsb}
                </div>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const ProbabilisticDsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [items, setItems] = useState(['stripe.com', 'github.com', 'openai.com']);
  const [bitSize, setBitSize] = useState(16);
  const [query, setQuery] = useState('github.com');
  const [newItem, setNewItem] = useState('');

  const sim = useMemo(
    () => simulateBloomFilter(items, bitSize, query),
    [items, bitSize, query]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Bloom Filter Bit-Array & False-Positive Lab"
      subtitle="See how a tiny bit array answers 'Definitely NOT present' with zero false negatives in O(k) space"
      experiments={lesson.experiments}
      onReset={() => {
        setItems(['stripe.com', 'github.com', 'openai.com']);
        setBitSize(16);
        setQuery('github.com');
      }}
      telemetry={[
        { label: 'Stored Items', value: String(items.length) },
        { label: 'Bit Array Size', value: `${bitSize} bits` },
        { label: 'Query Verdict', value: sim.mightExist ? 'MIGHT EXIST' : 'DEFINITELY NO', tone: sim.mightExist ? 'warn' : 'good' },
        { label: 'Est. False Positive', value: `${sim.falsePositiveRatePct}%` },
      ]}
      statusText={`Query "${query}" probes bits [${sim.queryPositions.join(', ')}] → ${
        sim.mightExist ? 'All bits are 1 (Might exist — or false positive!)' : 'At least one bit is 0 (Guaranteed NOT in set!)'
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <label className="font-bold">
              Test Query:
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  completeExperiment(lesson.slug, lesson.experiments[0].id);
                }}
                className="ml-1.5 w-36 rounded-lg border border-violet-500/40 bg-[var(--bg-elevated)] px-2.5 py-1 font-mono"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setBitSize((b) => (b === 16 ? 8 : 16));
                completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-semibold cursor-pointer"
            >
              Toggle Size ({bitSize} → {bitSize === 16 ? 8 : 16} bits)
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Insert domain..."
              className="w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const v = newItem.trim();
                if (v && !items.includes(v)) {
                  setItems([...items, v]);
                  setNewItem('');
                  completeExperiment(lesson.slug, lesson.experiments[1].id);
                }
              }}
              className="rounded-lg bg-violet-600 px-2.5 py-1 font-bold text-white cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="grid grid-cols-8 gap-1.5">
            {sim.bits.map((on, idx) => {
              const probed = sim.queryPositions.includes(idx);
              return (
                <div
                  key={idx}
                  className={`rounded-lg border-2 py-2 text-center font-mono text-xs font-bold ${
                    probed && on
                      ? 'border-amber-500 bg-amber-500/20'
                      : probed && !on
                      ? 'border-rose-500 bg-rose-500/20'
                      : on
                      ? 'border-emerald-500/60 bg-emerald-500/15'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-[var(--text-muted)]'
                  }`}
                >
                  <div className="text-[9px] opacity-70">[{idx}]</div>
                  <div>{on ? '1' : '0'}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </LabShell>
  );
};
