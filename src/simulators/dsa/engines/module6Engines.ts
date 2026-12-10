import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface GraphNodeDef {
  id: string;
  x: number;
  y: number;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  weight?: number;
}

export interface GraphTraversalStep extends DsaTraceStep {
  visited: string[];
  frontier: string[];
  activeNode: string | null;
  activeEdge: [string, string] | null;
  distances: Record<string, number>;
  colors: Record<string, number>;
}

export function generateGraphTraversalSteps(
  nodes: GraphNodeDef[],
  edges: GraphEdgeDef[],
  startId: string,
  mode: 'bfs' | 'dfs' | 'bipartite'
): GraphTraversalStep[] {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    adj.get(e.to)?.push(e.from);
  }
  for (const list of adj.values()) list.sort();

  const visited = new Set<string>();
  const distances: Record<string, number> = {};
  const colors: Record<string, number> = {};
  const steps: GraphTraversalStep[] = [
    {
      visited: [],
      frontier: [startId],
      activeNode: null,
      activeEdge: null,
      distances: { [startId]: 0 },
      colors: {},
      activeLine: 0,
      badge: `${mode.toUpperCase()} INIT`,
      variables: { start: startId },
      narration: `Start ${mode.toUpperCase()} traversal from node ${startId}.`,
    },
  ];

  if (mode === 'bfs' || mode === 'bipartite') {
    const queue = [startId];
    visited.add(startId);
    distances[startId] = 0;
    colors[startId] = 0;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      steps.push({
        visited: Array.from(visited),
        frontier: [...queue],
        activeNode: curr,
        activeEdge: null,
        distances: { ...distances },
        colors: { ...colors },
        activeLine: 2,
        badge: `VISIT ${curr}`,
        variables: { curr, dist: distances[curr], queue: queue.join(',') || 'empty' },
        narration: `Pop ${curr} (distance ${distances[curr]} hops from ${startId}) and inspect its neighbors.`,
      });

      for (const nb of adj.get(curr) ?? []) {
        if (!visited.has(nb)) {
          visited.add(nb);
          distances[nb] = distances[curr] + 1;
          colors[nb] = 1 - colors[curr];
          queue.push(nb);
          steps.push({
            visited: Array.from(visited),
            frontier: [...queue],
            activeNode: curr,
            activeEdge: [curr, nb],
            distances: { ...distances },
            colors: { ...colors },
            activeLine: 4,
            badge: `DISCOVER ${nb}`,
            variables: { curr, neighbor: nb, dist: distances[nb] },
            narration: `Discovered ${nb} via ${curr} at wave distance ${distances[nb]}.`,
          });
        } else if (mode === 'bipartite' && colors[nb] === colors[curr]) {
          steps.push({
            visited: Array.from(visited),
            frontier: [...queue],
            activeNode: curr,
            activeEdge: [curr, nb],
            distances: { ...distances },
            colors: { ...colors },
            activeLine: 5,
            badge: `ODD CYCLE!`,
            variables: { conflict: `${curr}–${nb}` },
            narration: `Conflict! Both ${curr} and ${nb} have the same color → Graph is NOT bipartite (odd-length cycle).`,
          });
          return steps;
        }
      }
    }
  } else {
    const stack = [startId];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (visited.has(curr)) continue;
      visited.add(curr);
      steps.push({
        visited: Array.from(visited),
        frontier: [...stack],
        activeNode: curr,
        activeEdge: null,
        distances: { ...distances },
        colors: {},
        activeLine: 2,
        badge: `EXPLORE ${curr}`,
        variables: { curr, stack: stack.join(',') || 'empty' },
        narration: `DFS dives into ${curr} and pushes unvisited neighbors onto the LIFO stack.`,
      });
      const nbs = [...(adj.get(curr) ?? [])].reverse();
      for (const nb of nbs) {
        if (!visited.has(nb)) stack.push(nb);
      }
    }
  }

  return steps;
}

export interface GridPathResult {
  exploredOrder: string[];
  path: string[];
  distances: Record<string, number>;
}

export function solveGridPathfinding(
  rows: number,
  cols: number,
  walls: Set<string>,
  weights: Record<string, number>,
  start: [number, number],
  goal: [number, number],
  algo: 'bfs' | 'dijkstra' | 'astar'
): GridPathResult {
  const key = (r: number, c: number) => `${r},${c}`;
  const startKey = key(start[0], start[1]);
  const goalKey = key(goal[0], goal[1]);

  const dist: Record<string, number> = { [startKey]: 0 };
  const parent: Record<string, string | null> = { [startKey]: null };
  const exploredOrder: string[] = [];
  const closed = new Set<string>();

  const heuristic = (r: number, c: number) =>
    algo === 'astar' ? Math.abs(r - goal[0]) + Math.abs(c - goal[1]) : 0;

  const open: Array<{ r: number; c: number; g: number; f: number }> = [
    { r: start[0], c: start[1], g: 0, f: heuristic(start[0], start[1]) },
  ];

  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f || a.g - b.g);
    const cur = open.shift()!;
    const ck = key(cur.r, cur.c);
    if (closed.has(ck)) continue;
    closed.add(ck);
    exploredOrder.push(ck);

    if (ck === goalKey) break;

    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = key(nr, nc);
      if (walls.has(nk) || closed.has(nk)) continue;
      const stepCost = algo === 'bfs' ? 1 : (weights[nk] ?? 1);
      const ng = cur.g + stepCost;
      if (dist[nk] === undefined || ng < dist[nk]) {
        dist[nk] = ng;
        parent[nk] = ck;
        open.push({ r: nr, c: nc, g: ng, f: ng + heuristic(nr, nc) });
      }
    }
  }

  const path: string[] = [];
  if (parent[goalKey] !== undefined || startKey === goalKey) {
    let cur: string | null = goalKey;
    while (cur) {
      path.unshift(cur);
      cur = parent[cur] ?? null;
    }
  }

  return { exploredOrder, path, distances: dist };
}

export interface TopoStep extends DsaTraceStep {
  inDegree: Record<string, number>;
  queue: string[];
  order: string[];
  hasCycle: boolean;
}

export function generateKahnTopoSteps(nodes: string[], edges: [string, string][]): TopoStep[] {
  const inDeg: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  for (const n of nodes) {
    inDeg[n] = 0;
    adj[n] = [];
  }
  for (const [u, v] of edges) {
    adj[u]?.push(v);
    inDeg[v] = (inDeg[v] ?? 0) + 1;
  }

  const queue = nodes.filter((n) => inDeg[n] === 0);
  const order: string[] = [];
  const steps: TopoStep[] = [
    {
      inDegree: { ...inDeg },
      queue: [...queue],
      order: [],
      hasCycle: false,
      activeLine: 0,
      badge: `READY: ${queue.join(',') || 'NONE'}`,
      variables: { zeroInDegree: queue.join(',') || 'none' },
      narration: `Count prerequisites (in-degree) for every course. Courses with 0 prerequisites can be taken immediately.`,
    },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    order.push(curr);
    for (const next of adj[curr] ?? []) {
      inDeg[next] -= 1;
      if (inDeg[next] === 0) queue.push(next);
    }
    steps.push({
      inDegree: { ...inDeg },
      queue: [...queue],
      order: [...order],
      hasCycle: false,
      activeLine: 3,
      badge: `TAKE ${curr}`,
      variables: { completed: curr, unlockedQueue: queue.join(',') || 'empty' },
      narration: `Complete ${curr} and decrement in-degree of its dependents. Ready queue: [${
        queue.join(', ') || 'empty'
      }].`,
    });
  }

  const hasCycle = order.length < nodes.length;
  steps.push({
    inDegree: { ...inDeg },
    queue: [],
    order: [...order],
    hasCycle,
    activeLine: 5,
    badge: hasCycle ? 'CYCLE DETECTED!' : 'VALID SCHEDULE ✓',
    variables: { scheduled: `${order.length}/${nodes.length}` },
    narration: hasCycle
      ? `Cycle detected! Only ${order.length} of ${nodes.length} courses could be scheduled.`
      : `Valid topological order found: ${order.join(' → ')}.`,
  });
  return steps;
}

export class UnionFind {
  parent: number[];
  rank: number[];
  components: number;

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array<number>(n).fill(0);
    this.components = n;
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) {
      this.parent[ra] = rb;
    } else if (this.rank[ra] > this.rank[rb]) {
      this.parent[rb] = ra;
    } else {
      this.parent[rb] = ra;
      this.rank[ra] += 1;
    }
    this.components -= 1;
    return true;
  }
}

export function computeMst(
  nodes: string[],
  edges: Array<{ from: string; to: string; weight: number }>,
  algo: 'kruskal' | 'prim'
): { chosenEdges: Array<{ from: string; to: string; weight: number }>; totalWeight: number } {
  if (nodes.length === 0) return { chosenEdges: [], totalWeight: 0 };

  if (algo === 'kruskal') {
    const idxMap = new Map(nodes.map((n, i) => [n, i]));
    const uf = new UnionFind(nodes.length);
    const sorted = [...edges].sort((a, b) => a.weight - b.weight);
    const chosen: Array<{ from: string; to: string; weight: number }> = [];
    let totalWeight = 0;
    for (const e of sorted) {
      const u = idxMap.get(e.from);
      const v = idxMap.get(e.to);
      if (u !== undefined && v !== undefined && uf.union(u, v)) {
        chosen.push(e);
        totalWeight += e.weight;
      }
    }
    return { chosenEdges: chosen, totalWeight };
  } else {
    const inMst = new Set<string>([nodes[0]]);
    const chosen: Array<{ from: string; to: string; weight: number }> = [];
    let totalWeight = 0;
    while (inMst.size < nodes.length) {
      let best: { from: string; to: string; weight: number } | null = null;
      for (const e of edges) {
        const hasFrom = inMst.has(e.from);
        const hasTo = inMst.has(e.to);
        if (hasFrom !== hasTo) {
          if (!best || e.weight < best.weight) best = e;
        }
      }
      if (!best) break;
      chosen.push(best);
      totalWeight += best.weight;
      inMst.add(best.from);
      inMst.add(best.to);
    }
    return { chosenEdges: chosen, totalWeight };
  }
}
