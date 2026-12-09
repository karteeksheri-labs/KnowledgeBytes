import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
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
  { label: 'NVMe SSD Random Read', time: '100 µs', widthPct: 22, color: 'bg-cyan-500' },
  { label: 'Same-AZ Redis RPC', time: '0.5 ms', widthPct: 32, color: 'bg-blue-500' },
  { label: 'Cross-US RTT (East ↔ West)', time: '70 ms', widthPct: 72, color: 'bg-amber-500' },
  { label: 'Cross-Ocean RTT + TLS', time: '150+ ms', widthPct: 100, color: 'bg-rose-500' },
];

export const EstimationLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [preset, setPreset] = useState('social');
  const [input, setInput] = useState<EstimationInput>(PRESETS.social);
  const [parallelRpcs, setParallelRpcs] = useState(20);

  const output = useMemo(() => calculateCapacity(input), [input]);

  const checkAutoExperiments = (nextInput: EstimationInput, nextPreset: string) => {
    if (nextPreset === 'social' && nextInput.cacheHitRatePercent <= 50) {
      completeExperiment(lesson.slug, 'exp-est-1');
    }
    if (nextInput.avgPayloadKb >= 64 && nextInput.readRatioPercent <= 30) {
      completeExperiment(lesson.slug, 'exp-est-2');
    }
  };

  const applyPreset = (id: string) => {
    setPreset(id);
    setInput(PRESETS[id]);
    checkAutoExperiments(PRESETS[id], id);
  };

  const updateInput = (patch: Partial<EstimationInput>) => {
    const next = { ...input, ...patch };
    setInput(next);
    checkAutoExperiments(next, preset);
  };

  const fmt = (n: number) =>
    n >= 1_000_000
      ? `${(n / 1_000_000).toFixed(2)}M`
      : n >= 1_000
      ? `${(n / 1_000).toFixed(1)}K`
      : n.toFixed(0);

  const slowPageProbabilityPct = ((1 - 0.99 ** parallelRpcs) * 100).toFixed(1);
  const fanoutCurvePoints = Array.from({ length: 25 }, (_, i) => {
    const n = i * 2 + 1; // 1..49
    const p = 1 - 0.99 ** n;
    const x = 10 + (i / 24) * 260;
    const y = 78 - p * 68;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const cacheHitQps = output.readQps * (input.cacheHitRatePercent / 100);
  const originHeated = output.originQps > 15_000;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Back-of-the-Envelope Capacity & Tail-Latency Workbench"
      subtitle="Size QPS, storage, and origin load live, inspect the traffic waterfall, and model parallel RPC tail amplification"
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
          tone: originHeated ? 'bad' : output.originQps > 5000 ? 'warn' : 'good',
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
      <div className="space-y-5">
        {/* Live Traffic Waterfall SVG */}
        <TopologyCanvas
          height={155}
          viewBoxHeight={160}
          ariaLabel="Traffic waterfall from clients to cache and origin database"
          nodes={[
            {
              id: 'clients',
              x: 90,
              y: 80,
              label: 'Clients (DAU)',
              sublabel: `${fmt(input.dau)} users`,
              status: 'accent',
            },
            {
              id: 'fleet',
              x: 300,
              y: 80,
              label: `App Fleet (×${output.estimatedAppServers})`,
              sublabel: `${fmt(output.peakQps)} peak QPS`,
              status: output.estimatedAppServers > 40 ? 'warn' : 'healthy',
            },
            {
              id: 'cache',
              x: 525,
              y: 42,
              label: 'Redis Cache',
              sublabel: `${input.cacheHitRatePercent}% hit (${fmt(cacheHitQps)}/s)`,
              status: input.cacheHitRatePercent >= 80 ? 'healthy' : 'warn',
            },
            {
              id: 'origin',
              x: 670,
              y: 112,
              label: 'Origin Database',
              sublabel: `${fmt(output.originQps)} QPS`,
              status: originHeated ? 'error' : output.originQps > 5000 ? 'warn' : 'healthy',
              badge: originHeated ? 'BOTTLENECK' : undefined,
            },
          ]}
          edges={[
            {
              from: 'clients',
              to: 'fleet',
              label: `${fmt(output.peakQps)}/s`,
              active: true,
            },
            {
              from: 'fleet',
              to: 'cache',
              label: `${fmt(cacheHitQps)}/s served`,
              active: input.cacheHitRatePercent > 0,
              tone: 'success',
            },
            {
              from: 'fleet',
              to: 'origin',
              label: `${fmt(output.originQps)}/s misses+writes`,
              active: true,
              tone: originHeated ? 'error' : 'warn',
            },
          ]}
        />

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
                onChange={(e) => updateInput({ dau: Number(e.target.value) })}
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
                onChange={(e) => updateInput({ requestsPerUserPerDay: Number(e.target.value) })}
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
                onChange={(e) => updateInput({ readRatioPercent: Number(e.target.value) })}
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
                onChange={(e) => updateInput({ cacheHitRatePercent: Number(e.target.value) })}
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
                onChange={(e) => updateInput({ avgPayloadKb: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </label>
          </div>

          {/* Right Column: Fan-out Tail Amplification + Latency Hierarchy */}
          <div className="space-y-4">
            {/* Tail-Latency Fan-Out Curve */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Tail-at-Scale Fan-Out (p99=1%)
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                  {slowPageProbabilityPct}% slow pages
                </span>
              </div>

              <label className="mt-2 block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Parallel RPCs per request</span>
                  <span className="font-mono font-bold">{parallelRpcs} calls</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={parallelRpcs}
                  onChange={(e) => setParallelRpcs(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>

              <svg viewBox="0 0 280 86" className="mt-2 w-full h-20 overflow-visible">
                <line x1={10} y1={78} x2={270} y2={78} stroke="var(--border-subtle)" />
                <polyline
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  points={fanoutCurvePoints}
                />
                <circle
                  cx={10 + ((parallelRpcs - 1) / 48) * 260}
                  cy={78 - (1 - 0.99 ** parallelRpcs) * 68}
                  r={4.5}
                  fill="#ef4444"
                />
              </svg>
            </div>

            {/* Latency Hierarchy */}
            <div
              onClick={() => completeExperiment(lesson.slug, 'exp-est-3')}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 cursor-pointer hover:border-[var(--border-strong)]"
              title="Click to verify latency tier comparison"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Order-of-Magnitude Latency (Click to Verify)
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-[var(--accent-primary)]">
                  Egress: {output.egressBandwidthMbps >= 1000
                    ? `${(output.egressBandwidthMbps / 1000).toFixed(1)} Gbps`
                    : `${output.egressBandwidthMbps.toFixed(0)} Mbps`}
                </span>
              </div>
              <div className="space-y-2">
                {LATENCY_TIERS.map((tier) => (
                  <div key={tier.label} className="space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-[var(--text-secondary)]">{tier.label}</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {tier.time}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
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
      </div>
    </LabShell>
  );
};
