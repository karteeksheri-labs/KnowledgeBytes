import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  computeBigOComparison,
  evaluateBitOp,
  generateGcdSteps,
  generateSieveSteps,
  generateXorSingleNumberSteps,
  type BitOp,
} from './engines/module1Engines';

export const BigOLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [n, setN] = useState(32);

  const metrics = useMemo(() => computeBigOComparison(n), [n]);

  const handleSetN = (val: number) => {
    setN(val);
    if (val >= 50) completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (val >= 500) completeExperiment(lesson.slug, lesson.experiments[1].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Big-O Growth Curve & Real-Laptop Time Translator"
      subtitle="Slide input size N to compare operations and real execution times across complexity classes"
      experiments={lesson.experiments}
      presets={[
        { id: 'small', label: 'N = 10' },
        { id: 'medium', label: 'N = 100' },
        { id: 'large', label: 'N = 1,000' },
        { id: 'huge', label: 'N = 10,000' },
      ]}
      onSelectPreset={(id) => {
        if (id === 'small') handleSetN(10);
        if (id === 'medium') handleSetN(100);
        if (id === 'large') handleSetN(1000);
        if (id === 'huge') {
          handleSetN(10000);
          completeExperiment(lesson.slug, lesson.experiments[2].id);
        }
      }}
      onReset={() => setN(32)}
      telemetry={[
        { label: 'Input Size N', value: n.toLocaleString() },
        { label: 'O(log n)', value: `${metrics[1].ops} ops`, tone: 'good' },
        { label: 'O(n log n)', value: metrics[3].ops.toLocaleString(), tone: 'default' },
        { label: 'O(n²)', value: metrics[4].ops.toLocaleString(), tone: n >= 500 ? 'warn' : 'default' },
      ]}
      statusText={`At N = ${n.toLocaleString()}, O(log n) takes ${metrics[1].ops} ops vs O(n²) taking ${metrics[4].ops.toLocaleString()} ops.`}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="bigo-n-slider" className="text-xs font-bold text-[var(--text-primary)]">
              Dataset Size (N): <span className="font-mono text-violet-600 dark:text-violet-400">{n.toLocaleString()} items</span>
            </label>
            <input
              id="bigo-n-slider"
              type="range"
              min={4}
              max={10000}
              value={n}
              onChange={(e) => handleSetN(Number(e.target.value))}
              className="w-full sm:w-72 accent-violet-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Operations &amp; Laptop Time (@10⁸ ops/s)
            </div>
            {metrics.map((m) => {
              const logScale = m.ops >= 1e12 ? 100 : Math.min(100, Math.max(4, (Math.log10(m.ops + 1) / 8) * 100));
              return (
                <div key={m.notation} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold" style={{ color: m.color }}>
                      {m.notation} <span className="font-sans font-normal text-[var(--text-muted)]">({m.label})</span>
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                      {m.ops > 1e12 ? '> 10¹²' : m.ops.toLocaleString()} ops · {m.timeHuman}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${logScale}%`, backgroundColor: m.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* SVG Growth Curves */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Asymptotic Growth Curves (Normalized)
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48" aria-label="Big-O growth chart">
              <line x1="28" y1="175" x2="305" y2="175" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="28" y1="15" x2="28" y2="175" stroke="var(--border-strong)" strokeWidth="1" />
              {/* O(1) */}
              <path d="M 28 168 L 300 168" fill="none" stroke="#10b981" strokeWidth="2.5" />
              {/* O(log n) */}
              <path d="M 28 168 Q 90 142 300 138" fill="none" stroke="#06b6d4" strokeWidth="2.5" />
              {/* O(n) */}
              <path d="M 28 168 L 300 85" fill="none" stroke="#3b82f6" strokeWidth="2.5" />
              {/* O(n log n) */}
              <path d="M 28 168 Q 160 118 300 42" fill="none" stroke="#8b5cf6" strokeWidth="2.5" />
              {/* O(n^2) */}
              <path d="M 28 168 Q 150 155 235 16" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
              {/* O(2^n) */}
              <path d="M 28 168 Q 95 162 128 16" fill="none" stroke="#ef4444" strokeWidth="2.5" />
              <text x="242" y="162" className="fill-emerald-500 font-mono text-[9px] font-bold">O(1)</text>
              <text x="245" y="132" className="fill-cyan-500 font-mono text-[9px] font-bold">O(log n)</text>
              <text x="262" y="80" className="fill-blue-500 font-mono text-[9px] font-bold">O(n)</text>
              <text x="238" y="34" className="fill-violet-500 font-mono text-[9px] font-bold">O(n log n)</text>
              <text x="195" y="22" className="fill-amber-500 font-mono text-[9px] font-bold">O(n²)</text>
              <text x="108" y="22" className="fill-rose-500 font-mono text-[9px] font-bold">O(2ⁿ)</text>
            </svg>
          </div>
        </div>
      </div>
    </LabShell>
  );
};

export const BitManipulationLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [a, setA] = useState(12);
  const [b, setB] = useState(10);
  const [op, setOp] = useState<BitOp>('XOR');
  const [xorPreset, setXorPreset] = useState([4, 1, 2, 1, 2]);

  const result = evaluateBitOp(a, b, op);
  const steps = useMemo(() => generateXorSingleNumberSteps(xorPreset), [xorPreset]);

  const toggleBit = (which: 'a' | 'b', bitIdx: number) => {
    const mask = 1 << bitIdx;
    if (which === 'a') setA((v) => v ^ mask);
    else setB((v) => v ^ mask);
    completeExperiment(lesson.slug, lesson.experiments[0].id);
  };

  const renderBits = (val: number, interactive?: 'a' | 'b') => (
    <div className="flex gap-1">
      {Array.from({ length: 8 }, (_, idx) => {
        const bitIdx = 7 - idx;
        const on = ((val >> bitIdx) & 1) === 1;
        return (
          <button
            key={bitIdx}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && toggleBit(interactive, bitIdx)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors ${
              on
                ? 'border-violet-500 bg-violet-600 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            } ${interactive ? 'cursor-pointer hover:opacity-90' : 'cursor-default'}`}
          >
            {on ? '1' : '0'}
          </button>
        );
      })}
    </div>
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Interactive Bitwise Gate Bench & XOR Cancellation Tracer"
      subtitle="Flip individual 8-bit switches, test bitwise gates, and trace O(1)-space XOR single-number cancellation"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={xorPreset.join(',')}
      codeLines={[
        'let acc = 0',
        'for num of nums:',
        '  acc = acc ^ num  // duplicates cancel!',
        'return acc',
      ]}
      onStepChange={(s) => {
        if (s.index >= xorPreset.length) completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: 'Register A', value: `${a} (${a.toString(2).padStart(4, '0')})` },
        { label: 'Gate Output', value: `${result} (${op})`, tone: 'good' },
        { label: 'XOR Accumulator', value: String(s.acc), tone: 'good' },
        { label: 'Extra Space', value: 'O(1)' },
      ]}
      controlsBar={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-mono font-bold text-[var(--text-muted)]">A = {a} (click bits)</div>
              {renderBits(a, 'a')}
            </div>
            <div className="flex flex-wrap gap-1">
              {(['AND', 'OR', 'XOR', 'LSHIFT', 'RSHIFT'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setOp(g);
                    completeExperiment(lesson.slug, lesson.experiments[1].id);
                  }}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold cursor-pointer ${
                    op === g
                      ? 'bg-violet-600 text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-mono font-bold text-[var(--text-muted)]">B = {b} (click bits)</div>
              {renderBits(b, 'b')}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
            <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Result: {a} {op} {b} = {result} (binary {result.toString(2).padStart(8, '0')})
            </span>
            <button
              type="button"
              onClick={() => setXorPreset([7, 3, 5, 3, 7])}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold cursor-pointer"
            >
              Load [7, 3, 5, 3, 7]
            </button>
          </div>
        </div>
      }
      renderVisual={(step) => (
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {step.nums.map((num, idx) => {
            const active = idx === step.index;
            const past = idx < step.index;
            return (
              <div
                key={idx}
                className={`rounded-xl border px-4 py-2.5 text-center font-mono transition-all ${
                  active
                    ? 'border-violet-500 bg-violet-500/15 scale-105 shadow-sm'
                    : past
                    ? 'border-emerald-500/40 bg-emerald-500/5 opacity-75'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="text-base font-extrabold">{num}</div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  {num.toString(2).padStart(4, '0')}
                </div>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const MathSieveLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<'sieve' | 'gcd'>('sieve');
  const [limit, setLimit] = useState(36);
  const [gcdPair, setGcdPair] = useState<[number, number]>([48, 18]);

  const sieveSteps = useMemo(() => generateSieveSteps(limit), [limit]);
  const gcdSteps = useMemo(() => generateGcdSteps(gcdPair[0], gcdPair[1]), [gcdPair]);

  if (mode === 'gcd') {
    return (
      <DsaStepPlayer
        lessonSlug={lesson.slug}
        title="Sieve of Eratosthenes & Euclidean GCD Explorer"
        subtitle="Switch between prime sieving and Euclidean rectangle-tiling GCD"
        experiments={lesson.experiments}
        steps={gcdSteps}
        traceKey={`gcd-${gcdPair[0]}-${gcdPair[1]}`}
        codeLines={[
          'function gcd(a, b):',
          '  while b != 0:',
          '    a, b = b, a % b',
          '  return a',
        ]}
        onStepChange={(s) => {
          if (s.b === 0) completeExperiment(lesson.slug, lesson.experiments[2].id);
        }}
        telemetry={(s) => [
          { label: 'a', value: String(s.a) },
          { label: 'b', value: String(s.b) },
          { label: 'a % b', value: s.remainder !== null ? String(s.remainder) : '—' },
          { label: 'Mode', value: 'Euclidean GCD', tone: 'good' },
        ]}
        controlsBar={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setMode('sieve')}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold cursor-pointer"
              >
                Prime Sieve
              </button>
              <button
                type="button"
                onClick={() => setMode('gcd')}
                className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-bold text-white cursor-pointer"
              >
                Euclidean GCD
              </button>
            </div>
            <div className="flex gap-2">
              {([[48, 18], [107, 46], [84, 30]] as const).map(([x, y]) => (
                <button
                  key={`${x}-${y}`}
                  type="button"
                  onClick={() => setGcdPair([x, y])}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs font-semibold cursor-pointer"
                >
                  gcd({x}, {y})
                </button>
              ))}
            </div>
          </div>
        }
        renderVisual={(s) => (
          <div className="flex flex-wrap items-center justify-center gap-4 py-4">
            <div className="rounded-xl border border-violet-500/40 bg-violet-500/10 px-6 py-4 text-center">
              <div className="font-mono text-[10px] text-[var(--text-muted)]">LONGER SIDE (a)</div>
              <div className="font-mono text-2xl font-extrabold">{s.a}</div>
            </div>
            <div className="font-mono text-lg font-bold text-[var(--text-muted)]">%</div>
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-6 py-4 text-center">
              <div className="font-mono text-[10px] text-[var(--text-muted)]">TILE SIZE (b)</div>
              <div className="font-mono text-2xl font-extrabold">{s.b}</div>
            </div>
            <div className="font-mono text-lg font-bold text-[var(--text-muted)]">=</div>
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-6 py-4 text-center">
              <div className="font-mono text-[10px] text-[var(--text-muted)]">REMAINDER</div>
              <div className="font-mono text-2xl font-extrabold">{s.remainder ?? '—'}</div>
            </div>
          </div>
        )}
      />
    );
  }

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Sieve of Eratosthenes & Euclidean GCD Explorer"
      subtitle="Watch multiples vanish in waves starting from p² to isolate all primes in O(n log log n)"
      experiments={lesson.experiments}
      steps={sieveSteps}
      traceKey={`sieve-${limit}`}
      codeLines={[
        'isPrime[0..n] = true',
        'for p = 2 to sqrt(n):',
        '  if isPrime[p]:',
        '    for m = p*p to n step p:',
        '      isPrime[m] = false',
        'return indices where isPrime[i]',
      ]}
      onStepChange={(s) => {
        if (s.currentPrime === 2) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.primes.length >= 10) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Grid Limit N', value: String(s.limit) },
        { label: 'Active Prime p', value: s.currentPrime ? String(s.currentPrime) : 'Done', tone: 'good' },
        { label: 'Eliminated', value: String(s.eliminated.length) },
        { label: 'Primes Found', value: String(s.primes.length), tone: 'good' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setMode('sieve')}
              className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-bold text-white cursor-pointer"
            >
              Prime Sieve
            </button>
            <button
              type="button"
              onClick={() => setMode('gcd')}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              Euclidean GCD
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono">Limit N={limit}</span>
            <input
              type="range"
              min={20}
              max={50}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="accent-violet-600 cursor-pointer"
            />
          </div>
        </div>
      }
      renderVisual={(s) => (
        <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
          {Array.from({ length: s.limit - 1 }, (_, i) => i + 2).map((num) => {
            const isElim = s.eliminated.includes(num);
            const isPrime = s.primes.includes(num);
            const isCurr = s.currentPrime === num;
            return (
              <div
                key={num}
                className={`rounded-lg border py-1.5 text-center font-mono text-xs font-bold transition-all ${
                  isCurr
                    ? 'border-violet-500 bg-violet-600 text-white scale-105'
                    : isPrime
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : isElim
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-[var(--text-muted)] line-through opacity-45'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {num}
              </div>
            );
          })}
        </div>
      )}
    />
  );
};
