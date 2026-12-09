import React, { useEffect, useRef, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Server, Skull, RefreshCw } from 'lucide-react';

type LbAlgo = 'round-robin' | 'weighted' | 'least-conn' | 'p2c';

interface BackendServer {
  id: string;
  name: string;
  weight: number;
  healthy: boolean;
  activeJobs: number[]; // remaining ticks per active request
  totalServed: number;
}

const INITIAL_SERVERS: BackendServer[] = [
  { id: 's1', name: 'Node 1 (2x)', weight: 2, healthy: true, activeJobs: [], totalServed: 0 },
  { id: 's2', name: 'Node 2 (1x)', weight: 1, healthy: true, activeJobs: [], totalServed: 0 },
  { id: 's3', name: 'Node 3 (1x)', weight: 1, healthy: true, activeJobs: [], totalServed: 0 },
  { id: 's4', name: 'Node 4 (1x)', weight: 1, healthy: true, activeJobs: [], totalServed: 0 },
];

export const LoadBalancerLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [algo, setAlgo] = useState<LbAlgo>('round-robin');
  const [mixedTraffic, setMixedTraffic] = useState(true);
  const [isRunning, setIsRunning] = useState(true);
  const [servers, setServers] = useState<BackendServer[]>(INITIAL_SERVERS);
  const [queueHistory, setQueueHistory] = useState<number[]>([2, 3, 2, 4]);
  const [statusText, setStatusText] = useState('Routing incoming HTTP requests across 4 backend nodes.');
  const rrPointer = useRef(0);
  const tickCounter = useRef(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      tickCounter.current += 1;
      setServers((prev) => {
        const next = prev.map((s) => ({
          ...s,
          activeJobs: s.activeJobs.map((t) => t - 1).filter((t) => t > 0),
        }));

        const healthyIndices = next
          .map((s, idx) => (s.healthy ? idx : -1))
          .filter((idx) => idx !== -1);

        if (healthyIndices.length === 0) {
          setStatusText('503 SERVICE UNAVAILABLE: All backend nodes failed health checks!');
          return next;
        }

        // Dispatch 2 incoming requests per tick
        for (let r = 0; r < 2; r++) {
          let chosenIdx = healthyIndices[0];
          if (algo === 'round-robin') {
            chosenIdx = healthyIndices[rrPointer.current % healthyIndices.length];
            rrPointer.current += 1;
          } else if (algo === 'weighted') {
            const expanded: number[] = [];
            for (const idx of healthyIndices) {
              for (let w = 0; w < next[idx].weight; w++) expanded.push(idx);
            }
            chosenIdx = expanded[rrPointer.current % expanded.length];
            rrPointer.current += 1;
          } else if (algo === 'least-conn') {
            chosenIdx = healthyIndices.reduce((best, cur) =>
              next[cur].activeJobs.length < next[best].activeJobs.length ? cur : best
            , healthyIndices[0]);
          } else {
            // Power of Two Choices
            const a = healthyIndices[Math.floor(Math.random() * healthyIndices.length)];
            const b = healthyIndices[Math.floor(Math.random() * healthyIndices.length)];
            chosenIdx = next[a].activeJobs.length <= next[b].activeJobs.length ? a : b;
          }

          // Slow query every 5th request in mixed mode (favors landing heavily on unlucky nodes in RR)
          const isSlow = mixedTraffic && (tickCounter.current + r) % 4 === 0;
          const duration = isSlow ? 8 : 2;
          next[chosenIdx] = {
            ...next[chosenIdx],
            activeJobs: [...next[chosenIdx].activeJobs, duration],
            totalServed: next[chosenIdx].totalServed + 1,
          };
        }

        const maxDepth = Math.max(...next.map((s) => s.activeJobs.length));
        setQueueHistory((q) => [...q.slice(-14), maxDepth]);
        if (algo === 'round-robin' && mixedTraffic && maxDepth >= 4) {
          completeExperiment(lesson.slug, 'exp-lb-1');
        }
        if ((algo === 'least-conn' || algo === 'p2c') && mixedTraffic) {
          completeExperiment(lesson.slug, 'exp-lb-2');
        }
        return next;
      });
    }, 450);

    return () => clearInterval(timer);
  }, [isRunning, algo, mixedTraffic]);

  const toggleHealth = (id: string) => {
    setServers((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextHealthy = !s.healthy;
        if (!nextHealthy) completeExperiment(lesson.slug, 'exp-lb-3');
        setStatusText(
          nextHealthy
            ? `${s.name} passed /healthz check and re-entered rotation.`
            : `${s.name} failed /healthz check — evicted from LB pool!`
        );
        return { ...s, healthy: nextHealthy, activeJobs: nextHealthy ? s.activeJobs : [] };
      })
    );
  };

  const healthyCount = servers.filter((s) => s.healthy).length;
  const maxQueue = Math.max(...servers.map((s) => s.activeJobs.length), 0);
  const totalServed = servers.reduce((acc, s) => acc + s.totalServed, 0);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Load Balancer Algorithm & Health-Check Simulator"
      subtitle="Compare Round Robin, Weighted, Least Connections, and P2C under heterogeneous request durations"
      experiments={lesson.experiments}
      presets={[
        { id: 'round-robin', label: 'Round Robin' },
        { id: 'weighted', label: 'Weighted RR' },
        { id: 'least-conn', label: 'Least Connections' },
        { id: 'p2c', label: 'Power of 2 Choices' },
      ]}
      activePreset={algo}
      onSelectPreset={(id) => setAlgo(id as LbAlgo)}
      isRunning={isRunning}
      onToggleRun={() => setIsRunning((r) => !r)}
      onReset={() => {
        setServers(INITIAL_SERVERS);
        setQueueHistory([2, 3, 2, 4]);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Healthy Nodes', value: `${healthyCount}/4`, tone: healthyCount < 3 ? 'warn' : 'good' },
        {
          label: 'Peak Node Queue',
          value: `${maxQueue} reqs`,
          tone: maxQueue >= 6 ? 'bad' : maxQueue >= 4 ? 'warn' : 'good',
          sparkline: queueHistory,
          sparklineMax: 10,
        },
        { label: 'Total Dispatched', value: String(totalServed) },
        { label: 'Traffic Profile', value: mixedTraffic ? 'Mixed Slow/Fast' : 'Uniform Fast' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Active Algorithm: <strong className="text-[var(--text-primary)] uppercase">{algo}</strong>
          </span>
          <button
            type="button"
            onClick={() => setMixedTraffic((m) => !m)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              mixedTraffic
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {mixedTraffic ? 'Traffic: Mixed Slow + Fast Queries' : 'Traffic: Uniform Fast Queries'}
          </button>
        </div>

        <TopologyCanvas
          height={210}
          viewBoxHeight={210}
          ariaLabel="L7 Load Balancer routing to 4 backend nodes"
          nodes={[
            { id: 'clients', x: 95, y: 105, label: 'Clients', sublabel: mixedTraffic ? 'Slow + Fast' : 'Uniform', status: 'accent' },
            { id: 'lb', x: 325, y: 105, label: 'L7 Load Balancer', sublabel: algo.toUpperCase(), status: 'healthy' },
            ...servers.map((s, idx) => ({
              id: s.id,
              x: 610,
              y: 32 + idx * 48,
              label: s.name,
              sublabel: s.healthy ? `${s.activeJobs.length} in-flight` : 'EVICTED',
              status: (!s.healthy ? 'offline' : s.activeJobs.length >= 6 ? 'warn' : 'healthy') as 'offline' | 'warn' | 'healthy',
            })),
          ]}
          edges={[
            { from: 'clients', to: 'lb', active: isRunning, label: 'HTTPS' },
            ...servers.map((s) => ({
              from: 'lb',
              to: s.id,
              active: isRunning && s.healthy,
              dashed: !s.healthy,
              tone: (!s.healthy ? 'error' : s.activeJobs.length >= 6 ? 'warn' : 'success') as 'error' | 'warn' | 'success',
            })),
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {servers.map((server) => (
            <div
              key={server.id}
              className={`rounded-xl border p-4 transition-all ${
                !server.healthy
                  ? 'border-rose-500/50 bg-rose-500/5 opacity-60'
                  : server.activeJobs.length >= 6
                  ? 'border-amber-500 bg-amber-500/5'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server
                    className={`h-4 w-4 ${server.healthy ? 'text-emerald-500' : 'text-rose-500'}`}
                  />
                  <span className="text-xs font-bold">{server.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleHealth(server.id)}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-medium hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  {server.healthy ? (
                    <>
                      <Skull className="h-3 w-3 text-rose-500" /> Kill
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3 w-3 text-emerald-500" /> Recover
                    </>
                  )}
                </button>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                  <span>In-flight</span>
                  <span>{server.healthy ? server.activeJobs.length : 'DEAD'}</span>
                </div>
                <div className="mt-1.5 flex min-h-[24px] flex-wrap gap-1">
                  {server.activeJobs.map((ttl, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-xs ${
                        ttl > 3 ? 'bg-amber-500' : 'bg-blue-500'
                      }`}
                      title={`Remaining ticks: ${ttl}`}
                    />
                  ))}
                </div>
                <div className="mt-2 border-t border-[var(--border-subtle)] pt-1.5 text-[11px] font-mono text-[var(--text-muted)]">
                  Served: {server.totalServed}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};
