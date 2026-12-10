import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  buildHuffmanCodes,
  generateNQueensSteps,
  selectMaxActivitiesGreedy,
  type ActivityInterval,
} from './engines/module7Engines';

export const BacktrackingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [n, setN] = useState(4);

  const steps = useMemo(() => generateNQueensSteps(n), [n]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="N-Queens Backtracking & Decision-Tree Pruning Lab"
      subtitle="Watch recursion place Queens row by row, prune invalid diagonals immediately, and backtrack out of dead ends"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={n}
      codeLines={[
        'function placeQueen(row):',
        '  if row == N: return SOLVED',
        '  for col = 0 to N - 1:',
        '    if isSafe(row, col): place & recurse(row + 1)',
        '    else: prune branch immediately',
        '    removeQueen(row, col) // backtrack!',
      ]}
      onStepChange={(s) => {
        if (s.conflict) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.backtracks > 0) completeExperiment(lesson.slug, lesson.experiments[1].id);
        if (s.solved) completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: 'Board Size', value: `${n} × ${n}` },
        { label: 'Backtracks', value: String(s.backtracks), tone: s.backtracks > 0 ? 'warn' : 'default' },
        { label: 'Placed Queens', value: `${s.queens.filter((q) => q >= 0).length} / ${n}` },
        { label: 'Status', value: s.solved ? 'Solved ✓' : 'Exploring', tone: s.solved ? 'good' : 'default' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">Board Size N:</span>
          {[4, 5, 6].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setN(sz)}
              className={`rounded-lg px-3 py-1 font-mono font-bold cursor-pointer ${
                n === sz
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {sz}×{sz}
            </button>
          ))}
        </div>
      }
      renderVisual={(s) => (
        <div
          className="grid gap-1 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${s.n}, minmax(0, 1fr))`,
            maxWidth: s.n * 48,
          }}
        >
          {Array.from({ length: s.n }, (_, r) =>
            Array.from({ length: s.n }, (_, c) => {
              const hasQueen = s.queens[r] === c;
              const isTrying = s.tryingRow === r && s.tryingCol === c;
              const darkSquare = (r + c) % 2 === 1;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`flex h-11 items-center justify-center rounded-md border font-mono text-base font-bold transition-all ${
                    isTrying && s.conflict
                      ? 'border-rose-500 bg-rose-500/30'
                      : hasQueen
                      ? 'border-emerald-500 bg-emerald-500/25'
                      : darkSquare
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {hasQueen ? '♛' : isTrying && s.conflict ? '✕' : ''}
                </div>
              );
            })
          )}
        </div>
      )}
    />
  );
};

const ACTIVITIES: ActivityInterval[] = [
  { id: 'A1', start: 1, end: 4 },
  { id: 'A2', start: 3, end: 5 },
  { id: 'A3', start: 0, end: 6 },
  { id: 'A4', start: 5, end: 7 },
  { id: 'A5', start: 3, end: 9 },
  { id: 'A6', start: 5, end: 9 },
  { id: 'A7', start: 6, end: 10 },
  { id: 'A8', start: 8, end: 11 },
];

export const GreedyHuffmanLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [text, setText] = useState('ABRACADABRA');

  const chosen = useMemo(() => selectMaxActivitiesGreedy(ACTIVITIES), []);
  const huffman = useMemo(() => buildHuffmanCodes(text), [text]);
  const chosenIds = new Set(chosen.map((a) => a.id));

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Greedy Interval Scheduler & Huffman Compression Lab"
      subtitle="See how always picking the earliest-finishing meeting and shortest prefix-free codes for frequent letters yields global optima"
      experiments={lesson.experiments}
      onReset={() => setText('ABRACADABRA')}
      telemetry={[
        { label: 'Max Non-Overlapping', value: `${chosen.length} / ${ACTIVITIES.length}`, tone: 'good' },
        { label: 'Fixed-Width Bits', value: `${huffman.fixedBits} bits` },
        { label: 'Huffman Bits', value: `${huffman.huffmanBits} bits`, tone: 'good' },
        {
          label: 'Space Saved',
          value: `${Math.max(0, Math.round((1 - huffman.huffmanBits / Math.max(1, huffman.fixedBits)) * 100))}%`,
          tone: 'good',
        },
      ]}
      statusText={`Greedy earliest-finish picked ${chosen.map((c) => c.id).join(', ')}. Huffman compressed "${text}" from ${huffman.fixedBits} bits to ${huffman.huffmanBits} bits.`}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Interval Scheduling Timeline */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Earliest-Finish Activity Selection (0..12h)
            </span>
            <button
              type="button"
              onClick={() => completeExperiment(lesson.slug, lesson.experiments[0].id)}
              className="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
            >
              Inspect Choice
            </button>
          </div>
          <div className="space-y-1.5">
            {ACTIVITIES.map((act) => {
              const picked = chosenIds.has(act.id);
              const leftPct = (act.start / 12) * 100;
              const widthPct = ((act.end - act.start) / 12) * 100;
              return (
                <div key={act.id} className="relative h-5 rounded bg-[var(--bg-elevated)]/60">
                  <div
                    className={`absolute top-0 bottom-0 rounded px-1.5 font-mono text-[10px] font-bold flex items-center ${
                      picked
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-400/35 text-[var(--text-secondary)]'
                    }`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  >
                    {act.id} ({act.start}–{act.end})
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Huffman Encoder */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Huffman Prefix-Free Codes
            </span>
            <input
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value.toUpperCase() || 'A');
                completeExperiment(lesson.slug, lesson.experiments[1].id);
                completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              aria-label="Text to compress with Huffman coding"
              className="w-36 rounded-lg border border-violet-500/40 bg-[var(--bg-elevated)] px-2 py-1 font-mono text-xs"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {huffman.entries.map((e) => (
              <div
                key={e.char}
                className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 px-2.5 py-1.5 font-mono text-xs"
              >
                <span className="font-bold">
                  &lsquo;{e.char}&rsquo; <span className="text-[10px] text-[var(--text-muted)]">×{e.freq}</span>
                </span>
                <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-bold text-violet-600 dark:text-violet-300">
                  {e.code}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LabShell>
  );
};
