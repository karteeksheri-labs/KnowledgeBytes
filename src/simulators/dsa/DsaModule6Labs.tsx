import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { DsaStepPlayer } from '@/components/dsa/DsaStepPlayer';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  computeMst,
  generateGraphTraversalSteps,
  generateKahnTopoSteps,
  solveGridPathfinding,
  type GraphEdgeDef,
  type GraphNodeDef,
} from './engines/module6Engines';

const GRAPH_NODES: GraphNodeDef[] = [
  { id: 'A', x: 70, y: 110 },
  { id: 'B', x: 170, y: 45 },
  { id: 'C', x: 170, y: 175 },
  { id: 'D', x: 290, y: 45 },
  { id: 'E', x: 290, y: 175 },
  { id: 'F', x: 390, y: 110 },
];

const GRAPH_EDGES: GraphEdgeDef[] = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'D', weight: 5 },
  { from: 'C', to: 'D', weight: 1 },
  { from: 'C', to: 'E', weight: 6 },
  { from: 'D', to: 'F', weight: 3 },
  { from: 'E', to: 'F', weight: 2 },
  { from: 'B', to: 'C', weight: 2 },
];

export const GraphsBfsDfsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<'bfs' | 'dfs' | 'bipartite'>('bfs');
  const [startId, setStartId] = useState('A');

  const steps = useMemo(
    () => generateGraphTraversalSteps(GRAPH_NODES, GRAPH_EDGES, startId, mode),
    [startId, mode]
  );

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Graph BFS Waves vs. DFS Depth & Bipartite Explorer"
      subtitle="See how BFS expands outward in shortest-hop ripples while DFS dives deep along one branch"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={`${mode}-${startId}`}
      codeLines={[
        `frontier = [${startId}]`,
        'while frontier not empty:',
        '  curr = frontier.pop() // Queue(BFS) or Stack(DFS)',
        '  for neighbor of adj[curr]:',
        '    if unvisited: mark & push(neighbor)',
        '    else if sameColor: return NOT_BIPARTITE',
      ]}
      onStepChange={(s) => {
        if (s.visited.length >= 4 && mode === 'bfs') completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (mode === 'dfs' && s.visited.length >= 4) completeExperiment(lesson.slug, lesson.experiments[1].id);
        if (mode === 'bipartite') completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: 'Mode', value: mode.toUpperCase() },
        { label: 'Visited', value: `${s.visited.length}/${GRAPH_NODES.length}`, tone: 'good' },
        { label: mode === 'dfs' ? 'Stack' : 'Queue', value: s.frontier.join(',') || 'empty' },
        { label: 'Active Node', value: s.activeNode ?? '—' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            {(['bfs', 'dfs', 'bipartite'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-1 font-mono font-bold uppercase cursor-pointer ${
                  mode === m
                    ? 'bg-violet-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {m === 'bipartite' ? '2-Color Bipartite' : m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="font-semibold mr-1">Start:</span>
            {GRAPH_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setStartId(n.id)}
                className={`rounded px-2 py-0.5 font-mono font-bold cursor-pointer ${
                  startId === n.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-[var(--border-subtle)]'
                }`}
              >
                {n.id}
              </button>
            ))}
          </div>
        </div>
      }
      renderVisual={(s) => (
        <svg viewBox="0 0 460 220" className="w-full max-w-lg mx-auto h-52">
          {GRAPH_EDGES.map((e, i) => {
            const p1 = GRAPH_NODES.find((n) => n.id === e.from)!;
            const p2 = GRAPH_NODES.find((n) => n.id === e.to)!;
            const active =
              s.activeEdge &&
              ((s.activeEdge[0] === e.from && s.activeEdge[1] === e.to) ||
                (s.activeEdge[1] === e.from && s.activeEdge[0] === e.to));
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={active ? '#7c3aed' : 'var(--border-strong)'}
                strokeWidth={active ? 3.5 : 2}
              />
            );
          })}
          {GRAPH_NODES.map((n) => {
            const isActive = s.activeNode === n.id;
            const isVisited = s.visited.includes(n.id);
            const hop = s.distances[n.id];
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={22}
                  fill={isActive ? '#7c3aed' : isVisited ? '#10b981' : 'var(--bg-surface)'}
                  stroke={isActive ? '#7c3aed' : isVisited ? '#10b981' : 'var(--border-strong)'}
                  strokeWidth="2.5"
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className={`font-mono text-xs font-bold ${
                    isActive || isVisited ? 'fill-white' : 'fill-[var(--text-primary)]'
                  }`}
                >
                  {n.id}
                  {hop !== undefined && mode === 'bfs' ? `(${hop})` : ''}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    />
  );
};

export const ShortestPathsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const rows = 6;
  const cols = 10;
  const start: [number, number] = [2, 1];
  const goal: [number, number] = [2, 8];

  const [algo, setAlgo] = useState<'bfs' | 'dijkstra' | 'astar'>('astar');
  const [walls, setWalls] = useState<Set<string>>(() => new Set(['1,4', '2,4', '3,4', '4,4']));
  const [mud, setMud] = useState<Record<string, number>>({ '0,4': 5, '5,4': 5 });

  const result = useMemo(
    () => solveGridPathfinding(rows, cols, walls, mud, start, goal, algo),
    [walls, mud, algo]
  );

  const toggleWall = (r: number, c: number) => {
    const k = `${r},${c}`;
    if (k === `${start[0]},${start[1]}` || k === `${goal[0]},${goal[1]}`) return;
    const next = new Set(walls);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    setWalls(next);
    completeExperiment(lesson.slug, lesson.experiments[0].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="2D Grid Pathfinding Arena: BFS vs. Dijkstra vs. A*"
      subtitle="Click cells to paint walls and compare how many cells BFS, Dijkstra, and heuristic-guided A* explore"
      experiments={lesson.experiments}
      onReset={() => {
        setWalls(new Set(['1,4', '2,4', '3,4', '4,4']));
        setMud({ '0,4': 5, '5,4': 5 });
        setAlgo('astar');
      }}
      telemetry={[
        { label: 'Algorithm', value: algo.toUpperCase() },
        { label: 'Cells Explored', value: String(result.exploredOrder.length), tone: result.exploredOrder.length <= 28 ? 'good' : 'warn' },
        { label: 'Path Length', value: result.path.length ? `${result.path.length - 1} steps` : 'Blocked', tone: result.path.length ? 'good' : 'bad' },
        { label: 'Path Cost', value: String(result.distances[`${goal[0]},${goal[1]}`] ?? '∞') },
      ]}
      statusText={`${algo.toUpperCase()} explored ${result.exploredOrder.length} cells to reach goal with cost ${
        result.distances[`${goal[0]},${goal[1]}`] ?? '∞'
      }. Click any grid tile to toggle a wall!`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <div className="flex gap-1.5">
            {(['bfs', 'dijkstra', 'astar'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setAlgo(a);
                  if (a === 'dijkstra') completeExperiment(lesson.slug, lesson.experiments[1].id);
                  if (a === 'astar') completeExperiment(lesson.slug, lesson.experiments[2].id);
                }}
                className={`rounded-lg px-3 py-1 font-mono font-bold uppercase cursor-pointer ${
                  algo === a
                    ? 'bg-violet-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                {a === 'astar' ? 'A* (Heuristic)' : a}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            S = Start · G = Goal · 5 = Heavy Mud · Click tiles to toggle walls
          </span>
        </div>

        <div className="grid grid-cols-10 gap-1 max-w-xl mx-auto">
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const k = `${r},${c}`;
              const isStart = r === start[0] && c === start[1];
              const isGoal = r === goal[0] && c === goal[1];
              const isWall = walls.has(k);
              const isPath = result.path.includes(k);
              const isExplored = result.exploredOrder.includes(k);
              const w = mud[k];
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => toggleWall(r, c)}
                  aria-label={`Grid cell ${r},${c}`}
                  className={`h-9 rounded-md border font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                    isStart
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : isGoal
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : isWall
                      ? 'border-slate-700 bg-slate-800 text-slate-400'
                      : isPath
                      ? 'border-amber-500 bg-amber-400 text-slate-900'
                      : isExplored
                      ? 'border-violet-400/40 bg-violet-500/20'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {isStart ? 'S' : isGoal ? 'G' : isWall ? '■' : w ? `~${w}` : ''}
                </button>
              );
            })
          )}
        </div>
      </div>
    </LabShell>
  );
};

export const TopoUnionFindLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [hasCycle, setHasCycle] = useState(false);

  const nodes = ['CS101', 'DSA', 'OS', 'DB', 'AI'];
  const edges: [string, string][] = useMemo(
    () =>
      hasCycle
        ? [
            ['CS101', 'DSA'],
            ['DSA', 'OS'],
            ['OS', 'DB'],
            ['DB', 'DSA'], // cycle!
            ['DSA', 'AI'],
          ]
        : [
            ['CS101', 'DSA'],
            ['DSA', 'OS'],
            ['DSA', 'DB'],
            ['OS', 'AI'],
            ['DB', 'AI'],
          ],
    [hasCycle]
  );

  const steps = useMemo(() => generateKahnTopoSteps(nodes, edges), [edges]);

  return (
    <DsaStepPlayer
      lessonSlug={lesson.slug}
      title="Kahn's Topological Sort & Cycle Detection Lab"
      subtitle="Schedule prerequisite DAG courses by peeling off zero-in-degree nodes—and catch dependency cycles automatically"
      experiments={lesson.experiments}
      steps={steps}
      traceKey={String(hasCycle)}
      codeLines={[
        'queue = nodes with inDegree == 0',
        'while queue not empty:',
        '  u = queue.pop(); order.push(u)',
        '  for v of adj[u]: if --inDegree[v] == 0: queue.push(v)',
        'if order.length < N: return CYCLE_DETECTED',
        'return order',
      ]}
      onStepChange={(s) => {
        if (s.order.length >= 3) completeExperiment(lesson.slug, lesson.experiments[0].id);
        if (s.hasCycle) completeExperiment(lesson.slug, lesson.experiments[1].id);
        if (!s.hasCycle && s.order.length === nodes.length) completeExperiment(lesson.slug, lesson.experiments[2].id);
      }}
      telemetry={(s) => [
        { label: 'Ready Queue', value: s.queue.join(', ') || 'empty' },
        { label: 'Scheduled', value: `${s.order.length}/${nodes.length}` },
        { label: 'Cycle Status', value: s.hasCycle ? 'CYCLE FOUND!' : 'DAG Valid', tone: s.hasCycle ? 'bad' : 'good' },
        { label: 'Order', value: s.order.join(' → ') || '—' },
      ]}
      controlsBar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setHasCycle((c) => !c)}
            className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
              hasCycle
                ? 'bg-rose-600 text-white'
                : 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
            }`}
          >
            {hasCycle ? 'Remove Cycle (Restore Valid DAG)' : 'Inject Cycle (OS → DB → DSA)'}
          </button>
        </div>
      }
      renderVisual={(s) => (
        <div className="flex flex-wrap items-center justify-center gap-3 py-3">
          {nodes.map((n) => {
            const done = s.order.includes(n);
            const ready = s.queue.includes(n);
            const deg = s.inDegree[n] ?? 0;
            return (
              <div
                key={n}
                className={`rounded-xl border-2 px-4 py-3 text-center font-mono transition-all ${
                  done
                    ? 'border-emerald-500 bg-emerald-500/15'
                    : ready
                    ? 'border-violet-500 bg-violet-500/15 scale-105'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="text-sm font-extrabold">{n}</div>
                <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                  {done ? 'Done ✓' : `in-degree: ${deg}`}
                </div>
              </div>
            );
          })}
        </div>
      )}
    />
  );
};

export const MstFlowLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [algo, setAlgo] = useState<'kruskal' | 'prim'>('kruskal');
  const nodes = ['A', 'B', 'C', 'D', 'E', 'F'];
  const edges = useMemo(
    () =>
      GRAPH_EDGES.map((e) => ({
        from: e.from,
        to: e.to,
        weight: e.weight ?? 1,
      })),
    []
  );

  const mst = useMemo(() => computeMst(nodes, edges, algo), [algo, edges]);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Minimum Spanning Tree: Kruskal vs. Prim Network Lab"
      subtitle="Connect all 6 cities with the cheapest fiber cables without creating any redundant cycles"
      experiments={lesson.experiments}
      onReset={() => setAlgo('kruskal')}
      telemetry={[
        { label: 'Algorithm', value: algo.toUpperCase() },
        { label: 'Edges Selected', value: `${mst.chosenEdges.length} / ${nodes.length - 1}` },
        { label: 'Total Fiber Cost', value: `${mst.totalWeight} units`, tone: 'good' },
        { label: 'Cycles Created', value: '0', tone: 'good' },
      ]}
      statusText={`${algo.toUpperCase()} connected all ${nodes.length} nodes using ${mst.chosenEdges.length} edges with minimum total cost ${mst.totalWeight}.`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          {(['kruskal', 'prim'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAlgo(a);
                completeExperiment(lesson.slug, lesson.experiments[a === 'kruskal' ? 0 : 1].id);
                completeExperiment(lesson.slug, lesson.experiments[2].id);
              }}
              className={`rounded-lg px-3 py-1.5 font-mono font-bold uppercase cursor-pointer ${
                algo === a
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              {a === 'kruskal' ? "Kruskal's (Sort Edges + DSU)" : "Prim's (Grow Frontier)"}
            </button>
          ))}
        </div>

        <svg viewBox="0 0 460 220" className="w-full max-w-lg mx-auto h-52 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
          {edges.map((e, idx) => {
            const p1 = GRAPH_NODES.find((n) => n.id === e.from)!;
            const p2 = GRAPH_NODES.find((n) => n.id === e.to)!;
            const inMst = mst.chosenEdges.some((c) => c.from === e.from && c.to === e.to);
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            return (
              <g key={idx}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={inMst ? '#10b981' : 'var(--border-subtle)'}
                  strokeWidth={inMst ? 3.5 : 1.5}
                  strokeDasharray={inMst ? undefined : '4 4'}
                />
                <text
                  x={mx}
                  y={my - 4}
                  textAnchor="middle"
                  className={`font-mono text-[10px] font-bold ${
                    inMst ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-[var(--text-muted)]'
                  }`}
                >
                  {e.weight}
                </text>
              </g>
            );
          })}
          {GRAPH_NODES.map((n) => (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={19} fill="var(--bg-surface)" stroke="#10b981" strokeWidth="2.5" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" className="fill-[var(--text-primary)] font-mono text-xs font-bold">
                {n.id}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </LabShell>
  );
};
