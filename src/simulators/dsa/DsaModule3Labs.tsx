import React, { useMemo, useState } from 'react';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  generateBinarySearchSteps,
  generateComparisonSortSteps,
  generateCountingSortSteps,
  generateHashTableSteps,
  type SortAlgo,
} from './engines/module3Engines';

export const HashTableLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [keys, setKeys] = useState(['alice', 'bob', 'carol', 'dave', 'eve', 'frank']);
  const [strategy, setStrategy] = useState<'chaining' | 'probing'>('chaining');
  const [newKey, setNewKey] = useState('grace');

  const steps = useMemo(
    () => generateHashTableSteps(keys, 7, strategy),
    [keys, strategy]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Hash Table & Collision Resolution Visualizer"
      subtitle="See strings hashed modulo 7 and compare Separate Chaining vs. Linear Probing under collisions"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${keys.join(',')}-${strategy}`}
      codeLines={[
        'bucket = hash(key) % numBuckets',
        'if strategy == "chaining":',
        '  buckets[bucket].append(key)',
        'else: // linear probing',
        '  while buckets[bucket] != empty:',
        '    bucket = (bucket + 1) % numBuckets',
      ]}
      onStepChange={(s) => {
        if (s.collisions > 0) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.strategy === 'probing' && s.probes > 1) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Keys Inserted', value: `${keys.length}/7` },
        { label: 'Load Factor α', value: `${(keys.length / 7).toFixed(2)}` },
        { label: 'Collisions', value: String(s.collisions), tone: s.collisions > 0 ? 'warn' : 'good' },
        { label: 'Total Probes', value: String(s.probes) },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            {(['chaining', 'probing'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStrategy(st)}
                className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
                  strategy === st
                    ? 'bg-violet-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {st === 'chaining' ? 'Separate Chaining' : 'Linear Probing'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="Add key"
              className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const k = newKey.trim();
                if (k && keys.length < 7 && !keys.includes(k)) {
                  setKeys([...keys, k]);
                  setNewKey('');
                  completeExperiment(lesson.slug, lesson.experiments[2].id);
                }
              }}
              className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 font-bold text-white cursor-pointer"
            >
              Insert Key
            </button>
          </div>
        </div>
      }
      renderVisual={(s) => (
        <div className="grid gap-2 sm:grid-cols-7">
          {s.buckets.map((b) => {
            const isTarget = s.targetBucket === b.index;
            return (
              <div
                key={b.index}
                className={`rounded-xl border p-2.5 transition-all ${
                  isTarget
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="font-mono text-[10px] font-bold text-[var(--text-muted)] mb-1.5">
                  Bucket [{b.index}]
                </div>
                <div className="space-y-1 min-h-[44px]">
                  {b.chain.length === 0 ? (
                    <div className="text-[10px] text-[var(--text-muted)] italic">empty</div>
                  ) : (
                    b.chain.map((entry) => (
                      <div
                        key={entry.key}
                        className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-bold truncate"
                      >
                        {entry.key}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const BinarySearchLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arr] = useState([3, 7, 11, 15, 19, 23, 28, 34, 41, 47, 52, 58, 64, 71, 80, 92]);
  const [target, setTarget] = useState(58);

  const steps = useMemo(() => generateBinarySearchSteps(arr, target), [arr, target]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Binary Search Halving vs. Linear Scan Visualizer"
      subtitle="Click any number in the sorted array to watch Binary Search eliminate half the possibilities each step"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={target}
      codeLines={[
        'low = 0, high = arr.length - 1',
        'while low <= high:',
        '  mid = floor((low + high) / 2)',
        '  if arr[mid] == target: return mid',
        '  if arr[mid] < target:',
        '    low = mid + 1   // discard left half',
        '  else:',
        '    high = mid - 1  // discard right half',
        'return -1',
      ]}
      onStepChange={(s) => {
        if (s.comparisons >= 2) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.foundIdx !== null && s.foundIdx >= 0) completeExperiment(lesson.slug, lesson.experiments[1].id);
        if (s.foundIdx === -1) completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: 'Target', value: String(target) },
        { label: 'Binary Comparisons', value: `${s.comparisons} / max 5`, tone: 'good' },
        { label: 'Eliminated Items', value: `${s.eliminatedCount} / ${arr.length}` },
        { label: 'Pointers', value: `L=${s.low} R=${s.high}` },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--text-secondary)]">
            Click any box below to search for it, or test a miss:
          </span>
          <button
            type="button"
            onClick={() => setTarget(50)}
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
          >
            Test Missing Value (50)
          </button>
        </div>
      }
      renderVisual={(s) => (
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 py-2">
          {s.arr.map((val, idx) => {
            const eliminated = idx < s.low || idx > s.high;
            const isMid = idx === s.mid;
            const isFound = idx === s.foundIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setTarget(val)}
                className={`rounded-xl border-2 p-2 text-center font-mono transition-all cursor-pointer ${
                  isFound
                    ? 'border-emerald-500 bg-emerald-500/20 scale-105'
                    : isMid
                    ? 'border-violet-500 bg-violet-500/20 scale-105'
                    : eliminated
                    ? 'border-[var(--border-subtle)] opacity-25'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 hover:border-violet-500/60'
                }`}
              >
                <div className="text-[9px] text-[var(--text-muted)]">
                  {isMid ? 'MID' : idx === s.low ? 'LOW' : idx === s.high ? 'HIGH' : `[${idx}]`}
                </div>
                <div className="text-sm font-extrabold">{val}</div>
              </button>
            );
          })}
        </div>
      )}
    />
  );
};

export const SortingArenaLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [algo, setAlgo] = useState<SortAlgo>('quick');
  const [datasetKey, setDatasetKey] = useState<'random' | 'reversed' | 'nearly'>('random');

  const baseArr = useMemo(() => {
    if (datasetKey === 'reversed') return [85, 72, 60, 48, 35, 24, 15, 8];
    if (datasetKey === 'nearly') return [10, 18, 25, 34, 29, 44, 52, 61];
    return [46, 18, 72, 29, 61, 12, 54, 37];
  }, [datasetKey]);

  const steps = useMemo(() => generateComparisonSortSteps(baseArr, algo), [baseArr, algo]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Comparison Sorting Visual Arena"
      subtitle="Watch Bubble, Insertion, Merge, Quick, and Heap Sort transform height bars step-by-step"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${algo}-${datasetKey}`}
      codeLines={[
        `// ${algo.toUpperCase()} SORT`,
        'pick pivot / key / split range',
        'compare elements:',
        '  swap or shift out-of-order pair',
        'lock element / merge subarrays',
        'repeat until all elements sorted',
        'return sorted array',
      ]}
      onStepChange={(s) => {
        if (s.comparisons > 0) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.sortedIndices.length === baseArr.length) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Algorithm', value: algo.toUpperCase() },
        { label: 'Comparisons', value: String(s.comparisons) },
        { label: 'Array Writes', value: String(s.writes) },
        { label: 'Locked Sorted', value: `${s.sortedIndices.length}/${baseArr.length}`, tone: 'good' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-1">
            {(['bubble', 'insertion', 'merge', 'quick', 'heap'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setAlgo(a);
                  if (a === 'merge' || a === 'quick') completeExperiment(lesson.slug, lesson.experiments[2].id);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono font-bold uppercase cursor-pointer ${
                  algo === a
                    ? 'bg-violet-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {(['random', 'nearly', 'reversed'] as const).map((dk) => (
              <button
                key={dk}
                type="button"
                onClick={() => setDatasetKey(dk)}
                className={`rounded-lg px-2.5 py-1 font-semibold capitalize cursor-pointer ${
                  datasetKey === dk
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {dk}
              </button>
            ))}
          </div>
        </div>
      }
      renderVisual={(s) => {
        const maxVal = Math.max(...s.arr, 1);
        return (
          <div className="flex items-end justify-center gap-2 sm:gap-3 h-44 pt-4">
            {s.arr.map((val, idx) => {
              const isSwap = s.swapping.includes(idx);
              const isCmp = s.comparing.includes(idx);
              const isPivot = s.pivotIdx === idx;
              const isSorted = s.sortedIndices.includes(idx);
              const hPct = Math.round((val / maxVal) * 100);
              return (
                <div key={idx} className="flex flex-col items-center gap-1 flex-1 max-w-[52px] h-full justify-end">
                  <span className="font-mono text-[11px] font-bold">{val}</span>
                  <div
                    className={`w-full rounded-t-lg transition-all duration-200 ${
                      isSwap
                        ? 'bg-rose-500'
                        : isPivot
                        ? 'bg-amber-500'
                        : isCmp
                        ? 'bg-violet-500'
                        : isSorted
                        ? 'bg-emerald-500'
                        : 'bg-blue-500/75'
                    }`}
                    style={{ height: `${Math.max(12, hPct)}%` }}
                  />
                </div>
              );
            })}
          </div>
        );
      }}
    />
  );
};

export const LinearSortingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arr, setArr] = useState([4, 2, 2, 8, 3, 3, 1, 7]);
  const steps = useMemo(() => generateCountingSortSteps(arr), [arr]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Counting Sort Linear-Time Bucket Visualizer"
      subtitle="Sort bounded integers in O(n + k) without ever comparing two items against each other"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={arr.join(',')}
      codeLines={[
        'counts = array(10, fill=0)',
        'for val of arr:',
        '  counts[val]++',
        '// emit each value counts[v] times',
        'return flattened buckets 0..9',
      ]}
      onStepChange={(s) => {
        if (s.activeIdx !== null) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.phase === 'done') completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Comparisons Made', value: '0 (Non-Comparison!)', tone: 'good' },
        { label: 'Array Size n', value: String(arr.length) },
        { label: 'Bucket Range k', value: '0..9 (10)' },
        { label: 'Phase', value: s.phase.toUpperCase() },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setArr([9, 1, 9, 0, 5, 2, 5, 1]);
              completeExperiment(lesson.slug, lesson.experiments[2].id);
            }}
            className="rounded-lg bg-violet-600 px-3 py-1 font-bold text-white cursor-pointer"
          >
            Load Duplicate-Heavy [9,1,9,0,5,2,5,1]
          </button>
          <button
            type="button"
            onClick={() => setArr([4, 2, 2, 8, 3, 3, 1, 7])}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-semibold cursor-pointer"
          >
            Reset Default
          </button>
        </div>
      }
      renderVisual={(s) => (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-center gap-2">
            {s.arr.map((v, i) => (
              <div
                key={i}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border-2 font-mono text-sm font-bold ${
                  s.phase === 'done'
                    ? 'border-emerald-500 bg-emerald-500/15'
                    : s.activeIdx === i
                    ? 'border-violet-500 bg-violet-500/20 scale-105'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                {v}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
            {s.counts.map((cnt, bucket) => (
              <div
                key={bucket}
                className={`rounded-lg border p-2 text-center font-mono ${
                  cnt > 0
                    ? 'border-violet-500/50 bg-violet-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 opacity-60'
                }`}
              >
                <div className="text-[10px] text-[var(--text-muted)]">Key {bucket}</div>
                <div className="text-sm font-extrabold">{cnt}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    />
  );
};
