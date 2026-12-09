import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  createInitialLsmState,
  insertIntoBTree,
  insertIntoLsm,
  type BTreeNode,
  type LsmState,
} from './engines/storageEngine';
import { Plus, Sparkles } from 'lucide-react';

const INITIAL_BTREE: BTreeNode = {
  id: 'root',
  keys: [20, 50],
  children: [],
};

function renderBTreeNode(node: BTreeNode, depth = 0): React.ReactNode {
  return (
    <div key={node.id} className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-primary)]">
        {node.keys.map((k, i) => (
          <span
            key={k}
            className={`px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] ${
              i > 0 ? 'ml-0.5' : ''
            }`}
          >
            {k}
          </span>
        ))}
      </div>
      {node.children.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 pt-1 border-t border-dashed border-[var(--border-strong)]">
          {node.children.map((c) => renderBTreeNode(c, depth + 1))}
        </div>
      )}
    </div>
  );
}

function getTreeDepth(node: BTreeNode): number {
  if (node.children.length === 0) return 1;
  return 1 + Math.max(...node.children.map(getTreeDepth));
}

export const StorageEngineLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [btree, setBtree] = useState<BTreeNode>(INITIAL_BTREE);
  const [lsm, setLsm] = useState<LsmState>(() => createInitialLsmState(4));
  const [nextKeyInput, setNextKeyInput] = useState<string>('35');
  const [totalInserts, setTotalInserts] = useState(2);
  const [statusText, setStatusText] = useState(
    'Insert keys to watch B-Tree page splits vs. LSM-Tree MemTable → SSTable flushes.'
  );

  const insertKey = (keyVal: number) => {
    const nextB = insertIntoBTree(btree, keyVal, 3);
    const nextL = insertIntoLsm(lsm, keyVal);
    setBtree(nextB);
    setLsm(nextL);
    setTotalInserts((c) => c + 1);
    if (getTreeDepth(nextB) > 1) completeExperiment(lesson.slug, 'exp-se-1');
    if (nextL.compactions > 0) completeExperiment(lesson.slug, 'exp-se-2');
    if (totalInserts >= 8) completeExperiment(lesson.slug, 'exp-se-3');
    setStatusText(`Inserted key ${keyVal} into both B-Tree and LSM-Tree.`);
  };

  const insertRandomBatch = (count: number) => {
    let b = btree;
    let l = lsm;
    const keys: number[] = [];
    for (let i = 0; i < count; i++) {
      const k = Math.floor(Math.random() * 90) + 10;
      keys.push(k);
      b = insertIntoBTree(b, k, 3);
      l = insertIntoLsm(l, k);
    }
    setBtree(b);
    setLsm(l);
    setTotalInserts((c) => c + count);
    if (getTreeDepth(b) > 1) completeExperiment(lesson.slug, 'exp-se-1');
    if (l.compactions > 0) completeExperiment(lesson.slug, 'exp-se-2');
    if (totalInserts + count >= 8) completeExperiment(lesson.slug, 'exp-se-3');
    setStatusText(`Batch inserted [${keys.join(', ')}]. Notice B-Tree splits vs. LSM SSTable flushes.`);
  };

  const reset = () => {
    setBtree(INITIAL_BTREE);
    setLsm(createInitialLsmState(4));
    setTotalInserts(2);
    setStatusText('Reset both storage engines.');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="B-Tree vs. LSM-Tree Storage Engine Visualizer"
      subtitle="Compare in-place B-Tree page splitting with append-only MemTable flushes and SSTable compaction"
      experiments={lesson.experiments}
      onReset={reset}
      statusText={statusText}
      telemetry={[
        { label: 'B-Tree Depth', value: `${getTreeDepth(btree)} levels` },
        { label: 'LSM SSTables', value: String(lsm.sstables.length) },
        { label: 'LSM Compactions', value: String(lsm.compactions) },
        { label: 'Total Keys Written', value: String(totalInserts) },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <input
            type="number"
            min={1}
            max={999}
            value={nextKeyInput}
            onChange={(e) => setNextKeyInput(e.target.value)}
            className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs"
            aria-label="Key to insert"
          />
          <button
            type="button"
            onClick={() => {
              const num = Number(nextKeyInput);
              if (!Number.isNaN(num)) {
                insertKey(num);
                setNextKeyInput(String(Math.floor(Math.random() * 90) + 10));
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Insert Key
          </button>

          <button
            type="button"
            onClick={() => insertRandomBatch(6)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Insert 6 Random Keys
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* B-Tree Side */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 overflow-x-auto">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                B-Tree (In-Place Pages, Max 3 Keys/Node)
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                O(log N) Read
              </span>
            </div>
            <div className="flex min-h-[150px] items-center justify-center py-2">
              {renderBTreeNode(btree)}
            </div>
          </div>

          {/* LSM-Tree Side */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                LSM-Tree (MemTable + Immutable SSTables)
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Write Amp: {lsm.writeAmplification}x
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-2.5">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>RAM MemTable (Flushes at {lsm.memTableLimit} keys)</span>
                  <span className="font-mono">
                    {lsm.memTable.length}/{lsm.memTableLimit}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5 min-h-[24px]">
                  {lsm.memTable.length === 0 ? (
                    <span className="text-[11px] text-[var(--text-muted)]">Empty (freshly flushed)</span>
                  ) : (
                    lsm.memTable.map((k) => (
                      <span
                        key={k}
                        className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300"
                      >
                        {k}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Disk SSTables (Compacts at 4 SSTables):
                </div>
                {lsm.sstables.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-2.5 text-center text-[11px] text-[var(--text-muted)]">
                    No SSTables flushed yet — insert 4 keys to trigger first flush.
                  </div>
                ) : (
                  lsm.sstables.map((tbl, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
                    >
                      <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                        SST-{idx}:
                      </span>
                      {tbl.map((k) => (
                        <span
                          key={k}
                          className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};
