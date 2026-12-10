import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  calculateObjectStorageProfile,
  runHybridSearchQuery,
  simulateOltpVsColumnarOlap,
} from '@/simulators/engines/systemDesignEngines';
import { Database, HardDrive, Search, UploadCloud } from 'lucide-react';

export const SearchIndexingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [queryPreset, setQueryPreset] = useState<'exact' | 'semantic' | 'hybrid'>('exact');
  const [efSearch, setEfSearch] = useState(32);
  const [statusText, setStatusText] = useState(
    'Compare lexical BM25 exact keyword matching against semantic HNSW vectors and Reciprocal Rank Fusion (RRF).'
  );

  const queryConfig = {
    exact: { text: 'raft quorum', vec: [0.9, 0.2, 0.1] as [number, number, number] },
    semantic: { text: 'AI answer caching', vec: [0.25, 0.3, 0.95] as [number, number, number] },
    hybrid: { text: 'distributed sstable embeddings', vec: [0.55, 0.75, 0.65] as [number, number, number] },
  }[queryPreset];

  const result = useMemo(
    () => runHybridSearchQuery(queryConfig.text, queryConfig.vec, efSearch),
    [queryConfig.text, queryConfig.vec, efSearch]
  );

  const handlePreset = (id: 'exact' | 'semantic' | 'hybrid') => {
    setQueryPreset(id);
    if (id === 'exact') {
      completeExperiment(lesson.slug, 'exp-search-1');
      setStatusText('Lexical query "raft quorum" scored high BM25 matches on exact inverted-index tokens.');
    } else if (id === 'semantic') {
      completeExperiment(lesson.slug, 'exp-search-2');
      setStatusText('Semantic query "AI answer caching" matched RAG Semantic Cache via vector cosine even with zero exact keyword overlap!');
    } else {
      completeExperiment(lesson.slug, 'exp-search-3');
      setStatusText('Hybrid RRF fused BM25 and HNSW ranks using Σ 1/(60 + rank) for balanced precision and recall.');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Inverted Index + HNSW Hybrid Search Lab"
      subtitle="Explore BM25 lexical scoring, HNSW efSearch recall vs. latency, and RRF rank fusion"
      experiments={lesson.experiments}
      presets={[
        { id: 'exact', label: 'Exact: "raft quorum"' },
        { id: 'semantic', label: 'Semantic: "AI answer caching"' },
        { id: 'hybrid', label: 'Hybrid RRF Fusion' },
      ]}
      activePreset={queryPreset}
      onSelectPreset={(id) => handlePreset(id as 'exact' | 'semantic' | 'hybrid')}
      onReset={() => {
        setQueryPreset('exact');
        setEfSearch(32);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'HNSW Recall@10', value: `${result.recallPercent}%`, tone: result.recallPercent > 94 ? 'good' : 'warn' },
        { label: 'Query Latency', value: `${result.latencyMs} ms`, tone: result.latencyMs > 25 ? 'warn' : 'good' },
        { label: 'efSearch Beam', value: `${efSearch}` },
        { label: 'Top Result', value: result.rows[0]?.title.split(' ')[0] ?? '-' },
      ]}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Search className="h-3.5 w-3.5 text-blue-500" />
              HNSW Graph Beam Width (`efSearch`)
            </span>
            <span className="font-mono text-[var(--accent-primary)]">efSearch = {efSearch}</span>
          </div>
          <input
            type="range"
            min={8}
            max={256}
            step={8}
            value={efSearch}
            onChange={(e) => {
              const val = Number(e.target.value);
              setEfSearch(val);
              if (val >= 96) completeExperiment(lesson.slug, 'exp-search-2');
            }}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 font-mono text-[10px] uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-3.5 py-2.5">Document</th>
                <th className="px-3.5 py-2.5">BM25 (Lexical)</th>
                <th className="px-3.5 py-2.5">Cosine (Vector)</th>
                <th className="px-3.5 py-2.5">Hybrid RRF Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {result.rows.map((row, idx) => (
                <tr key={row.id} className={idx === 0 ? 'bg-emerald-500/[0.06]' : ''}>
                  <td className="px-3.5 py-2.5 font-semibold text-[var(--text-primary)]">{row.title}</td>
                  <td className="px-3.5 py-2.5 font-mono">{row.bm25Score}</td>
                  <td className="px-3.5 py-2.5 font-mono">{row.vectorScore}</td>
                  <td className="px-3.5 py-2.5 font-mono font-bold text-[var(--accent-primary)]">{row.rrfScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LabShell>
  );
};

export const ObjectStorageLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [redundancyMode, setRedundancyMode] = useState<'3x-replication' | 'erasure-coding'>('3x-replication');
  const [failedShards, setFailedShards] = useState(0);
  const [uploadViaPresignedUrl, setUploadViaPresignedUrl] = useState(false);
  const [concurrentUploads, setConcurrentUploads] = useState(40);
  const [statusText, setStatusText] = useState(
    'Compare API-proxied uploads vs. Presigned S3 URLs, and test Reed-Solomon (6+3) Erasure Coding durability.'
  );

  const profile = useMemo(
    () =>
      calculateObjectStorageProfile({
        redundancyMode,
        dataShardsK: 6,
        parityShardsM: 3,
        failedShards,
        uploadViaPresignedUrl,
        concurrentUploads,
        fileSizeMb: 48,
      }),
    [redundancyMode, failedShards, uploadViaPresignedUrl, concurrentUploads]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Object Storage, Presigned URLs & Erasure Coding Lab"
      subtitle="See why S3 scales with metadata decoupling and Reed-Solomon (k+m) shard parity"
      experiments={lesson.experiments}
      presets={[
        { id: '3x-replication', label: '3× Replication (300 TB)' },
        { id: 'erasure-coding', label: 'Reed-Solomon 6+3 (150 TB)' },
      ]}
      activePreset={redundancyMode}
      onSelectPreset={(id) => {
        const mode = id as '3x-replication' | 'erasure-coding';
        setRedundancyMode(mode);
        if (mode === 'erasure-coding') {
          completeExperiment(lesson.slug, 'exp-blob-2');
          setStatusText('Reed-Solomon (6 data + 3 parity) slashed raw overhead from 3.0× down to 1.5×!');
        }
      }}
      onReset={() => {
        setRedundancyMode('3x-replication');
        setFailedShards(0);
        setUploadViaPresignedUrl(false);
        setConcurrentUploads(40);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Storage Overhead',
          value: `${profile.storageMultiplier}× (${profile.storedTbFor100TbRaw} TB)`,
          tone: profile.storageMultiplier <= 1.5 ? 'good' : 'warn',
        },
        {
          label: 'API Tier RAM',
          value: `${profile.apiGatewayMemoryMb} MB`,
          tone: profile.apiGatewayMemoryMb > 500 ? 'bad' : 'good',
        },
        {
          label: 'Failed Shards',
          value: `${failedShards} / ${profile.maxFailedShardsTolerated} max`,
          tone: profile.recoverable ? 'good' : 'bad',
        },
        {
          label: 'Object Durability',
          value: profile.recoverable ? 'RECOVERABLE' : 'DATA LOST',
          tone: profile.recoverable ? 'good' : 'bad',
        },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={() => {
              setUploadViaPresignedUrl((v) => !v);
              completeExperiment(lesson.slug, 'exp-blob-1');
              setStatusText(
                !uploadViaPresignedUrl
                  ? 'Presigned URL enabled: Clients stream directly to S3, dropping API server RAM to ~10 MB!'
                  : 'API Proxy mode: 40 concurrent 48 MB uploads buffer ~1.9 GB inside API gateway RAM!'
              );
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              uploadViaPresignedUrl
                ? 'bg-emerald-600 text-white'
                : 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
            }`}
          >
            <UploadCloud className="h-3.5 w-3.5" />
            {uploadViaPresignedUrl ? 'Direct Presigned S3 Upload (ON)' : 'Proxy Through API Server (Slow)'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = Math.min(5, failedShards + 1);
              setFailedShards(next);
              completeExperiment(lesson.slug, 'exp-blob-3');
              setStatusText(
                next <= profile.maxFailedShardsTolerated
                  ? `Lost ${next} shard(s): parity chunks reconstructed the original bytes cleanly.`
                  : `Lost ${next} shards (> ${profile.maxFailedShardsTolerated} parity budget): unrecoverable corruption!`
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 cursor-pointer"
          >
            <HardDrive className="h-3.5 w-3.5" />
            Kill Disk Shard ({failedShards})
          </button>

          <button
            type="button"
            onClick={() => setFailedShards(0)}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            Heal All Shards
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
          {Array.from({ length: redundancyMode === '3x-replication' ? 3 : 9 }, (_, i) => {
            const isParity = redundancyMode === 'erasure-coding' && i >= 6;
            const isDead = i < failedShards;
            return (
              <div
                key={i}
                className={`rounded-xl border p-2.5 text-center font-mono text-[11px] font-bold ${
                  isDead
                    ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300 line-through'
                    : isParity
                    ? 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {redundancyMode === '3x-replication'
                  ? `Copy #${i + 1}`
                  : isParity
                  ? `P${i - 5}`
                  : `D${i + 1}`}
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};

export const CdcAnalyticsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [runAnalyticsOnOltp, setRunAnalyticsOnOltp] = useState(true);
  const [queriedColumns, setQueriedColumns] = useState(2);
  const [rowsM, setRowsM] = useState(12);
  const [statusText, setStatusText] = useState(
    'Compare running heavy GROUP BY analytics directly on Postgres OLTP vs. Debezium WAL CDC into Columnar Parquet.'
  );

  const metrics = useMemo(
    () =>
      simulateOltpVsColumnarOlap({
        totalRowsMillions: rowsM,
        totalColumns: 24,
        queriedColumns,
        runAnalyticsOnOltp,
        cdcBatchMs: 350,
      }),
    [rowsM, queriedColumns, runAnalyticsOnOltp]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="OLTP vs. OLAP, WAL CDC & Columnar Storage Lab"
      subtitle="Protect OLTP checkout p99 latency with Debezium CDC streaming to columnar Parquet/ClickHouse"
      experiments={lesson.experiments}
      presets={[
        { id: 'oltp-direct', label: 'Query OLTP Directly' },
        { id: 'cdc-olap', label: 'Debezium CDC → Columnar OLAP' },
      ]}
      activePreset={runAnalyticsOnOltp ? 'oltp-direct' : 'cdc-olap'}
      onSelectPreset={(id) => {
        const direct = id === 'oltp-direct';
        setRunAnalyticsOnOltp(direct);
        if (direct) {
          completeExperiment(lesson.slug, 'exp-cdc-1');
          setStatusText('Full-table analytics scan evicted OLTP hot pages — checkout p99 spiked!');
        } else {
          completeExperiment(lesson.slug, 'exp-cdc-2');
          setStatusText('CDC offloaded analytics to columnar storage — OLTP checkout p99 dropped to 6ms!');
        }
      }}
      onReset={() => {
        setRunAnalyticsOnOltp(true);
        setQueriedColumns(2);
        setRowsM(12);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Checkout OLTP p99',
          value: `${metrics.oltpP99ImpactMs} ms`,
          tone: metrics.oltpP99ImpactMs > 50 ? 'bad' : 'good',
        },
        {
          label: 'Scan Reduction',
          value: `${metrics.scanReductionFactor}× less I/O`,
          tone: 'good',
        },
        {
          label: 'CDC Freshness Lag',
          value: runAnalyticsOnOltp ? '0 ms (Coupled)' : `${metrics.cdcLagMs} ms`,
        },
        {
          label: 'Columnar Pages',
          value: metrics.olapPagesScanned.toLocaleString(),
          tone: 'good',
        },
      ]}
    >
      <div className="space-y-4">
        <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>Selected Columns (of 24 wide table)</span>
              <span className="font-mono text-[var(--accent-primary)]">{queriedColumns} cols</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={queriedColumns}
              onChange={(e) => {
                setQueriedColumns(Number(e.target.value));
                completeExperiment(lesson.slug, 'exp-cdc-3');
              }}
              className="w-full accent-emerald-600"
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>Orders Table Size</span>
              <span className="font-mono text-[var(--accent-primary)]">{rowsM}M rows</span>
            </div>
            <input
              type="range"
              min={1}
              max={40}
              value={rowsM}
              onChange={(e) => setRowsM(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </label>
        </div>

        <TopologyCanvas
          height={155}
          viewBoxHeight={155}
          ariaLabel="CDC OLTP to OLAP pipeline"
          nodes={[
            {
              id: 'oltp',
              x: 110,
              y: 78,
              label: 'Postgres OLTP',
              sublabel: `${metrics.oltpP99ImpactMs}ms p99`,
              status: runAnalyticsOnOltp ? 'error' : 'healthy',
            },
            {
              id: 'cdc',
              x: 375,
              y: 78,
              label: 'WAL + Debezium',
              sublabel: runAnalyticsOnOltp ? 'Unused' : `${metrics.cdcLagMs}ms lag`,
              status: runAnalyticsOnOltp ? 'offline' : 'accent',
            },
            {
              id: 'olap',
              x: 645,
              y: 78,
              label: 'Parquet / ClickHouse',
              sublabel: `${metrics.scanReductionFactor}× fewer pages`,
              status: runAnalyticsOnOltp ? 'offline' : 'healthy',
            },
          ]}
          edges={[
            {
              from: 'oltp',
              to: 'cdc',
              active: !runAnalyticsOnOltp,
              label: 'WAL Stream',
              tone: 'success',
            },
            {
              from: 'cdc',
              to: 'olap',
              active: !runAnalyticsOnOltp,
              label: 'Columnar Batch',
              tone: 'success',
            },
          ]}
        />

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
          <Database className="h-4 w-4 shrink-0 text-emerald-500" />
          Row-store scans <strong>{metrics.oltpPagesScanned.toLocaleString()}</strong> pages (all 24 columns) vs. Columnar Parquet scanning{' '}
          <strong>{metrics.olapPagesScanned.toLocaleString()}</strong> pages ({queriedColumns} compressed columns).
        </div>
      </div>
    </LabShell>
  );
};
