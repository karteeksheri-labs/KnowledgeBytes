import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { calculateCapacity, type EstimationInput } from './engines/estimationEngine';
import type { ConceptLesson } from '@/types/course';

const PRESETS: Record<string, EstimationInput> = {
  startup: {
    dau: 500_000,
    requestsPerUserPerDay: 20,
    readRatioPercent: 85,
    avgPayloadKb: 8,
    cacheHitRatePercent: 75,
    retentionYears: 3,
  },
  social: {
    dau: 50_000_000,
    requestsPerUserPerDay: 40,
    readRatioPercent: 90,
    avgPayloadKb: 16,
    cacheHitRatePercent: 90,
    retentionYears: 5,
  },
  telemetry: {
    dau: 2_000_000,
    requestsPerUserPerDay: 120,
    readRatioPercent: 20,
    avgPayloadKb: 64,
    cacheHitRatePercent: 40,
    retentionYears: 5,
  },
};

const LATENCY_TIERS = [
  { label: 'L1 CPU Cache', time: '1 ns', widthPct: 4, color: 'bg-emerald-500' },
  { label: 'Main Memory (RAM)', time: '100 ns', widthPct: 12, color: 'bg-emerald-400' },
  { label: 'Same-AZ Redis RPC', time: '0.5 ms', widthPct: 30, color: 'bg-blue-500' },
  { label: 'NVMe SSD Random Read', time: '100 µs', widthPct: 22, color: 'bg-cyan-500' },
  { label: 'Cross-US RTT (East ↔ West)', time: '70 ms', widthPct: 72, color: 'bg-amber-500' },
  { label: 'Cross-Ocean RTT + TLS', time: '150+ ms', widthPct: 100, color: 'bg-rose-500' },
];

export const EstimationLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const [preset, setPreset] = useState('social');
  const [input, setInput] = useState<EstimationInput>(PRESETS.social);

  const output = useMemo(() => calculateCapacity(input), [input]);

  const applyPreset = (id: string) => {
    setPreset(id);
    setInput(PRESETS[id]);
  };

  const fmt = (n: number) =>
    n >= 1_000_000
      ? `${(n / 1_000_000).toFixed(2)}M`
      : n >= 1_000
      ? `${(n / 1_000).toFixed(1)}K`
      : n.toFixed(0);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Back-of-the-Envelope Capacity & Latency Workbench"
      subtitle="Adjust DAU, payload, read/write ratio, and cache hit rate to size servers, storage, and origin QPS"
      experiments={lesson.experiments}
      presets={[
        { id: 'startup', label: 'Startup (500K)' },
        { id: 'social', label: 'Social Feed (50M)' },
        { id: 'telemetry', label: 'Write-Heavy IoT' },
      ]}
      activePreset={preset}
      onSelectPreset={applyPreset}
      onReset={() => applyPreset('social')}
      telemetry={[
        { label: 'Peak QPS', value: `${fmt(output.peakQps)}/s` },
        {
          label: 'Origin DB QPS',
          value: `${fmt(output.originQps)}/s`,
          tone: output.originQps > 10000 ? 'warn' : 'good',
        },
        {
          label: '5-Yr Storage',
          value:
            output.totalRetentionTb >= 1000
              ? `${(output.totalRetentionTb / 1024).toFixed(2)} PB`
              : `${output.totalRetentionTb.toFixed(1)} TB`,
        },
        { label: 'App Fleet Size', value: `${output.estimatedAppServers} nodes` },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Workload Parameters
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Daily Active Users (DAU)</span>
              <span className="font-mono font-bold">{fmt(input.dau)}</span>
            </div>
            <input
              type="range"
              min={100_000}
              max={100_000_000}
              step={100_000}
              value={input.dau}
              onChange={(e) => setInput({ ...input, dau: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Requests / User / Day</span>
              <span className="font-mono font-bold">{input.requestsPerUserPerDay}</span>
            </div>
            <input
              type="range"
              min={5}
              max={200}
              step={5}
              value={input.requestsPerUserPerDay}
              onChange={(e) =>
                setInput({ ...input, requestsPerUserPerDay: Number(e.target.value) })
              }
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Read Ratio (%)</span>
              <span className="font-mono font-bold">
                {input.readRatioPercent}% R / {100 - input.readRatioPercent}% W
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={99}
              step={1}
              value={input.readRatioPercent}
              onChange={(e) => setInput({ ...input, readRatioPercent: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Cache Hit Rate (%)</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {input.cacheHitRatePercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={99}
              step={1}
              value={input.cacheHitRatePercent}
              onChange={(e) => setInput({ ...input, cacheHitRatePercent: Number(e.target.value) })}
              className="w-full accent-emerald-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Avg Payload Size (KB)</span>
              <span className="font-mono font-bold">{input.avgPayloadKb} KB</span>
            </div>
            <input
              type="range"
              min={1}
              max={128}
              step={1}
              value={input.avgPayloadKb}
              onChange={(e) => setInput({ ...input, avgPayloadKb: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </label>
        </div>

        {/* Live Funnel & Latency Hierarchy */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Traffic & Bandwidth Breakdown
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
                <div className="text-[var(--text-muted)]">Avg QPS</div>
                <div className="font-mono text-sm font-bold">{fmt(output.avgQps)}/s</div>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
                <div className="text-[var(--text-muted)]">Peak Egress</div>
                <div className="font-mono text-sm font-bold">
                  {output.egressBandwidthMbps >= 1000
                    ? `${(output.egressBandwidthMbps / 1000).toFixed(2)} Gbps`
                    : `${output.egressBandwidthMbps.toFixed(0)} Mbps`}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
                <div className="text-[var(--text-muted)]">Peak Read / Write</div>
                <div className="font-mono text-sm font-bold">
                  {fmt(output.readQps)} / {fmt(output.writeQps)}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5">
                <div className="text-[var(--text-muted)]">Daily Storage Growth</div>
                <div className="font-mono text-sm font-bold">
                  {output.dailyStorageGb.toFixed(1)} GB/day
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Log-Scale Latency Numbers (Visual Order of Magnitude)
            </div>
            <div className="space-y-2.5">
              {LATENCY_TIERS.map((tier) => (
                <div key={tier.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">{tier.label}</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {tier.time}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className={`h-full rounded-full ${tier.color}`}
                      style={{ width: `${tier.widthPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};
