import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Database, ShieldAlert, Zap } from 'lucide-react';

type EvictionPolicy = 'LRU' | 'LFU';
type WriteStrategy = 'cache-aside' | 'write-through' | 'write-back';

interface CacheEntry {
  key: string;
  freq: number;
  dirty: boolean;
  lastUsed: number;
}

const CAPACITY = 4;

export const CachingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [policy, setPolicy] = useState<EvictionPolicy>('LRU');
  const [writeStrategy, setWriteStrategy] = useState<WriteStrategy>('cache-aside');
  const [singleflight, setSingleflight] = useState(true);
  const [entries, setEntries] = useState<CacheEntry[]>([
    { key: 'user:A', freq: 5, dirty: false, lastUsed: 3 },
    { key: 'user:B', freq: 2, dirty: false, lastUsed: 2 },
  ]);
  const [tick, setTick] = useState(4);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [dbQueries, setDbQueries] = useState(0);
  const [statusText, setStatusText] = useState(
    'Access keys, test scan pollution (LRU vs LFU), or trigger a Cache Stampede.'
  );

  const accessKey = (key: string, isWrite = false) => {
    const nextTick = tick + 1;
    setTick(nextTick);

    if (isWrite) {
      if (writeStrategy === 'write-through') {
        setDbQueries((d) => d + 1);
        setStatusText(`Write-Through: Updated ${key} in Cache AND Database synchronously.`);
      } else if (writeStrategy === 'write-back') {
        setStatusText(`Write-Back: Updated ${key} in Cache in 0.4ms (marked DIRTY for async DB flush).`);
      } else {
        setDbQueries((d) => d + 1);
        setEntries((prev) => prev.filter((e) => e.key !== key));
        setStatusText(`Cache-Aside Write: Updated DB and invalidated ${key} from cache.`);
        return;
      }
    }

    const existing = entries.find((e) => e.key === key);
    if (existing) {
      if (!isWrite) {
        setHits((h) => h + 1);
        setStatusText(`CACHE HIT on ${key} (0.4ms).`);
      }
      setEntries((prev) =>
        prev.map((e) =>
          e.key === key
            ? { ...e, freq: e.freq + 1, lastUsed: nextTick, dirty: isWrite && writeStrategy === 'write-back' ? true : e.dirty }
            : e
        )
      );
      return;
    }

    if (!isWrite) {
      setMisses((m) => m + 1);
      setDbQueries((d) => d + 1);
    }

    setEntries((prev) => {
      let next = [...prev];
      let evictedKey: string | null = null;
      if (next.length >= CAPACITY) {
        if (policy === 'LRU') {
          next.sort((a, b) => a.lastUsed - b.lastUsed);
        } else {
          next.sort((a, b) => a.freq - b.freq || a.lastUsed - b.lastUsed);
        }
        evictedKey = next[0].key;
        next = next.slice(1);
      }
      next.push({
        key,
        freq: 1,
        dirty: isWrite && writeStrategy === 'write-back',
        lastUsed: nextTick,
      });
      if (!isWrite) {
        setStatusText(
          evictedKey
            ? `CACHE MISS on ${key} → Queried DB & evicted ${evictedKey} (${policy}).`
            : `CACHE MISS on ${key} → Queried DB & populated cache.`
        );
      }
      return next;
    });
  };

  const runScanPollution = () => {
    // Runs 4 one-off scan keys sequentially
    let cur = [...entries];
    let t = tick;
    const evicted: string[] = [];
    for (const k of ['scan:1', 'scan:2', 'scan:3', 'scan:4']) {
      t += 1;
      if (cur.length >= CAPACITY) {
        if (policy === 'LRU') cur.sort((a, b) => a.lastUsed - b.lastUsed);
        else cur.sort((a, b) => a.freq - b.freq || a.lastUsed - b.lastUsed);
        evicted.push(cur[0].key);
        cur = cur.slice(1);
      }
      cur.push({ key: k, freq: 1, dirty: false, lastUsed: t });
    }
    setTick(t);
    setEntries(cur);
    setMisses((m) => m + 4);
    setDbQueries((d) => d + 4);
    completeExperiment(lesson.slug, 'exp-cache-1');
    setStatusText(
      `Ran 4 one-off scan keys under ${policy}. Evicted: [${evicted.join(', ')}].`
    );
  };

  const triggerStampede = () => {
    setEntries((prev) => prev.filter((e) => e.key !== 'hot:home'));
    const queriesAdded = singleflight ? 1 : 10;
    setMisses((m) => m + 10);
    setDbQueries((d) => d + queriesAdded);
    setEntries((prev) => [
      ...prev.slice(-(CAPACITY - 1)),
      { key: 'hot:home', freq: 10, dirty: false, lastUsed: tick + 1 },
    ]);
    setTick((t) => t + 1);
    completeExperiment(lesson.slug, 'exp-cache-3');
    setStatusText(
      singleflight
        ? 'STAMPEDE PREVENTED: 10 concurrent misses for hot:home coalesced by Singleflight into 1 DB query!'
        : 'CACHE STAMPEDE: 10 concurrent misses for hot:home all hit the Database simultaneously!'
    );
  };

  const simulateCrash = () => {
    const lostDirty = entries.filter((e) => e.dirty).map((e) => e.key);
    setEntries([]);
    if (lostDirty.length > 0) completeExperiment(lesson.slug, 'exp-cache-2');
    setStatusText(
      lostDirty.length > 0
        ? `CACHE CRASHED! Lost un-flushed Write-Back dirty keys: [${lostDirty.join(', ')}]!`
        : 'Cache node restarted clean (0 dirty writes lost).'
    );
  };

  const total = hits + misses;
  const hitRate = total > 0 ? Math.round((hits / total) * 100) : 0;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Caching Topology, Eviction & Stampede Lab"
      subtitle="Compare LRU vs LFU eviction, Write-Through vs Write-Back, and Singleflight stampede defense"
      experiments={lesson.experiments}
      presets={[
        { id: 'LRU', label: 'Eviction: LRU' },
        { id: 'LFU', label: 'Eviction: LFU' },
      ]}
      activePreset={policy}
      onSelectPreset={(id) => setPolicy(id as EvictionPolicy)}
      onReset={() => {
        setEntries([
          { key: 'user:A', freq: 5, dirty: false, lastUsed: 3 },
          { key: 'user:B', freq: 2, dirty: false, lastUsed: 2 },
        ]);
        setHits(0);
        setMisses(0);
        setDbQueries(0);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Cache Hit Rate', value: `${hitRate}%`, tone: hitRate >= 60 ? 'good' : 'warn' },
        { label: 'DB Queries', value: String(dbQueries), tone: dbQueries > 12 ? 'warn' : 'default' },
        { label: 'Occupancy', value: `${entries.length}/${CAPACITY} slots` },
        { label: 'Write Strategy', value: writeStrategy },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap gap-2">
            {['user:A', 'user:B', 'item:99'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => accessKey(k, false)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs font-semibold hover:border-blue-500 cursor-pointer"
              >
                GET {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => accessKey('user:A', true)}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 cursor-pointer"
            >
              SET user:A
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runScanPollution}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              Run 4-Key Scan
            </button>
            <button
              type="button"
              onClick={triggerStampede}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              Stampede (10x)
            </button>
            <button
              type="button"
              onClick={simulateCrash}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Crash Cache
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {(['cache-aside', 'write-through', 'write-back'] as WriteStrategy[]).map((ws) => (
              <button
                key={ws}
                type="button"
                onClick={() => setWriteStrategy(ws)}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  writeStrategy === ws
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {ws}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSingleflight((s) => !s)}
            className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
              singleflight
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            Singleflight Coalescing: {singleflight ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Cache Slots */}
        <div className="grid gap-3 sm:grid-cols-4">
          {Array.from({ length: CAPACITY }).map((_, idx) => {
            const entry = entries[idx];
            return (
              <div
                key={idx}
                className={`rounded-xl border p-3.5 ${
                  entry
                    ? entry.dirty
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-blue-500/40 bg-[var(--bg-surface)]'
                    : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/50'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
                  <span>SLOT {idx}</span>
                  {entry?.dirty && <span className="font-bold text-amber-600">DIRTY</span>}
                </div>
                {entry ? (
                  <>
                    <div className="mt-1.5 font-mono text-sm font-bold text-[var(--text-primary)]">
                      {entry.key}
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                      <span>Hits: {entry.freq}</span>
                      <span>t={entry.lastUsed}</span>
                    </div>
                  </>
                ) : (
                  <div className="mt-3 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <Database className="h-3.5 w-3.5" /> Empty
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};
