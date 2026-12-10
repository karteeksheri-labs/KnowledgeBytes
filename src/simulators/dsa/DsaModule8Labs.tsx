import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  analyzeStairsDp,
  generateCoinChangeSteps,
  solveEditDistance,
  solveKnapsack,
  solveLcs,
} from './engines/module8Engines';

export const DpFoundationsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [stairsN, setStairsN] = useState(7);
  const [amount, setAmount] = useState(11);
  const coins = useMemo(() => [1, 2, 5], []);

  const stairsAnalysis = useMemo(() => analyzeStairsDp(stairsN), [stairsN]);
  const coinSteps = useMemo(() => generateCoinChangeSteps(coins, amount), [coins, amount]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Dynamic Programming: Overlapping Subproblems → Memoization → Tabulation"
      subtitle="See how naive recursion explodes by recomputing identical subproblems, while DP solves each subproblem once"
      experiments={lesson.experiments}
      steps={coinSteps}
      traceKey={`${amount}`}
      codeLines={[
        'dp = array(amount + 1, fill=∞); dp[0] = 0',
        'for a = 1 to amount:',
        '  for coin of [1, 2, 5]:',
        '    if a - coin >= 0: dp[a] = min(dp[a], dp[a - coin] + 1)',
        '  // built from smaller solved answers!',
      ]}
      onStepChange={(s) => {
        if (s.currentAmt >= 5) completeExperiment(lesson.slug, lesson.experiments[1].id);
        if (s.currentAmt === amount) completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: `Naive Stairs(${stairsN})`, value: `${stairsAnalysis.naiveCalls} calls`, tone: stairsAnalysis.naiveCalls > 40 ? 'bad' : 'warn' },
        { label: `Memoized Stairs(${stairsN})`, value: `${stairsAnalysis.memoCalls} calls`, tone: 'good' },
        { label: `Coin Change dp[${s.currentAmt}]`, value: s.dp[s.currentAmt] >= 9999 ? '∞' : `${s.dp[s.currentAmt]} coins`, tone: 'good' },
        { label: 'Target Amount', value: String(amount) },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <label className="flex items-center gap-2 font-semibold">
            Climbing Stairs N = {stairsN}:
            <input
              type="range"
              min={3}
              max={11}
              value={stairsN}
              onChange={(e) => {
                setStairsN(Number(e.target.value));
                completeExperiment(lesson.slug, lesson.experiments[0].id);
              }}
              className="accent-violet-600 cursor-pointer"
            />
            <span className="font-mono text-rose-600 dark:text-rose-400">
              {stairsAnalysis.naiveCalls} naive vs {stairsAnalysis.memoCalls} DP
            </span>
          </label>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold">Coin Target:</span>
            {[6, 11, 13].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmount(amt)}
                className={`rounded-lg px-2.5 py-1 font-mono font-bold cursor-pointer ${
                  amount === amt
                    ? 'bg-violet-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>
      }
      renderVisual={(s) => (
        <div className="space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {s.dp.map((val, idx) => {
              const isCurr = idx === s.currentAmt;
              const isSource = s.chosenCoin !== null && idx === s.currentAmt - s.chosenCoin;
              return (
                <div
                  key={idx}
                  className={`w-12 rounded-xl border-2 p-2 text-center font-mono transition-all ${
                    isCurr
                      ? 'border-violet-500 bg-violet-500/20 scale-105'
                      : isSource
                      ? 'border-emerald-500 bg-emerald-500/15'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                  }`}
                >
                  <div className="text-[9px] text-[var(--text-muted)]">dp[{idx}]</div>
                  <div className="text-sm font-extrabold">{val >= 9999 ? '∞' : val}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    />
  );
};

const KNAPSACK_ITEMS = [
  { name: 'Laptop', weight: 3, value: 40 },
  { name: 'Camera', weight: 2, value: 30 },
  { name: 'Drone', weight: 4, value: 55 },
  { name: 'Lens', weight: 1, value: 18 },
];

export const DpClassicLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [problem, setProblem] = useState<'knapsack' | 'lcs' | 'edit'>('knapsack');
  const [capacity, setCapacity] = useState(5);
  const [strA, setStrA] = useState('STONE');
  const [strB, setStrB] = useState('LONGEST');

  const knapsack = useMemo(() => solveKnapsack(KNAPSACK_ITEMS, capacity), [capacity]);
  const lcs = useMemo(() => solveLcs(strA, strB), [strA, strB]);
  const edit = useMemo(() => solveEditDistance(strA, strB), [strA, strB]);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="2D Dynamic Programming Matrix Studio: Knapsack, LCS & Edit Distance"
      subtitle="Inspect 2D DP recurrence tables and see how each cell builds directly from top, left, or diagonal neighbors"
      experiments={lesson.experiments}
      onReset={() => {
        setProblem('knapsack');
        setCapacity(5);
        setStrA('STONE');
        setStrB('LONGEST');
      }}
      telemetry={
        problem === 'knapsack'
          ? [
              { label: 'Knapsack Capacity', value: `${capacity} kg` },
              { label: 'Max Value', value: `$${knapsack.maxValue}`, tone: 'good' },
              { label: 'Items Packed', value: knapsack.chosenItems.join(', ') || 'none' },
              { label: 'Table Size', value: `${KNAPSACK_ITEMS.length + 1} × ${capacity + 1}` },
            ]
          : problem === 'lcs'
          ? [
              { label: 'String A', value: strA },
              { label: 'String B', value: strB },
              { label: 'LCS Length', value: String(lcs.length), tone: 'good' },
              { label: 'Subsequence', value: `"${lcs.subsequence}"`, tone: 'good' },
            ]
          : [
              { label: 'String A', value: strA },
              { label: 'String B', value: strB },
              { label: 'Min Edits', value: String(edit.distance), tone: 'good' },
              { label: 'Allowed Ops', value: 'Insert / Del / Sub' },
            ]
      }
      statusText={
        problem === 'knapsack'
          ? `0/1 Knapsack optimal value for ${capacity}kg = $${knapsack.maxValue} using [${knapsack.chosenItems.join(', ')}].`
          : problem === 'lcs'
          ? `Longest Common Subsequence of "${strA}" and "${strB}" is "${lcs.subsequence}" (length ${lcs.length}).`
          : `Minimum Edit Distance (Levenshtein) between "${strA}" and "${strB}" is ${edit.distance} operation(s).`
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <div className="flex gap-1.5">
            {(
              [
                { id: 'knapsack', label: '0/1 Knapsack' },
                { id: 'lcs', label: 'LCS' },
                { id: 'edit', label: 'Edit Distance' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setProblem(p.id);
                  if (p.id === 'lcs') completeExperiment(lesson.slug, lesson.experiments[1].id);
                  if (p.id === 'edit') completeExperiment(lesson.slug, lesson.experiments[2].id);
                }}
                className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
                  problem === p.id
                    ? 'bg-violet-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {problem === 'knapsack' ? (
            <label className="flex items-center gap-2 font-semibold">
              Capacity {capacity} kg:
              <input
                type="range"
                min={2}
                max={8}
                value={capacity}
                onChange={(e) => {
                  setCapacity(Number(e.target.value));
                  completeExperiment(lesson.slug, lesson.experiments[0].id);
                }}
                className="accent-violet-600 cursor-pointer"
              />
            </label>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={strA}
                maxLength={8}
                onChange={(e) => setStrA(e.target.value.toUpperCase())}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              />
              <span>→</span>
              <input
                type="text"
                value={strB}
                maxLength={8}
                onChange={(e) => setStrB(e.target.value.toUpperCase())}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              />
            </div>
          )}
        </div>

        {/* 2D DP Table */}
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          {(() => {
            const matrix =
              problem === 'knapsack' ? knapsack.dp : problem === 'lcs' ? lcs.dp : edit.dp;
            const colHeaders =
              problem === 'knapsack'
                ? Array.from({ length: capacity + 1 }, (_, w) => `${w}kg`)
                : ['∅', ...strB.split('')];
            const rowHeaders =
              problem === 'knapsack'
                ? ['∅', ...KNAPSACK_ITEMS.map((it) => `${it.name}(${it.weight}kg,$${it.value})`)]
                : ['∅', ...strA.split('')];

            return (
              <table className="mx-auto border-collapse font-mono text-xs">
                <thead>
                  <tr>
                    <th className="p-1.5 text-left text-[10px] text-[var(--text-muted)]">DP</th>
                    {colHeaders.map((ch, idx) => (
                      <th key={idx} className="p-1.5 text-center text-[10px] text-violet-600 dark:text-violet-400">
                        {ch}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.map((row, r) => (
                    <tr key={r}>
                      <td className="p-1.5 pr-3 text-[10px] font-bold text-[var(--text-secondary)] whitespace-nowrap">
                        {rowHeaders[r]}
                      </td>
                      {row.map((cell, c) => {
                        const isAnswer = r === matrix.length - 1 && c === row.length - 1;
                        return (
                          <td
                            key={c}
                            className={`h-8 w-10 border border-[var(--border-subtle)] text-center font-bold ${
                              isAnswer
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                : 'bg-[var(--bg-elevated)]/30'
                            }`}
                          >
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
        </div>
      </div>
    </LabShell>
  );
};
