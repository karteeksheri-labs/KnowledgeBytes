import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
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
  const [cdnEnabled, setCdnEnabled] = useState(true);
  const [originShield, setOriginShield] = useState(false);
  const [swrEnabled, setSwrEnabled] = useState(false);
  const [edges, setEdges] = useState<RegionEdge[]>(INITIAL_EDGES);
  const [originHits, setOriginHits] = useState(0);
  const [edgeHits, setEdgeHits] = useState(0);
  const [lastAvgLatency, setLastAvgLatency] = useState(12);
  const [statusText, setStatusText] = useState(
    'All 3 global PoPs are warm. Send regional traffic or purge cache to observe origin impact.'
  );

  const sendGlobalBurst = () => {
    if (!cdnEnabled) {
      setOriginHits((h) => h + 3);
      setLastAvgLatency(100);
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
        // Background refresh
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

    if (misses === 0 && swrEnabled) {
      setStatusText('SWR served cached bytes in ~12ms while revalidating asynchronously.');
    } else if (misses > 0) {
      setStatusText(
        originShield
          ? `THUNDERING HERD SHIELDED: ${misses} PoPs missed, collapsed by Origin Shield into 1 Origin fetch!`
          : `THUNDERING HERD: ${misses} PoPs missed simultaneously and sent ${misses} requests to Origin!`
      );
    } else {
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
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Global Avg RTT', value: `${lastAvgLatency} ms`, tone: lastAvgLatency > 60 ? 'warn' : 'good' },
        { label: 'Edge Offload', value: `${offloadPct}%`, tone: offloadPct >= 80 ? 'good' : 'warn' },
        { label: 'Origin Hits', value: String(originHits), tone: originHits > 5 ? 'warn' : 'default' },
        { label: 'Edge Hits', value: String(edgeHits) },
      ]}
    >
      <div className="space-y-5">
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

        <div className="grid gap-3 sm:grid-cols-3">
          {edges.map((edge) => (
            <div
              key={edge.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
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
                  {!cdnEnabled ? 'BYPASSED' : edge.stale ? 'STALE (SWR)' : edge.cached ? 'WARM' : 'COLD MISS'}
                </span>
              </div>
              <div className="mt-3 flex justify-between text-xs text-[var(--text-secondary)]">
                <span>Edge RTT: <strong className="font-mono text-[var(--text-primary)]">{edge.edgeRttMs}ms</strong></span>
                <span>Origin RTT: <strong className="font-mono text-[var(--text-primary)]">{edge.originRttMs}ms</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};
