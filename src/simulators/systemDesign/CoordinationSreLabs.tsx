import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  analyzeDistributedTrace,
  calculateSloAndTailHedging,
  evaluateFencingLockWrite,
  mintSnowflakeId,
  simulateCellAndMultiRegion,
} from '@/simulators/engines/systemDesignEngines';
import { Activity, Clock, Lock, ShieldAlert, Zap } from 'lucide-react';

export const ClocksLocksLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [workerId, setWorkerId] = useState(42);
  const [seq, setSeq] = useState(7);
  const [useFencing, setUseFencing] = useState(false);
  const [maxSeenToken, setMaxSeenToken] = useState(34);
  const [clientAToken, setClientAToken] = useState(33);
  const [lastOutcome, setLastOutcome] = useState<string>(
    'Simulate a GC pause zombie write from Client A (token #33) after Client B already acquired lock #34.'
  );
  const [corrupted, setCorrupted] = useState(false);

  const snowflake = useMemo(
    () => mintSnowflakeId(1_733_850_000_000, workerId, seq),
    [workerId, seq]
  );

  const runZombieWrite = () => {
    const res = evaluateFencingLockWrite({
      useFencingTokens: useFencing,
      clientToken: clientAToken,
      currentMaxSeenToken: maxSeenToken,
      clientPausedInGc: true,
    });
    setMaxSeenToken(res.maxSeenToken);
    setCorrupted(res.dataCorruptionRisk);
    setLastOutcome(res.reason);
    if (!useFencing) {
      completeExperiment(lesson.slug, 'exp-clock-2');
    } else {
      completeExperiment(lesson.slug, 'exp-clock-3');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Snowflake IDs, Logical Clocks & Fencing Token Lab"
      subtitle="Inspect 64-bit time-sortable IDs and stop GC-pause zombie writes using monotonic fencing tokens"
      experiments={lesson.experiments}
      presets={[
        { id: 'unsafe', label: 'Naive Lease Lock (Unsafe)' },
        { id: 'fenced', label: 'Monotonic Fencing Tokens' },
      ]}
      activePreset={useFencing ? 'fenced' : 'unsafe'}
      onSelectPreset={(id) => setUseFencing(id === 'fenced')}
      onReset={() => {
        setWorkerId(42);
        setSeq(7);
        setUseFencing(false);
        setMaxSeenToken(34);
        setClientAToken(33);
        setCorrupted(false);
      }}
      statusText={lastOutcome}
      telemetry={[
        { label: 'Snowflake 64-bit ID', value: snowflake.idString.slice(0, 12) + '…' },
        { label: 'Client A Token', value: `#${clientAToken}` },
        { label: 'Storage Max Token', value: `#${maxSeenToken}` },
        {
          label: 'Storage Safety',
          value: corrupted ? 'CORRUPTED!' : 'PROTECTED',
          tone: corrupted ? 'bad' : 'good',
        },
      ]}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Clock className="h-3.5 w-3.5 text-violet-500" />
              64-Bit Snowflake Anatomy (Timestamp 41b | Worker 10b | Sequence 12b)
            </span>
            <button
              type="button"
              onClick={() => {
                setSeq((s) => (s + 1) % 4096);
                completeExperiment(lesson.slug, 'exp-clock-1');
              }}
              className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-bold text-white cursor-pointer"
            >
              Mint Next ID (Seq +1)
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">41b TIMESTAMP</div>
              <div className="font-bold text-blue-600 dark:text-blue-300">{snowflake.timestampMs}</div>
            </div>
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">10b WORKER ID</div>
              <div className="font-bold text-emerald-600 dark:text-emerald-300">{workerId}</div>
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">12b SEQUENCE</div>
              <div className="font-bold text-amber-600 dark:text-amber-300">{seq}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">
            <strong>Scenario:</strong> Client A held token <code>#33</code>, froze in a 20s JVM GC pause, and Client B acquired <code>#34</code> and wrote to storage. Now Client A wakes up!
          </div>
          <button
            type="button"
            onClick={runZombieWrite}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            Wake Zombie Client A &amp; Write (#33)
          </button>
        </div>
      </div>
    </LabShell>
  );
};

export const SloHedgingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [targetSlo, setTargetSlo] = useState(99.9);
  const [serialDeps, setSerialDeps] = useState(5);
  const [outageMins, setOutageMins] = useState(12);
  const [fanoutCalls, setFanoutCalls] = useState(25);
  const [hedged, setHedged] = useState(false);

  const metrics = useMemo(
    () =>
      calculateSloAndTailHedging({
        targetSloPct: targetSlo,
        serialDeps,
        perServiceAvailPct: 99.9,
        currentOutageMinutes: outageMins,
        fanoutCalls,
        hedgedRequestsEnabled: hedged,
      }),
    [targetSlo, serialDeps, outageMins, fanoutCalls, hedged]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="SLOs, Error Budgets & Tail-Latency Hedging Lab"
      subtitle="See how serial dependencies crush availability and how p95 hedged RPCs tame fan-out tail latency"
      experiments={lesson.experiments}
      presets={[
        { id: 'no-hedge', label: 'Standard RPC Fan-Out' },
        { id: 'hedged', label: 'Hedged Requests (p95 Backup)' },
      ]}
      activePreset={hedged ? 'hedged' : 'no-hedge'}
      onSelectPreset={(id) => {
        const next = id === 'hedged';
        setHedged(next);
        if (next) completeExperiment(lesson.slug, 'exp-slo-3');
      }}
      onReset={() => {
        setTargetSlo(99.9);
        setSerialDeps(5);
        setOutageMins(12);
        setFanoutCalls(25);
        setHedged(false);
      }}
      statusText={
        hedged
          ? `Hedged backup RPCs cut 25-call fan-out tail probability to ${metrics.fanoutTailExceedPct}% (p99 = ${metrics.effectiveP99Ms}ms) for +5% extra RPCs!`
          : `With ${fanoutCalls} parallel calls, ${metrics.fanoutTailExceedPct}% of page loads hit at least one slow p99 call (${metrics.effectiveP99Ms}ms).`
      }
      telemetry={[
        {
          label: '30d Error Budget',
          value: `${metrics.monthlyErrorBudgetMinutes} min`,
        },
        {
          label: 'Budget Burn',
          value: `${metrics.burnRateMultiplier}×`,
          tone: metrics.burnRateMultiplier >= 1 ? 'bad' : 'good',
        },
        {
          label: 'Composite SLA',
          value: `${metrics.compositeAvailabilityPct}%`,
          tone: metrics.compositeAvailabilityPct < 99.7 ? 'warn' : 'good',
        },
        {
          label: 'Fan-Out p99',
          value: `${metrics.effectiveP99Ms} ms`,
          tone: metrics.effectiveP99Ms > 120 ? 'bad' : 'good',
        },
      ]}
    >
      <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-3">
        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>Serial Critical Dependencies</span>
            <span className="font-mono text-[var(--accent-primary)]">{serialDeps}</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            value={serialDeps}
            onChange={(e) => {
              setSerialDeps(Number(e.target.value));
              completeExperiment(lesson.slug, 'exp-slo-1');
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>Outage Minutes Used</span>
            <span className="font-mono text-[var(--accent-primary)]">{outageMins}m</span>
          </div>
          <input
            type="range"
            min={0}
            max={80}
            value={outageMins}
            onChange={(e) => {
              setOutageMins(Number(e.target.value));
              completeExperiment(lesson.slug, 'exp-slo-2');
            }}
            className="w-full accent-amber-600"
          />
        </label>

        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>Parallel Fan-Out RPCs</span>
            <span className="font-mono text-[var(--accent-primary)]">{fanoutCalls}</span>
          </div>
          <input
            type="range"
            min={1}
            max={40}
            value={fanoutCalls}
            onChange={(e) => setFanoutCalls(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
        </label>
      </div>
    </LabShell>
  );
};

export const ObservabilityTracingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [nPlusOneBug, setNPlusOneBug] = useState(true);
  const [samplingMode, setSamplingMode] = useState<'head-1pct' | 'tail-based'>('head-1pct');
  const [hasErrorSpan, setHasErrorSpan] = useState(true);

  const trace = useMemo(
    () => analyzeDistributedTrace({ nPlusOneBug, samplingMode, hasErrorSpan }),
    [nPlusOneBug, samplingMode, hasErrorSpan]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="OpenTelemetry Trace Waterfall & Tail-Sampling Lab"
      subtitle="Diagnose sequential N+1 microservice stalls and capture 100% of error traces via tail sampling"
      experiments={lesson.experiments}
      presets={[
        { id: 'nplus1', label: 'N+1 Sequential Bug' },
        { id: 'batched', label: 'Batched Query Fix' },
      ]}
      activePreset={nPlusOneBug ? 'nplus1' : 'batched'}
      onSelectPreset={(id) => {
        const bug = id === 'nplus1';
        setNPlusOneBug(bug);
        if (bug) completeExperiment(lesson.slug, 'exp-otel-1');
        else completeExperiment(lesson.slug, 'exp-otel-2');
      }}
      onReset={() => {
        setNPlusOneBug(true);
        setSamplingMode('head-1pct');
        setHasErrorSpan(true);
      }}
      statusText={`Critical path: ${trace.criticalService} (${trace.criticalSharePct}% of ${trace.totalDurationMs}ms). Error trace capture: ${trace.errorsCapturedPct}%.`}
      telemetry={[
        {
          label: 'Trace Total Time',
          value: `${trace.totalDurationMs} ms`,
          tone: trace.totalDurationMs > 120 ? 'bad' : 'good',
        },
        { label: 'Critical Path', value: trace.criticalService },
        { label: 'Span Count', value: `${trace.spans.length} spans` },
        {
          label: 'Errors Captured',
          value: `${trace.errorsCapturedPct}%`,
          tone: trace.errorsCapturedPct === 100 ? 'good' : 'warn',
        },
      ]}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSamplingMode('head-1pct')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                samplingMode === 'head-1pct'
                  ? 'bg-amber-600 text-white'
                  : 'border border-[var(--border-subtle)]'
              }`}
            >
              Head Sampling (1% Random)
            </button>
            <button
              type="button"
              onClick={() => {
                setSamplingMode('tail-based');
                completeExperiment(lesson.slug, 'exp-otel-3');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                samplingMode === 'tail-based'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-[var(--border-subtle)]'
              }`}
            >
              Tail Sampling (100% Errors + Slow)
            </button>
          </div>
          <button
            type="button"
            onClick={() => setHasErrorSpan((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Activity className="h-3.5 w-3.5 text-rose-500" />
            {hasErrorSpan ? 'Error Span: ON' : 'Error Span: OFF'}
          </button>
        </div>

        <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          {trace.spans.map((sp) => {
            const leftPct = (sp.startMs / Math.max(1, trace.totalDurationMs)) * 100;
            const widthPct = Math.max(3, (sp.durationMs / Math.max(1, trace.totalDurationMs)) * 100);
            return (
              <div key={sp.id} className="grid grid-cols-[150px_1fr_52px] items-center gap-2 text-[11px]">
                <span className="truncate font-mono font-semibold text-[var(--text-secondary)]">
                  {sp.service}: {sp.operation}
                </span>
                <div className="relative h-4 rounded bg-[var(--bg-elevated)]/70">
                  <div
                    className={`absolute top-0.5 bottom-0.5 rounded ${
                      sp.status === 'error' ? 'bg-rose-500' : 'bg-blue-500'
                    }`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                </div>
                <span className="font-mono text-right text-[var(--text-muted)]">{sp.durationMs}ms</span>
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};

export const MultiRegionCellsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [arch, setArch] = useState<'monolith-shared' | 'cellular'>('monolith-shared');
  const [cellCount, setCellCount] = useState(10);
  const [replicationMode, setReplicationMode] = useState<'active-passive' | 'active-active'>('active-passive');
  const [regionDown, setRegionDown] = useState(false);
  const [schemaStep, setSchemaStep] = useState<'destructive-drop' | 'expand-contract'>('expand-contract');

  const outcome = useMemo(
    () =>
      simulateCellAndMultiRegion({
        architecture: arch,
        cellCount,
        replicationMode,
        regionDown,
        schemaStep,
      }),
    [arch, cellCount, replicationMode, regionDown, schemaStep]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Multi-Region Failover & Cell-Based Isolation Lab"
      subtitle="Contain poison-pill blast radius with cells and verify RPO/RTO across regional outages"
      experiments={lesson.experiments}
      presets={[
        { id: 'monolith-shared', label: 'Shared Monolith Fleet' },
        { id: 'cellular', label: 'Cellular Isolation (10 Cells)' },
      ]}
      activePreset={arch}
      onSelectPreset={(id) => {
        const next = id as 'monolith-shared' | 'cellular';
        setArch(next);
        completeExperiment(lesson.slug, 'exp-cell-1');
      }}
      onReset={() => {
        setArch('monolith-shared');
        setCellCount(10);
        setReplicationMode('active-passive');
        setRegionDown(false);
        setSchemaStep('expand-contract');
      }}
      statusText={outcome.statusMessage}
      telemetry={[
        {
          label: 'Blast Radius',
          value: `${outcome.tenantsAffectedPct}% tenants`,
          tone: outcome.tenantsAffectedPct > 20 ? 'bad' : 'good',
        },
        {
          label: 'Outage RPO / RTO',
          value: `${outcome.rpoSeconds}s / ${outcome.rtoSeconds}s`,
          tone: outcome.rtoSeconds > 10 ? 'warn' : 'good',
        },
        {
          label: 'Schema Safety',
          value: outcome.safeZeroDowntimeMigration ? 'Expand-Contract OK' : 'BREAKING DROP',
          tone: outcome.safeZeroDowntimeMigration ? 'good' : 'bad',
        },
        { label: 'Active Cells', value: arch === 'cellular' ? `${cellCount} Cells` : '1 Shared' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={() => {
              setReplicationMode((m) => (m === 'active-passive' ? 'active-active' : 'active-passive'));
              completeExperiment(lesson.slug, 'exp-cell-2');
            }}
            className="rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-300 cursor-pointer"
          >
            Topology: {replicationMode === 'active-active' ? 'Active-Active' : 'Active-Passive'}
          </button>

          <button
            type="button"
            onClick={() => {
              setRegionDown((v) => !v);
              completeExperiment(lesson.slug, 'exp-cell-2');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              regionDown ? 'bg-rose-600 text-white' : 'border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {regionDown ? 'US-EAST-1 OFFLINE' : 'Fail US-EAST-1 Region'}
          </button>

          <button
            type="button"
            onClick={() => {
              setSchemaStep((s) => (s === 'destructive-drop' ? 'expand-contract' : 'destructive-drop'));
              completeExperiment(lesson.slug, 'exp-cell-3');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              schemaStep === 'expand-contract'
                ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-600 text-white'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Migration: {schemaStep === 'expand-contract' ? 'Expand → Dual-Write → Contract' : 'Direct DROP COLUMN (Unsafe)'}
          </button>
        </div>

        <TopologyCanvas
          height={155}
          viewBoxHeight={155}
          ariaLabel="Cell and multi-region topology"
          nodes={[
            {
              id: 'router',
              x: 105,
              y: 78,
              label: 'Cell / Geo Router',
              sublabel: 'Tenant → Cell ID',
              status: 'accent',
            },
            {
              id: 'cell1',
              x: 375,
              y: 45,
              label: arch === 'cellular' ? 'Cell #1 (Poisoned)' : 'Shared Global Pool',
              sublabel: `${outcome.tenantsAffectedPct}% impacted`,
              status: 'error',
            },
            {
              id: 'cell2',
              x: 375,
              y: 118,
              label: arch === 'cellular' ? 'Cells #2–#10' : 'No Isolation',
              sublabel: arch === 'cellular' ? '100% Isolated & Green' : 'Degraded too',
              status: arch === 'cellular' ? 'healthy' : 'offline',
            },
            {
              id: 'dr',
              x: 645,
              y: 78,
              label: 'EU-WEST Region',
              sublabel: regionDown ? `Took over in ${outcome.rtoSeconds}s` : 'Standby / Active',
              status: regionDown ? 'warn' : 'healthy',
            },
          ]}
          edges={[
            { from: 'router', to: 'cell1', active: true, tone: 'error', label: 'Bad Tenant' },
            { from: 'router', to: 'cell2', active: arch === 'cellular', tone: 'success', label: 'Healthy 90%' },
            { from: 'cell2', to: 'dr', active: true, tone: regionDown ? 'warn' : 'success', label: replicationMode },
          ]}
        />
      </div>
    </LabShell>
  );
};
