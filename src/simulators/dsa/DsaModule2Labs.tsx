import React, { useMemo, useState } from 'react';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  generateArrayShiftSteps,
  generateBalancedBracketsSteps,
  generateLinkedListReverseSteps,
  generateSlidingWindowUniqueSteps,
  generateTwoPointersPairSteps,
} from './engines/module2Engines';

export const ArraysMemoryLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arr] = useState([14, 28, 35, 42, 56]);
  const [insertIdx, setInsertIdx] = useState(1);
  const [newVal, setNewVal] = useState(99);

  const steps = useMemo(
    () => generateArrayShiftSteps(arr, insertIdx, newVal),
    [arr, insertIdx, newVal]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Contiguous Memory & O(n) Array Insertion Visualizer"
      subtitle="See exact hex addresses (base + index × 4 bytes) and why inserting in the middle forces rightward shifts"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${insertIdx}-${newVal}`}
      codeLines={[
        'allocate(n + 1)',
        'for i = n - 1 down to idx:',
        '  arr[i + 1] = arr[i] // shift right',
        'arr[idx] = newValue',
        'return arr',
      ]}
      onStepChange={(s) => {
        if (s.shiftedIdx !== null) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.insertedIdx !== null) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Random Read O(1)', value: 'base + i×4B', tone: 'good' },
        { label: 'Insert Index', value: `[${insertIdx}]` },
        { label: 'Shifts Needed', value: String(arr.length - insertIdx), tone: insertIdx === 0 ? 'warn' : 'good' },
        { label: 'Array Length', value: String(s.arr.length) },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2 font-semibold">
            Insert at Index:
            <select
              value={insertIdx}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setInsertIdx(idx);
                if (idx === arr.length) completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <option key={i} value={i}>
                  [{i}] {i === 0 ? '(Front - O(n))' : i === 5 ? '(End - O(1))' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 font-semibold">
            Value:
            <input
              type="number"
              value={newVal}
              onChange={(e) => setNewVal(Number(e.target.value) || 0)}
              className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
            />
          </label>
        </div>
      }
      renderVisual={(s) => (
        <div className="flex flex-wrap items-center justify-center gap-2 py-3">
          {s.arr.map((val, idx) => {
            const addr = `0x${(0x1000 + idx * 4).toString(16).toUpperCase()}`;
            const isShifted = s.shiftedIdx === idx;
            const isInserted = s.insertedIdx === idx;
            const isHighlight = s.highlightIdx === idx;
            return (
              <div
                key={idx}
                className={`w-20 rounded-xl border p-2.5 text-center transition-all ${
                  isInserted
                    ? 'border-emerald-500 bg-emerald-500/15 scale-105'
                    : isShifted
                    ? 'border-amber-500 bg-amber-500/15'
                    : isHighlight
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="font-mono text-[10px] text-[var(--text-muted)]">{addr}</div>
                <div className="my-1 font-mono text-lg font-extrabold text-[var(--text-primary)]">
                  {val === 0 && s.insertedIdx === null && idx === s.arr.length - 1 ? '∅' : val}
                </div>
                <div className="font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                  [{idx}]
                </div>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const TwoPointersLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arr] = useState([2, 5, 8, 12, 16, 21, 27, 33]);
  const [target, setTarget] = useState(28);

  const steps = useMemo(() => generateTwoPointersPairSteps(arr, target), [arr, target]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Two Pointers Converging Pair-Sum Lab"
      subtitle="Eliminate nested O(n²) loops by walking Left and Right inward on sorted data"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={target}
      codeLines={[
        'L = 0, R = arr.length - 1',
        'while L < R:',
        '  sum = arr[L] + arr[R]',
        '  if sum == target: return [L, R]',
        '  if sum < target:',
        '    L++  // need larger sum',
        '  else:',
        '    R--  // need smaller sum',
      ]}
      onStepChange={(s) => {
        if (s.left > 0) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.found) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Left Pointer', value: `L=${s.left} (${s.arr[s.left]})` },
        { label: 'Right Pointer', value: `R=${s.right} (${s.arr[s.right]})` },
        { label: 'Current Sum', value: String(s.sum), tone: s.found ? 'good' : 'default' },
        { label: 'Target', value: String(target) },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">Target Sum:</span>
          {[28, 21, 45, 99].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTarget(t);
                if (t === 99) completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className={`rounded-lg px-2.5 py-1 font-mono font-bold cursor-pointer ${
                target === t
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {t} {t === 99 ? '(Miss)' : ''}
            </button>
          ))}
        </div>
      }
      renderVisual={(s) => (
        <div className="flex flex-wrap items-center justify-center gap-2 py-4">
          {s.arr.map((val, idx) => {
            const isL = idx === s.left;
            const isR = idx === s.right;
            const discarded = idx < s.left || idx > s.right;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="h-4 font-mono text-[10px] font-extrabold text-violet-600 dark:text-violet-400">
                  {isL && isR ? 'L & R' : isL ? 'L ↓' : isR ? 'R ↓' : ''}
                </span>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-sm font-bold transition-all ${
                    s.found && (isL || isR)
                      ? 'border-emerald-500 bg-emerald-500/20 scale-105'
                      : isL || isR
                      ? 'border-violet-500 bg-violet-500/15'
                      : discarded
                      ? 'border-[var(--border-subtle)] opacity-35'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                  }`}
                >
                  {val}
                </div>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">[{idx}]</span>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const SlidingWindowLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [text, setText] = useState('ABCABCBB');
  const steps = useMemo(() => generateSlidingWindowUniqueSteps(text), [text]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Sliding Window Longest Unique Substring Lab"
      subtitle="Watch the elastic window expand right and snap Left past duplicates in a single O(n) pass"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={text}
      codeLines={[
        'left = 0, best = 0, seen = Map()',
        'for right = 0 to s.length - 1:',
        '  if seen[s[right]] >= left:',
        '    left = seen[s[right]] + 1 // shrink!',
        '  seen[s[right]] = right',
        '  best = max(best, right - left + 1)',
      ]}
      onStepChange={(s) => {
        if (s.duplicateChar) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.bestLen >= 3) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Window Bounds', value: `[${s.left}..${Math.max(s.left - 1, s.right)}]` },
        { label: 'Current Window', value: `"${s.windowSet.join('')}"`, tone: s.duplicateChar ? 'warn' : 'default' },
        { label: 'Best Length', value: String(s.bestLen), tone: 'good' },
        { label: 'Pass Count', value: 'Single O(n)' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">Input String:</span>
          {['ABCABCBB', 'PWWKEW', 'DVDF'].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setText(preset);
                if (preset === 'PWWKEW') completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className={`rounded-lg px-2.5 py-1 font-mono font-bold cursor-pointer ${
                text === preset
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      }
      renderVisual={(s) => (
        <div className="flex flex-wrap items-center justify-center gap-2 py-4">
          {s.chars.map((ch, idx) => {
            const inWindow = idx >= s.left && idx <= s.right;
            const isRight = idx === s.right;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="h-4 font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                  {idx === s.left && isRight ? 'L,R' : idx === s.left ? 'L' : isRight ? 'R' : ''}
                </span>
                <div
                  className={`flex h-12 w-11 items-center justify-center rounded-xl border-2 font-mono text-base font-extrabold transition-all ${
                    s.duplicateChar === ch && isRight
                      ? 'border-amber-500 bg-amber-500/20'
                      : inWindow
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 opacity-50'
                  }`}
                >
                  {ch}
                </div>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">[{idx}]</span>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const LinkedListLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [nodes, setNodes] = useState([10, 20, 30, 40]);

  const steps = useMemo(() => generateLinkedListReverseSteps(nodes), [nodes]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Linked List In-Place Pointer Rewiring Visualizer"
      subtitle="Watch prev, curr, and next pointers flip arrows in O(1) extra space without copying nodes"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={nodes.join(',')}
      codeLines={[
        'prev = null, curr = head',
        'while curr != null:',
        '  next = curr.next',
        '  curr.next = prev // flip arrow!',
        '  prev = curr; curr = next',
        'return prev',
      ]}
      onStepChange={(s) => {
        if (s.reversedLinks.length >= 2) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.currIdx === null) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Node Count', value: String(s.values.length) },
        { label: 'Links Reversed', value: `${s.reversedLinks.length}/${s.values.length}`, tone: 'good' },
        { label: 'Extra Memory', value: 'O(1) pointers' },
        { label: 'New Head', value: s.currIdx === null ? String(s.values[s.values.length - 1]) : 'In progress' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setNodes((prev) => (prev.length < 6 ? [...prev, (prev.length + 1) * 10] : prev));
              completeExperiment(lesson.slug, lesson.experiments[2].id);
            }}
            className="rounded-lg bg-violet-600 px-3 py-1 font-bold text-white cursor-pointer"
          >
            + Append Node
          </button>
          <button
            type="button"
            onClick={() => setNodes([10, 20, 30, 40])}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-semibold cursor-pointer"
          >
            Reset [10→20→30→40]
          </button>
        </div>
      }
      renderVisual={(s) => (
        <div className="flex flex-wrap items-center justify-center gap-2 py-4">
          {s.values.map((val, idx) => {
            const isFlipped = s.reversedLinks.includes(idx);
            const isCurr = s.currIdx === idx;
            const isPrev = s.prevIdx === idx;
            return (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center gap-1">
                  <span className="h-4 font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                    {isCurr ? 'CURR' : isPrev ? 'PREV' : s.nextIdx === idx ? 'NEXT' : ''}
                  </span>
                  <div
                    className={`flex items-center rounded-xl border-2 px-3.5 py-2 font-mono text-sm font-extrabold ${
                      isCurr
                        ? 'border-violet-500 bg-violet-500/15'
                        : isPrev
                        ? 'border-emerald-500 bg-emerald-500/15'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                    }`}
                  >
                    {val}
                  </div>
                </div>
                {idx < s.values.length - 1 && (
                  <span
                    className={`font-mono text-base font-extrabold transition-colors ${
                      isFlipped ? 'text-emerald-500' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {isFlipped ? '←' : '→'}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    />
  );
};

export const StacksQueuesLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [expr, setExpr] = useState('{[()]}');

  const steps = useMemo(() => generateBalancedBracketsSteps(expr), [expr]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="LIFO Stack Bracket Matcher & Call-Frame Visualizer"
      subtitle="See how Last-In, First-Out stacks remember the most recent unclosed opening bracket"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={expr}
      codeLines={[
        'stack = []',
        'for ch of expr:',
        '  if ch in "([{": stack.push(ch)',
        '  else:',
        '    if stack.pop() != match(ch): return false',
        '  // matched!',
        'return stack.isEmpty()',
      ]}
      onStepChange={(s) => {
        if (s.stack.length >= 2) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (!s.validSoFar) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Expression', value: expr },
        { label: 'Stack Depth', value: String(s.stack.length) },
        { label: 'Stack Top', value: s.stack[s.stack.length - 1] ?? 'empty' },
        { label: 'Status', value: s.validSoFar ? 'Valid' : 'Mismatch', tone: s.validSoFar ? 'good' : 'bad' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">Expression:</span>
          {['{[()]}', '({[)]}', '((()))', '{[}]'].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setExpr(ex);
                if (ex === '({[)]}') completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className={`rounded-lg px-2.5 py-1 font-mono font-bold cursor-pointer ${
                expr === ex
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {ex}
            </button>
          ))}
        </div>
      }
      renderVisual={(s) => (
        <div className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr] items-center">
          <div className="flex flex-wrap justify-center gap-1.5">
            {s.expr.split('').map((ch, idx) => (
              <div
                key={idx}
                className={`flex h-11 w-10 items-center justify-center rounded-xl border-2 font-mono text-base font-bold ${
                  idx === s.index
                    ? s.validSoFar
                      ? 'border-violet-500 bg-violet-500/15 scale-105'
                      : 'border-rose-500 bg-rose-500/20'
                    : idx < s.index
                    ? 'border-emerald-500/40 bg-emerald-500/10 opacity-70'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                {ch}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3 text-center">
            <div className="font-mono text-[10px] font-bold uppercase text-[var(--text-muted)] mb-2">
              LIFO Stack (Top ↑)
            </div>
            <div className="flex flex-col-reverse gap-1.5 min-h-[110px] justify-start">
              {s.stack.length === 0 ? (
                <div className="text-xs text-[var(--text-muted)] py-6">(empty)</div>
              ) : (
                s.stack.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-violet-500/40 bg-violet-500/15 py-1 font-mono text-sm font-bold"
                  >
                    {item}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
};
