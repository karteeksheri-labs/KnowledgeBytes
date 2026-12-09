import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Flame, Globe2, Shield, Trash2 } from 'lucide-react';

interface RegionEdge {
  id: string;
  city: string;
  originRttMs: number;
  edgeRttMs: number;
  cached: boolean;
  stale: boolean;
}

const INITIAL_EDGES: RegionEdge[] = [
  { id: 'nyc', city: 'New York', originRttMs: 28, edgeRttMs: 9, cached: true, stale: false },
  { id: 'lon', city: 'London', originRttMs: 98, edgeRttMs: 12, cached: true, stale: false },
  { id: 'tok', city: 'Tokyo', originRttMs: 175, edgeRttMs: 14, cached: true, stale: false },
];

export const CdnEdgeLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [cdnEnabled, setCdnEnabled] = useState(true);
  const [originShield, setOriginShield] = useState(false);
  const [swrEnabled, setSwrEnabled] = useState(false);
  const [edges, setEdges] = useState<RegionEdge[]>(INITIAL_EDGES);
  const [originHits, setOriginHits] = useState(0);
  const [edgeHits, setEdgeHits] = useState(0);
  const [lastAvgLatency, setLastAvgLatency] = useState(12);
  const [hadBurstMiss, setHadBurstMiss] = useState(false);
  const [statusText, setStatusText] = useState(
    'All 3 global PoPs are warm. Send regional traffic or purge cache to observe origin impact.'
  );

  const sendGlobalBurst = () => {
    if (!cdnEnabled) {
      setOriginHits((h) => h + 3);
      setLastAvgLatency(100);
      setHadBurstMiss(true);
      completeExperiment(lesson.slug, 'exp-cdn-1');
      setStatusText('CDN DISABLED: All 3 global users hit US-East Origin directly (~100ms avg RTT).');
      return;
    }

    let misses = 0;
    let hits = 0;
    let latSum = 0;

    const nextEdges = edges.map((edge) => {
      if (edge.cached && !edge.stale) {
        hits += 1;
        latSum += edge.edgeRttMs;
        return edge;
      }
      if (edge.cached && edge.stale && swrEnabled) {
        hits += 1;
        latSum += edge.edgeRttMs;
        return { ...edge, stale: false };
      }
      misses += 1;
      latSum += edge.originRttMs;
      return { ...edge, cached: true, stale: false };
    });

    const newOriginHits = misses > 0 ? (originShield ? 1 : misses) : 0;
    setEdges(nextEdges);
    setEdgeHits((h) => h + hits);
    setOriginHits((h) => h + newOriginHits);
    setLastAvgLatency(Math.round(latSum / 3));
    setHadBurstMiss(misses > 0);

    if (misses === 0 && swrEnabled) {
      if (originShield) completeExperiment(lesson.slug, 'exp-cdn-3');
      setStatusText('SWR served cached bytes in ~12ms while revalidating asynchronously.');
    } else if (misses > 0) {
      if (originShield) {
        completeExperiment(lesson.slug, 'exp-cdn-3');
        setStatusText(
          `THUNDERING HERD SHIELDED: ${misses} PoPs missed, collapsed by Origin Shield into 1 Origin fetch!`
        );
      } else {
        completeExperiment(lesson.slug, 'exp-cdn-2');
        setStatusText(
          `THUNDERING HERD: ${misses} PoPs missed simultaneously and sent ${misses} requests to Origin!`
        );
      }
    } else {
      completeExperiment(lesson.slug, 'exp-cdn-1');
      setStatusText('100% Edge Cache Hit across NYC, London, and Tokyo (~12ms avg latency).');
    }
  };

  const purgeAll = () => {
    setEdges((prev) =>
      prev.map((e) => ({
        ...e,
        cached: swrEnabled,
        stale: swrEnabled,
      }))
    );
    setStatusText(
      swrEnabled
        ? 'Marked caches STALE (stale-while-revalidate ready). Next burst stays fast!'
        : 'Purged all regional edge caches! Next global burst risks a thundering herd.'
    );
  };

  const total = originHits + edgeHits;
  const offloadPct = total > 0 ? Math.round((edgeHits / total) * 100) : 100;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Global CDN, Origin Shield & Thundering Herd Lab"
      subtitle="Simulate global user requests across continents and see how Origin Shield and SWR protect origin databases"
      experiments={lesson.experiments}
      presets={[
        { id: 'cdn-on', label: 'CDN Enabled' },
        { id: 'cdn-off', label: 'No CDN (Direct Origin)' },
      ]}
      activePreset={cdnEnabled ? 'cdn-on' : 'cdn-off'}
      onSelectPreset={(id) => setCdnEnabled(id === 'cdn-on')}
      onReset={() => {
        setCdnEnabled(true);
        setOriginShield(false);
        setSwrEnabled(false);
        setEdges(INITIAL_EDGES);
        setOriginHits(0);
        setEdgeHits(0);
        setLastAvgLatency(12);
        setHadBurstMiss(false);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Global Avg RTT', value: `${lastAvgLatency} ms`, tone: lastAvgLatency > 60 ? 'warn' : 'good' },
        { label: 'Edge Offload', value: `${offloadPct}%`, tone: offloadPct >= 80 ? 'good' : 'warn' },
        { label: 'Origin Hits', value: String(originHits), tone: originHits > 5 ? 'warn' : 'default' },
        { label: 'Edge Hits', value: String(edgeHits) },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <button
            type="button"
            onClick={sendGlobalBurst}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
          >
            <Flame className="h-3.5 w-3.5" />
            Fire Global Burst (NYC + LON + TOK)
          </button>

          <button
            type="button"
            onClick={purgeAll}
            disabled={!cdnEnabled}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Purge Edge Cache
          </button>

          <button
            type="button"
            onClick={() => setOriginShield((v) => !v)}
            disabled={!cdnEnabled}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              originShield
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Origin Shield: {originShield ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setSwrEnabled((v) => !v)}
            disabled={!cdnEnabled}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              swrEnabled
                ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            stale-while-revalidate: {swrEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <TopologyCanvas
          height={200}
          viewBoxHeight={200}
          ariaLabel="CDN global edge PoPs and Origin Shield topology"
          nodes={[
            {
              id: 'nyc',
              x: 110,
              y: 40,
              label: 'NYC Edge PoP',
              sublabel: cdnEnabled ? `${edges[0].edgeRttMs}ms` : 'Bypassed',
              status: !cdnEnabled ? 'offline' : edges[0].cached ? 'healthy' : 'warn',
            },
            {
              id: 'lon',
              x: 110,
              y: 100,
              label: 'London Edge PoP',
              sublabel: cdnEnabled ? `${edges[1].edgeRttMs}ms` : 'Bypassed',
              status: !cdnEnabled ? 'offline' : edges[1].cached ? 'healthy' : 'warn',
            },
            {
              id: 'tok',
              x: 110,
              y: 160,
              label: 'Tokyo Edge PoP',
              sublabel: cdnEnabled ? `${edges[2].edgeRttMs}ms` : 'Bypassed',
              status: !cdnEnabled ? 'offline' : edges[2].cached ? 'healthy' : 'warn',
            },
            {
              id: 'shield',
              x: 395,
              y: 100,
              label: originShield ? 'Origin Shield (L2)' : 'Direct Path',
              sublabel: originShield ? 'Coalesces Misses' : 'No Shield',
              status: originShield && cdnEnabled ? 'healthy' : 'accent',
            },
            {
              id: 'origin',
              x: 650,
              y: 100,
              label: 'US-East Origin',
              sublabel: `${originHits} origin hits`,
              status: !cdnEnabled || (!originShield && hadBurstMiss) ? 'warn' : 'healthy',
            },
          ]}
          edges={[
            {
              from: 'nyc',
              to: originShield && cdnEnabled ? 'shield' : 'origin',
              active: !cdnEnabled || hadBurstMiss,
              dashed: cdnEnabled && !hadBurstMiss,
              tone: !cdnEnabled ? 'warn' : 'normal',
            },
            {
              from: 'lon',
              to: originShield && cdnEnabled ? 'shield' : 'origin',
              active: !cdnEnabled || hadBurstMiss,
              dashed: cdnEnabled && !hadBurstMiss,
              tone: !cdnEnabled ? 'warn' : 'normal',
            },
            {
              from: 'tok',
              to: originShield && cdnEnabled ? 'shield' : 'origin',
              active: !cdnEnabled || hadBurstMiss,
              dashed: cdnEnabled && !hadBurstMiss,
              tone: !cdnEnabled ? 'warn' : 'normal',
            },
            ...(originShield && cdnEnabled
              ? [
                  {
                    from: 'shield',
                    to: 'origin',
                    label: '1 Coalesced Fetch',
                    active: hadBurstMiss,
                    tone: 'success' as const,
                  },
                ]
              : []),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          {edges.map((edge) => (
            <div
              key={edge.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Globe2 className="h-4 w-4 text-[var(--accent-primary)]" />
                  {edge.city} Edge PoP
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    !cdnEnabled
                      ? 'bg-slate-500/10 text-slate-500'
                      : edge.cached && !edge.stale
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : edge.stale
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {!cdnEnabled
                    ? 'BYPASSED'
                    : edge.stale
                    ? 'STALE (SWR)'
                    : edge.cached
                    ? 'WARM'
                    : 'COLD MISS'}
                </span>
              </div>
              <div className="mt-2 flex justify-between text-xs text-[var(--text-secondary)]">
                <span>
                  Edge RTT:{' '}
                  <strong className="font-mono text-[var(--text-primary)]">{edge.edgeRttMs}ms</strong>
                </span>
                <span>
                  Origin RTT:{' '}
                  <strong className="font-mono text-[var(--text-primary)]">
                    {edge.originRttMs}ms
                  </strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};
