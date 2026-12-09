import React, { useEffect, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas, type TopologyEdge, type TopologyNode } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Server, Database, AlertTriangle, Plus, Trash2 } from 'lucide-react';

interface AppNode {
  id: string;
  name: string;
  alive: boolean;
  loadPct: number;
}

export const ScalingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<'vertical' | 'horizontal'>('horizontal');
  const [sharedSession, setSharedSession] = useState(true);
  const [rps, setRps] = useState(3500);
  const [isRunning, setIsRunning] = useState(true);
  const [nodes, setNodes] = useState<AppNode[]>([
    { id: 'n1', name: 'App-1', alive: true, loadPct: 30 },
    { id: 'n2', name: 'App-2', alive: true, loadPct: 30 },
    { id: 'n3', name: 'App-3', alive: true, loadPct: 30 },
  ]);
  const [latencyHistory, setLatencyHistory] = useState<number[]>([18, 20, 19, 21, 18]);
  const [sessionErrorPct, setSessionErrorPct] = useState(0);
  const [statusText, setStatusText] = useState(
    'Stateless fleet routing requests evenly via shared Redis session store.'
  );

  const verticalCap = 5000;
  const perNodeCap = 2200;

  useEffect(() => {
    if (mode === 'vertical' && rps > 6000) {
      completeExperiment(lesson.slug, 'exp-scale-1');
    }
    if (mode === 'horizontal' && !sharedSession) {
      completeExperiment(lesson.slug, 'exp-scale-2');
    }
    if (
      mode === 'horizontal' &&
      sharedSession &&
      nodes.length >= 4 &&
      nodes.some((n) => !n.alive)
    ) {
      completeExperiment(lesson.slug, 'exp-scale-3');
    }
  }, [mode, rps, sharedSession, nodes, lesson.slug, completeExperiment]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      if (mode === 'vertical') {
        const pct = Math.min(100, Math.round((rps / verticalCap) * 100));
        const overloaded = rps > verticalCap;
        const lat = overloaded ? Math.min(950, 40 + (rps - verticalCap) * 0.25) : 14 + pct * 0.35;
        setLatencyHistory((prev) => [...prev.slice(-14), Math.round(lat)]);
        setSessionErrorPct(overloaded ? Math.round(((rps - verticalCap) / rps) * 100) : 0);
        setStatusText(
          overloaded
            ? `CPU 100% SATURATED! Single box dropping ${Math.round(((rps - verticalCap) / rps) * 100)}% requests.`
            : `Single vertical node operating at ${pct}% CPU.`
        );
      } else {
        const aliveNodes = nodes.filter((n) => n.alive);
        if (aliveNodes.length === 0) {
          setLatencyHistory((prev) => [...prev.slice(-14), 999]);
          setSessionErrorPct(100);
          setStatusText('ALL NODES DOWN — Total outage!');
          return;
        }
        const perNodeRps = rps / aliveNodes.length;
        const utilPct = Math.min(100, Math.round((perNodeRps / perNodeCap) * 100));
        setNodes((prev) => prev.map((n) => ({ ...n, loadPct: n.alive ? utilPct : 0 })));

        const capacityErr =
          perNodeRps > perNodeCap ? Math.round(((perNodeRps - perNodeCap) / perNodeRps) * 100) : 0;
        const statefulErr =
          !sharedSession && aliveNodes.length > 1
            ? Math.round(((aliveNodes.length - 1) / aliveNodes.length) * 100)
            : 0;
        const totalErr = Math.min(100, Math.max(capacityErr, statefulErr));

        const lat = perNodeRps > perNodeCap ? 260 : 16 + utilPct * 0.28 + (sharedSession ? 2 : 0);
        setLatencyHistory((prev) => [...prev.slice(-14), Math.round(lat)]);
        setSessionErrorPct(totalErr);

        if (!sharedSession && aliveNodes.length > 1) {
          setStatusText(
            `401 SESSION MISSES (${statefulErr}%): User logged into App-1 got routed to another node without local RAM session!`
          );
        } else if (capacityErr > 0) {
          setStatusText(`Fleet saturated! Add horizontal nodes to absorb ${rps} RPS.`);
        } else {
          setStatusText(
            `Healthy stateless fleet (${aliveNodes.length} active nodes @ ${utilPct}% avg CPU).`
          );
        }
      }
    }, 650);
    return () => clearInterval(timer);
  }, [isRunning, mode, rps, nodes, sharedSession]);

  const addNode = () => {
    if (nodes.length >= 6) return;
    const idx = nodes.length + 1;
    setNodes((prev) => [
      ...prev,
      { id: `n${Date.now()}`, name: `App-${idx}`, alive: true, loadPct: 20 },
    ]);
  };

  const toggleNodeAlive = (id: string) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, alive: !n.alive } : n)));
  };

  const reset = () => {
    setMode('horizontal');
    setSharedSession(true);
    setRps(3500);
    setNodes([
      { id: 'n1', name: 'App-1', alive: true, loadPct: 30 },
      { id: 'n2', name: 'App-2', alive: true, loadPct: 30 },
      { id: 'n3', name: 'App-3', alive: true, loadPct: 30 },
    ]);
  };

  const latestLat = latencyHistory[latencyHistory.length - 1] ?? 20;

  // Build dynamic SVG topology for Horizontal mode
  const horizNodes: TopologyNode[] = [
    { id: 'lb', x: 100, y: 110, label: 'Load Balancer', sublabel: `${rps} RPS`, status: 'accent' },
    ...nodes.slice(0, 4).map((n, idx) => ({
      id: n.id,
      x: 370,
      y: 35 + idx * 50,
      label: n.name,
      sublabel: n.alive ? `${n.loadPct}% CPU` : 'OFFLINE',
      status: (!n.alive
        ? 'offline'
        : n.loadPct > 85
        ? 'error'
        : !sharedSession && idx > 0
        ? 'warn'
        : 'healthy') as TopologyNode['status'],
    })),
    {
      id: 'redis',
      x: 640,
      y: 110,
      label: sharedSession ? 'Shared Redis' : 'No Shared Store',
      sublabel: sharedSession ? 'Stateless OK' : 'Local RAM Trap',
      status: sharedSession ? 'healthy' : 'error',
    },
  ];

  const horizEdges: TopologyEdge[] = [
    ...nodes.slice(0, 4).map((n) => ({
      from: 'lb',
      to: n.id,
      active: isRunning && n.alive,
      dashed: !n.alive,
      tone: (!n.alive
        ? 'error'
        : !sharedSession && n.id !== nodes[0].id
        ? 'warn'
        : 'success') as TopologyEdge['tone'],
    })),
    ...nodes.slice(0, 4).map((n) => ({
      from: n.id,
      to: 'redis',
      active: isRunning && n.alive && sharedSession,
      dashed: !sharedSession || !n.alive,
      tone: (sharedSession ? 'normal' : 'error') as TopologyEdge['tone'],
    })),
  ];

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Vertical vs. Horizontal Scaling & Stateless Lab"
      subtitle="Drive traffic up, compare single-machine ceilings vs. fleets, and see why local RAM sessions break scaling"
      experiments={lesson.experiments}
      presets={[
        { id: 'vertical', label: 'Vertical (1 Big Box)' },
        { id: 'horizontal', label: 'Horizontal Fleet' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => setMode(id as 'vertical' | 'horizontal')}
      isRunning={isRunning}
      onToggleRun={() => setIsRunning((r) => !r)}
      onReset={reset}
      statusText={statusText}
      telemetry={[
        { label: 'Incoming Traffic', value: `${rps.toLocaleString()} RPS` },
        {
          label: 'p95 Latency',
          value: `${latestLat} ms`,
          tone: latestLat > 150 ? 'bad' : latestLat > 60 ? 'warn' : 'good',
          sparkline: latencyHistory,
          sparklineMax: 400,
        },
        {
          label: 'Error / 401 Rate',
          value: `${sessionErrorPct}%`,
          tone: sessionErrorPct > 0 ? 'bad' : 'good',
        },
        {
          label: 'Active Capacity',
          value:
            mode === 'vertical'
              ? `${verticalCap.toLocaleString()} RPS`
              : `${(nodes.filter((n) => n.alive).length * perNodeCap).toLocaleString()} RPS`,
        },
      ]}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <label className="flex-1 min-w-[220px] space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-semibold">Incoming Load</span>
              <span className="font-mono font-bold text-[var(--accent-primary)]">{rps} RPS</span>
            </div>
            <input
              type="range"
              min={500}
              max={10000}
              step={250}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          {mode === 'horizontal' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSharedSession((s) => !s)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  sharedSession
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                }`}
              >
                {sharedSession
                  ? 'Session: Shared Redis (Stateless)'
                  : 'Session: Local RAM (Stateful)'}
              </button>

              <button
                type="button"
                onClick={addNode}
                disabled={nodes.length >= 6}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Scale Out Node
              </button>
            </div>
          )}
        </div>

        {mode === 'vertical' ? (
          <div className="flex flex-col items-center justify-center py-6">
            <div
              className={`w-full max-w-md rounded-2xl border-2 p-5 transition-all ${
                rps > verticalCap
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-blue-500/50 bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Server className="h-6 w-6 text-[var(--accent-primary)]" />
                  <div>
                    <div className="text-sm font-bold">Single Vertical Machine (64 vCPU)</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Max ceiling: {verticalCap} RPS · Single Point of Failure
                    </div>
                  </div>
                </div>
                {rps > verticalCap && <AlertTriangle className="h-5 w-5 text-rose-500 animate-bounce" />}
              </div>
              <div className="mt-4 space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span>CPU Saturation</span>
                  <span>{Math.min(100, Math.round((rps / verticalCap) * 100))}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className={`h-full transition-all ${
                      rps > verticalCap ? 'bg-rose-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.round((rps / verticalCap) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <TopologyCanvas
              nodes={horizNodes}
              edges={horizEdges}
              height={220}
              ariaLabel="Horizontal scaling topology with load balancer and shared session store"
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {nodes.map((node) => (
                <div
                  key={node.id}
                  className={`rounded-xl border p-3.5 transition-all ${
                    !node.alive
                      ? 'border-rose-500/40 bg-rose-500/5 opacity-60'
                      : node.loadPct > 90
                      ? 'border-amber-500/60 bg-amber-500/5'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          node.alive ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      <span className="font-mono text-xs font-bold">{node.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleNodeAlive(node.id)}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      {node.alive ? 'Kill' : 'Revive'}
                    </button>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                      <span>CPU Load</span>
                      <span>{node.alive ? `${node.loadPct}%` : 'OFFLINE'}</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className={`h-full transition-all ${
                          node.loadPct > 85 ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${node.alive ? node.loadPct : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center">
              <div
                className={`inline-flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                  sharedSession
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                <Database className="h-4 w-4" />
                {sharedSession
                  ? 'Shared Redis Session Cluster — any healthy node can authenticate any user'
                  : 'No Shared Store — sessions trapped inside individual node RAM (stateful bug!)'}
              </div>
            </div>
          </div>
        )}
      </div>
    </LabShell>
  );
};
