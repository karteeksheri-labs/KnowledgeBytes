import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  buildTrie,
  generateBinaryTreeTraversalSteps,
  generateKmpSearchSteps,
  generateMinHeapExtractSteps,
  generateMinHeapInsertSteps,
  getBstHeight,
  insertBstNode,
  queryTriePrefix,
  type BstNode,
} from './engines/module4Engines';

export const BinaryTreeLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<'preorder' | 'inorder' | 'postorder' | 'bfs'>('inorder');
  const treeValues = useMemo(() => [40, 20, 60, 10, 30, 50, 70], []);

  const steps = useMemo(
    () => generateBinaryTreeTraversalSteps(treeValues, mode),
    [treeValues, mode]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Binary Tree Traversal Visualizer (DFS vs. BFS)"
      subtitle="Compare Preorder, Inorder, Postorder, and Level-Order BFS on a live tree with call-stack tracking"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={mode}
      codeLines={[
        `// ${mode.toUpperCase()} TRAVERSAL`,
        'if node == null: return',
        'preorder: visit(node) before children',
        'inorder: visit(node) between Left & Right',
        'postorder: visit(node) after children',
      ]}
      onStepChange={(s) => {
        if (s.output.length >= 4 && mode === 'inorder') completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (mode === 'bfs' && s.output.length >= 4) completeExperiment(lesson.slug, lesson.experiments[1].id);
        if (mode === 'postorder' && s.output.length >= 4) completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: 'Mode', value: mode.toUpperCase() },
        { label: 'Visited Count', value: `${s.output.length}/${treeValues.length}`, tone: 'good' },
        { label: mode === 'bfs' ? 'Queue' : 'Call Stack', value: s.frontier.join(',') || 'empty' },
        { label: 'Output', value: s.output.join(' → ') || '—' },
      ]}
      controlsBar={
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['preorder', 'inorder', 'postorder', 'bfs'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1 font-mono font-bold uppercase cursor-pointer ${
                mode === m
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {m === 'bfs' ? 'Level-Order (BFS)' : m}
            </button>
          ))}
        </div>
      }
      renderVisual={(s) => (
        <div className="space-y-3">
          <svg viewBox="0 0 460 220" className="w-full max-w-lg mx-auto h-52">
            {s.nodes.map((node) => {
              const left = node.leftIdx !== null ? s.nodes.find((n) => n.index === node.leftIdx) : null;
              const right = node.rightIdx !== null ? s.nodes.find((n) => n.index === node.rightIdx) : null;
              return (
                <g key={`edges-${node.index}`}>
                  {left && (
                    <line x1={node.x} y1={node.y} x2={left.x} y2={left.y} stroke="var(--border-strong)" strokeWidth="2" />
                  )}
                  {right && (
                    <line x1={node.x} y1={node.y} x2={right.x} y2={right.y} stroke="var(--border-strong)" strokeWidth="2" />
                  )}
                </g>
              );
            })}
            {s.nodes.map((node) => {
              const isActive = s.activeIndex === node.index;
              const isVisited = s.visitedIndices.includes(node.index);
              return (
                <g key={node.index}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    fill={isActive ? '#7c3aed' : isVisited ? '#10b981' : 'var(--bg-surface)'}
                    stroke={isActive ? '#7c3aed' : isVisited ? '#10b981' : 'var(--border-strong)'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className={`font-mono text-xs font-bold ${
                      isActive || isVisited ? 'fill-white' : 'fill-[var(--text-primary)]'
                    }`}
                  >
                    {node.val}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 px-3 py-2 text-center font-mono text-xs">
            Output Sequence: <strong className="text-emerald-600 dark:text-emerald-400">{s.output.join(' → ') || '(waiting)'}</strong>
          </div>
        </div>
      )}
    />
  );
};

function layoutBst(
  node: BstNode | null,
  x: number,
  y: number,
  spread: number,
  acc: Array<{ val: number; x: number; y: number; px?: number; py?: number; bf: number }> = [],
  px?: number,
  py?: number
) {
  if (!node) return acc;
  const bf = getBstHeight(node.left) - getBstHeight(node.right);
  acc.push({ val: node.val, x, y, px, py, bf });
  layoutBst(node.left, x - spread, y + 54, Math.max(26, spread * 0.54), acc, x, y);
  layoutBst(node.right, x + spread, y + 54, Math.max(26, spread * 0.54), acc, x, y);
  return acc;
}

export const BstAvlLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [avl, setAvl] = useState(false);
  const [inserted, setInserted] = useState<number[]>([30, 20, 40]);
  const [inputVal, setInputVal] = useState('50');
  const [lastRotation, setLastRotation] = useState<string>('None yet');

  const { root, rotationNote } = useMemo(() => {
    let r: BstNode | null = null;
    let rot = 'None yet';
    for (const v of inserted) {
      const res = insertBstNode(r, v, avl);
      r = res.root;
      if (res.rotation) rot = res.rotation;
    }
    return { root: r, rotationNote: rot };
  }, [inserted, avl]);

  const nodes = useMemo(() => layoutBst(root, 240, 28, 100), [root]);
  const height = getBstHeight(root);

  const insertSortedChain = () => {
    setInserted([10, 20, 30, 40, 50, 60]);
    completeExperiment(lesson.slug, lesson.experiments[0].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="BST vs. AVL Self-Balancing Rotation Lab"
      subtitle="See sorted inserts collapse an unbalanced BST into a linked list—then toggle AVL rotations to keep O(log n) height"
      experiments={lesson.experiments}
      onReset={() => {
        setInserted([30, 20, 40]);
        setLastRotation('None yet');
      }}
      telemetry={[
        { label: 'Nodes', value: String(inserted.length) },
        { label: 'Tree Height', value: `${height} levels`, tone: height > 4 ? 'warn' : 'good' },
        { label: 'Balancing Mode', value: avl ? 'AVL ON' : 'Unbalanced BST' },
        { label: 'Last Rotation', value: avl ? rotationNote : lastRotation },
      ]}
      statusText={
        avl
          ? `AVL active: height stayed compact at ${height} levels. Last rotation: ${rotationNote}.`
          : `Unbalanced BST: height is ${height} levels. Try "Insert Sorted [10..60]" then switch on AVL!`
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAvl((v) => !v);
                completeExperiment(lesson.slug, lesson.experiments[1].id);
              }}
              className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                avl
                  ? 'bg-emerald-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {avl ? 'AVL Self-Balancing: ON ✓' : 'Enable AVL Self-Balancing'}
            </button>
            <button
              type="button"
              onClick={insertSortedChain}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
            >
              Insert Sorted [10..60]
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const n = Number(inputVal);
                if (!Number.isNaN(n) && !inserted.includes(n) && inserted.length < 10) {
                  setInserted([...inserted, n]);
                  completeExperiment(lesson.slug, lesson.experiments[2].id);
                }
              }}
              className="rounded-lg bg-violet-600 px-2.5 py-1 font-bold text-white cursor-pointer"
            >
              Insert
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 overflow-x-auto">
          <svg viewBox="0 0 480 280" className="w-full max-w-lg mx-auto h-64">
            {nodes.map(
              (n) =>
                n.px !== undefined &&
                n.py !== undefined && (
                  <line
                    key={`e-${n.val}`}
                    x1={n.px}
                    y1={n.py}
                    x2={n.x}
                    y2={n.y}
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />
                )
            )}
            {nodes.map((n) => (
              <g key={n.val}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={17}
                  fill={Math.abs(n.bf) > 1 ? '#f59e0b' : '#7c3aed'}
                  opacity="0.16"
                />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={17}
                  fill="none"
                  stroke={Math.abs(n.bf) > 1 ? '#f59e0b' : '#7c3aed'}
                  strokeWidth="2"
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="fill-[var(--text-primary)] font-mono text-xs font-bold"
                >
                  {n.val}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </LabShell>
  );
};

export const HeapPriorityQueueLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [heap, setHeap] = useState([5, 12, 18, 25, 30]);
  const [opMode, setOpMode] = useState<'insert' | 'extract'>('insert');
  const [insertVal, setInsertVal] = useState(3);

  const steps = useMemo(
    () =>
      opMode === 'insert'
        ? generateMinHeapInsertSteps(heap, insertVal)
        : generateMinHeapExtractSteps(heap),
    [heap, opMode, insertVal]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Min-Heap & Priority Queue Synchronized Tree + Array Lab"
      subtitle="See how parent (i-1)/2 and children (2i+1, 2i+2) map a binary tree cleanly into a flat array"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${heap.join(',')}-${opMode}-${insertVal}`}
      codeLines={[
        'heap.push(val) // append at end',
        'while i > 0 and heap[i] < heap[parent(i)]:',
        '  swap(heap[i], heap[parent(i)])',
        '  i = parent(i)  // bubble up',
        'return heap[0]   // O(1) min peek',
      ]}
      onStepChange={(s) => {
        if (s.activeIndices.length >= 2 && opMode === 'insert') completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (opMode === 'extract') completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Root Minimum', value: s.heap[0] !== undefined ? String(s.heap[0]) : 'empty', tone: 'good' },
        { label: 'Heap Size', value: String(s.heap.length) },
        { label: 'Operation', value: opMode === 'insert' ? `Insert ${insertVal}` : 'Extract Min' },
        { label: 'Time Cost', value: 'O(log n)' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setOpMode('insert');
                setInsertVal(3);
              }}
              className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
                opMode === 'insert'
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              Trace Insert (3)
            </button>
            <button
              type="button"
              onClick={() => setOpMode('extract')}
              className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
                opMode === 'extract'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              Trace Extract Min
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setHeap([2, 8, 11, 19, 24, 15]);
              completeExperiment(lesson.slug, lesson.experiments[2].id);
            }}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-semibold cursor-pointer"
          >
            Load Triage Queue [2,8,11,19,24,15]
          </button>
        </div>
      }
      renderVisual={(s) => (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-center gap-2">
            {s.heap.map((val, idx) => {
              const active = s.activeIndices.includes(idx);
              return (
                <div
                  key={idx}
                  className={`rounded-xl border-2 px-3.5 py-2 text-center font-mono transition-all ${
                    active
                      ? 'border-violet-500 bg-violet-500/20 scale-105'
                      : idx === 0
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                  }`}
                >
                  <div className="text-[10px] text-[var(--text-muted)]">idx [{idx}]</div>
                  <div className="text-base font-extrabold">{val}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    />
  );
};

export const TrieAutocompleteLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [words, setWords] = useState(['app', 'apple', 'apply', 'apt', 'bat', 'batch', 'cat']);
  const [prefix, setPrefix] = useState('ap');
  const [newWord, setNewWord] = useState('');

  const trie = useMemo(() => buildTrie(words), [words]);
  const { matchedPath, completions } = useMemo(
    () => queryTriePrefix(trie, prefix),
    [trie, prefix]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Trie (Prefix Tree) & Instant Autocomplete Lab"
      subtitle="Type any prefix to trace root-to-character branches in O(L) time independent of dictionary size"
      experiments={lesson.experiments}
      onReset={() => {
        setWords(['app', 'apple', 'apply', 'apt', 'bat', 'batch', 'cat']);
        setPrefix('ap');
      }}
      telemetry={[
        { label: 'Dictionary Words', value: String(words.length) },
        { label: 'Prefix Length L', value: String(prefix.length) },
        { label: 'Matched Path', value: matchedPath.join(' → ') || 'none', tone: completions.length > 0 ? 'good' : 'warn' },
        { label: 'Suggestions Found', value: String(completions.length) },
      ]}
      statusText={`Prefix "${prefix}" matched ${completions.length} word(s): ${completions.join(', ') || 'none'}.`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <label className="flex items-center gap-2 font-bold">
            Search Prefix:
            <input
              type="text"
              value={prefix}
              onChange={(e) => {
                setPrefix(e.target.value);
                completeExperiment(lesson.slug, lesson.experiments[0].id);
              }}
              placeholder="e.g. ap, ba..."
              className="w-32 rounded-lg border border-violet-500/50 bg-[var(--bg-elevated)] px-2.5 py-1 font-mono"
            />
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="New word..."
              className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const w = newWord.trim().toLowerCase();
                if (w && !words.includes(w)) {
                  setWords([...words, w]);
                  setNewWord('');
                  completeExperiment(lesson.slug, lesson.experiments[1].id);
                }
              }}
              className="rounded-lg bg-violet-600 px-3 py-1 font-bold text-white cursor-pointer"
            >
              Add Word
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Active Prefix Path
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-lg border border-violet-500 bg-violet-500/15 px-2.5 py-1 font-mono text-xs font-bold">
                ROOT
              </span>
              {matchedPath.map((ch, i) => (
                <React.Fragment key={i}>
                  <span className="text-[var(--text-muted)]">→</span>
                  <span className="rounded-lg border border-emerald-500 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold">
                    {ch}
                  </span>
                </React.Fragment>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] pt-1">
              Shared prefixes like <code>app</code> share the exact same memory nodes instead of duplicating strings.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Autocomplete Completions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {completions.length === 0 ? (
                <span className="text-xs text-[var(--text-muted)]">No words start with &ldquo;{prefix}&rdquo;</span>
              ) : (
                completions.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setPrefix(w);
                      completeExperiment(lesson.slug, lesson.experiments[2].id);
                    }}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                  >
                    {w}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};

export const StringMatchingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [text, setText] = useState('ABABDABACDABABCABAB');
  const [pattern, setPattern] = useState('ABABCABAB');

  const steps = useMemo(() => generateKmpSearchSteps(text, pattern), [text, pattern]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="KMP String Matching & LPS Failure-Jump Visualizer"
      subtitle="Watch why KMP never re-scans text characters backward by jumping j using the precomputed LPS table"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${text}-${pattern}`}
      codeLines={[
        'lps = buildLPS(pattern)',
        'while i < text.length:',
        '  if text[i] == pattern[j]: i++, j++',
        '  if j == pattern.length:',
        '    recordMatch(i - j); j = lps[j - 1]',
        '  else if j != 0: j = lps[j - 1] // LPS jump!',
        '  else: i++',
      ]}
      onStepChange={(s) => {
        if (s.jumpedViaLps) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.matches.length > 0) completeExperiment(lesson.slug, lesson.experiments[1].id);
      }}
      telemetry={(s) => [
        { label: 'Text Pointer i', value: String(s.i) },
        { label: 'Pattern Pointer j', value: String(s.j) },
        { label: 'LPS Table', value: `[${s.lps.join(',')}]` },
        { label: 'Matches Found', value: s.matches.length ? s.matches.join(',') : '0', tone: s.matches.length ? 'good' : 'default' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setText('AAAAABAAABA');
              setPattern('AAAA');
              completeExperiment(lesson.slug, lesson.experiments[2].id);
            }}
            className="rounded-lg bg-violet-600 px-2.5 py-1 font-bold text-white cursor-pointer"
          >
            Test Overlapping &ldquo;AAAA&rdquo;
          </button>
          <button
            type="button"
            onClick={() => {
              setText('ABABDABACDABABCABAB');
              setPattern('ABABCABAB');
            }}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-semibold cursor-pointer"
          >
            Reset Classic Case
          </button>
        </div>
      }
      renderVisual={(s) => (
        <div className="space-y-3 overflow-x-auto">
          <div className="flex gap-1 justify-center">
            {s.text.split('').map((ch, idx) => (
              <div
                key={idx}
                className={`flex h-8 w-7 items-center justify-center rounded border font-mono text-xs font-bold ${
                  idx === s.i
                    ? 'border-violet-500 bg-violet-500/20'
                    : s.matches.some((m) => idx >= m && idx < m + s.pattern.length)
                    ? 'border-emerald-500 bg-emerald-500/15'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                {ch}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="font-mono text-[10px] text-[var(--text-muted)] mr-1">LPS:</span>
            {s.pattern.split('').map((ch, idx) => (
              <div
                key={idx}
                className={`rounded border px-2 py-1 text-center font-mono text-[11px] ${
                  idx === s.j
                    ? 'border-amber-500 bg-amber-500/20 font-bold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50'
                }`}
              >
                <div>{ch}</div>
                <div className="text-[9px] text-violet-600 dark:text-violet-400">{s.lps[idx]}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    />
  );
};
