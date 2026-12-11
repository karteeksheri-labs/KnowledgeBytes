import type { ConceptLesson } from '@/types/course';

export const dsaModule6Lessons: ConceptLesson[] = [
  {
    id: 'dsa-21',
    slug: 'graphs-bfs-dfs-bipartite',
    moduleId: 'dsa-graphs',
    order: 21,
    title: 'Graphs, Representations, BFS, DFS & Bipartite Check',
    subtitle: 'Model any network—roads, social friends, dependencies—and explore with shortest-hop ripples or deep paths.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'dsa-graphs-bfs-dfs',
    tags: ['Graphs', 'BFS', 'DFS', 'Bipartite', 'Adjacency List'],
    beginnerSummary:
      'A Graph is just dots (nodes) connected by lines (edges). BFS explores outward like ripples in a pond (finding fewest hops), while DFS explores one tunnel all the way before backtracking.',
    mentalModel:
      'Always keep a `visited` set in graphs (unlike trees, graphs have cycles!); BFS guarantees shortest unweighted paths.',
    everydayAnalogy: {
      title: 'Pond Ripples (BFS) vs. Exploring a Cave Maze (DFS)',
      story:
        'Drop a pebble in a pond: the ripple hits every rock 1 meter away before touching rocks 2 meters away—that is BFS! Exploring a dark cave by unrolling chalk string until hitting a wall and backing up is DFS.',
      mapping: [
        { realWorld: 'Pond ripple expanding 1 hop at a time', concept: 'BFS (Queue → Shortest Hops)' },
        { realWorld: 'Unrolling string deep into a cave', concept: 'DFS (Stack / Recursion)' },
        { realWorld: 'Leaving chalk marks so you don’t walk in circles', concept: 'Visited Set (Cycle Guard)' },
      ],
    },
    predictPrompt: {
      question:
        'If every road between cities takes 1 hour, which algorithm is GUARANTEED to discover the fewest-hour route first?',
      options: ['DFS', 'BFS', 'Either one'],
      correctIndex: 1,
      reveal: 'BFS visits all nodes at distance 1, then distance 2, then 3—so the very first time it touches the destination is guaranteed shortest!',
    },
    complexity: {
      timeBest: 'O(V + E)',
      timeAvg: 'O(V + E)',
      timeWorst: 'O(V + E)',
      space: 'O(V + E) Adj List',
      scaleExample: 'Adjacency List beats Matrix (O(V²)) on sparse real-world graphs',
    },
    glossary: {
      'BFS (Breadth-First Search)': 'Level-by-level graph traversal using a FIFO queue; guarantees shortest path in unweighted graphs.',
      'DFS (Depth-First Search)': 'Branch-first graph traversal using recursion or an explicit stack; ideal for cycles, connected components, and topological order.',
      'Adjacency List': 'Graph representation storing an array of outgoing neighbors per vertex in O(V + E) memory.',
      'Visited Set': 'O(1) lookup set marking explored vertices so cyclic graphs never trigger infinite loops.',
    },
    feynmanPrompt:
      'Why do we check `visited` BEFORE pushing onto the BFS queue instead of only when popping?',
    keyTakeaways: [
      'Use Adjacency Lists `Map<Node, Node[]>` for sparse graphs (social networks, maps); Adjacency Matrix only for dense small graphs.',
      'Mark `visited.add(neighbor)` immediately upon discovery in BFS to avoid exponential duplicate queue entries!',
      '2-Coloring (Bipartite check) uses BFS/DFS to verify if nodes can split into 2 teams with no same-team edges (fails on odd cycles).',
    ],
    experiments: [
      {
        id: 'exp-gr-1',
        title: 'Trace Shortest-Hop Ripples in BFS',
        instruction: 'Step through BFS from node A and watch hop numbers (0), (1), (2).',
        observation: 'Every node receives its minimum hop distance the instant it is discovered.',
      },
      {
        id: 'exp-gr-2',
        title: 'Compare With DFS Branch Diving',
        instruction: 'Switch to DFS and step through from node A.',
        observation: 'DFS plunges deep into one neighbor chain before visiting siblings.',
      },
      {
        id: 'exp-gr-3',
        title: 'Detect an Odd Cycle (Bipartite Check)',
        instruction: 'Click "2-Color Bipartite" and step through.',
        observation: 'Triangle A-B-C forces a same-color conflict, proving the graph is non-bipartite!',
      },
    ],
    sections: [
      {
        id: 'grid-as-graph',
        title: 'Grids Are Implicit Graphs!',
        paragraphs: [
          'Problems like Number of Islands, Rotting Oranges, and Word Search do not give you an adjacency list—each `(r, c)` cell is a node whose 4 neighbors are `(r±1, c)` and `(r, c±1)`!',
        ],
      },
      {
        id: 'enqueue-marking-and-state-graphs',
        title: 'Preventing Duplicate Queue Pushes & Modeling State Graphs',
        paragraphs: [
          'In BFS, mark a vertex visited the moment you enqueue it—not when you dequeue it. Otherwise multiple neighbors at distance d push the same distance-(d+1) vertex into the queue repeatedly, exploding queue size and runtime on dense grids.',
          'Many hard graph problems disguise extra state inside the node key: for example, `(row, col, keysBitmask)` in Shortest Path to Get All Keys or `(node, remainingStops)` in Cheapest Flights.',
        ],
        callout: {
          kind: 'warning',
          title: 'Enqueue-Time Marking Rule',
          body: 'Marking `visited.add(nxt)` before `queue.push(nxt)` ensures every reachable vertex enters the FIFO queue at most once.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'BFS Shortest Hops & DFS',
        language: 'Pseudocode',
        caption: 'Mark visited when enqueuing.',
        code: `queue = [start], visited = {start}, dist[start] = 0\nwhile queue:\n  u = queue.popLeft()\n  for v in adj[u]:\n    if v not in visited:\n      visited.add(v); dist[v] = dist[u] + 1; queue.push(v)`,
      },
      {
        title: 'BFS Shortest Hops & DFS',
        language: 'Python',
        caption: 'O(V + E) time.',
        code: `from collections import deque\n\ndef bfs_distances(adj: dict, start: str) -> dict:\n    dist = {start: 0}\n    q = deque([start])\n    while q:\n        u = q.popleft()\n        for v in adj[u]:\n            if v not in dist:\n                dist[v] = dist[u] + 1\n                q.append(v)\n    return dist`,
      },
      {
        title: 'BFS Shortest Hops & DFS',
        language: 'TypeScript',
        caption: 'Clean Map-based BFS.',
        code: `export function bfsDistances(adj: Map<string, string[]>, start: string): Map<string, number> {\n  const dist = new Map<string, number>([[start, 0]]);\n  const q = [start];\n  for (let head = 0; head < q.length; head++) {\n    const u = q[head];\n    for (const v of adj.get(u) ?? []) {\n      if (!dist.has(v)) { dist.set(v, dist.get(u)! + 1); q.push(v); }\n    }\n  }\n  return dist;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Adjacency List',
        pros: 'O(V + E) memory; fast iteration over actual neighbors.',
        cons: 'Checking if edge (u, v) exists takes O(degree(u)) unless using Sets.',
        bestFor: 'Almost all real-world graphs (web links, roads, friends).',
      },
      {
        approach: 'Adjacency Matrix',
        pros: 'O(1) edge existence check.',
        cons: 'O(V²) memory even if graph has few edges.',
        bestFor: 'Dense graphs (V ≤ 1,000) or Floyd-Warshall.',
      },
    ],
    productionCases: [
      {
        company: 'LinkedIn / Facebook',
        system: 'Degrees of Connection',
        detail: 'Runs bidirectional BFS from both users simultaneously to find 2nd/3rd degree paths in milliseconds.',
      },
      {
        company: 'Garbage Collectors (JVM / Go)',
        system: 'Mark-and-Sweep Graph Reachability',
        detail: 'Runs DFS/BFS from root pointers to mark live memory objects and sweep unreachable cycles.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What happens if you run BFS on a graph with cycles WITHOUT a `visited` set?',
        options: [
          'It stops early',
          'It enters an infinite loop re-visiting the same cycle forever',
          'It converts to DFS',
          'It sorts the edges',
        ],
        correctIndex: 1,
        explanation: 'Cycles cause nodes to re-discover each other endlessly unless tracked in `visited`.',
      },
      {
        id: 'q2',
        prompt: 'A graph is Bipartite (2-colorable) if and only if:',
        options: [
          'It is a tree only',
          'It contains NO odd-length cycles',
          'Every node has degree 2',
          'It is directed',
        ],
        correctIndex: 1,
        explanation: 'Even cycles alternate cleanly between two colors; odd cycles force a conflict.',
      },
      {
        id: 'q3',
        prompt: 'What is the space complexity of an Adjacency List for V vertices and E edges?',
        options: ['O(V²)', 'O(V + E)', 'O(E²)', 'O(1)'],
        correctIndex: 1,
        explanation: 'Each vertex stores a list of its incident edges.',
      },
    ],
  },
  {
    id: 'dsa-22',
    slug: 'dijkstra-astar-bellman-ford',
    moduleId: 'dsa-graphs',
    order: 22,
    title: 'Shortest Paths: Dijkstra, A* & Bellman-Ford',
    subtitle: 'Navigate weighted maps, avoid heavy traffic mud, and guide search straight toward the goal with heuristics.',
    difficulty: 'Intermediate',
    estimatedMinutes: 13,
    simulatorId: 'dsa-shortest-paths',
    tags: ['Dijkstra', 'A*', 'Bellman-Ford', 'Shortest Path', 'Priority Queue'],
    beginnerSummary:
      'BFS treats every step as equal. When some roads have heavy traffic (~5 cost), Dijkstra uses a Priority Queue to always extend the cheapest route so far—and A* adds a compass pointing toward the goal!',
    mentalModel:
      'Dijkstra = BFS + Min-Heap for non-negative weights; A* = Dijkstra + admissible heuristic `h(n)` steering toward the target.',
    everydayAnalogy: {
      title: 'GPS Navigation With Traffic vs. Flying Toward a Visible Lighthouse',
      story:
        'Normal BFS ignores highway traffic jams. Dijkstra checks total travel minutes so far and routes around mud (~5). A* also looks at a compass toward the lighthouse (`Manhattan distance`) so it does not waste time searching in the completely opposite direction!',
      mapping: [
        { realWorld: 'Cost spent driving from Start so far', concept: 'g(n) — Dijkstra Distance' },
        { realWorld: 'Straight-line compass estimate to Goal', concept: 'h(n) — Heuristic' },
        { realWorld: 'Total estimated trip cost', concept: 'f(n) = g(n) + h(n) (A*)' },
      ],
    },
    predictPrompt: {
      question:
        'Why does Dijkstra’s greedy algorithm BREAK if a graph contains negative-weight edges?',
      options: [
        'Priority queues cannot store negative numbers',
        'Once Dijkstra locks a node as "final", a later negative edge could secretly create an even cheaper path!',
        'Negative weights double runtime',
      ],
      correctIndex: 1,
      reveal: 'Dijkstra assumes path costs only go UP as you add edges. Negative edges break that assumption—use Bellman-Ford O(V·E) instead!',
    },
    complexity: {
      timeBest: 'O((V + E) log V) Dijkstra',
      timeAvg: 'O((V + E) log V)',
      timeWorst: 'O(V·E) Bellman-Ford',
      space: 'O(V + E)',
      scaleExample: 'A* often explores 5×–20× fewer tiles than Dijkstra on open maps',
    },
    glossary: {
      'Dijkstra’s Algorithm': 'Priority-queue shortest-path algorithm for graphs with non-negative edge weights in O((V + E) log V) time.',
      'Edge Relaxation': 'Updating `dist[v] = min(dist[v], dist[u] + w(u, v))` whenever a shorter route through `u` is discovered.',
      'Admissible Heuristic': 'Estimate `h(n)` in A* that never overestimates true remaining cost to the goal, preserving optimality.',
      'Bellman-Ford': 'O(V · E) shortest-path algorithm that handles negative edge weights and detects negative-weight cycles.',
    },
    feynmanPrompt:
      'What makes a heuristic `h(n)` "admissible" in A*, and why does that guarantee A* still finds the optimal shortest path?',
    keyTakeaways: [
      'Dijkstra uses a Min-Heap ordered by `dist[u]`; skip stale heap entries when `d > dist[u]`.',
      'A* orders by `f(n) = g(n) + h(n)`. If `h(n)` never overestimates true remaining cost, A* is guaranteed optimal!',
      'Bellman-Ford relaxes all edges V - 1 times to handle negative weights and detect negative cycles.',
    ],
    experiments: [
      {
        id: 'exp-sp-1',
        title: 'Paint Walls & Force Reroutes',
        instruction: 'Click grid cells to draw a maze barrier between S and G.',
        observation: 'Watch the amber shortest path bend dynamically around your walls.',
      },
      {
        id: 'exp-sp-2',
        title: 'Compare BFS vs. Weighted Dijkstra',
        instruction: 'Switch from BFS to Dijkstra and inspect the heavy ~5 mud cells.',
        observation: 'BFS steps blindly through ~5 mud; Dijkstra computes true lowest weighted cost.',
      },
      {
        id: 'exp-sp-3',
        title: 'See A* Slash Explored Cells',
        instruction: 'Select A* (Heuristic) and compare "Cells Explored" against Dijkstra.',
        observation: 'A* steers directly toward Goal, exploring far fewer violet cells while keeping optimal cost!',
      },
    ],
    sections: [
      {
        id: 'bellman-ford-floyd',
        title: 'Bellman-Ford & Floyd-Warshall Summary',
        paragraphs: [
          'Need negative edge weights or currency-arbitrage cycle detection? Run Bellman-Ford in O(V·E). Need All-Pairs shortest paths on a small graph (V ≤ 400)? Run 4-line Floyd-Warshall in O(V³).',
        ],
      },
      {
        id: 'stale-heap-and-invariants',
        title: 'Stale Heap Entries & Priority Queue Invariants',
        paragraphs: [
          'Standard heaps in Python (`heapq`) and TypeScript do not support O(log V) decrease-key cleanly. Instead, push a fresh `(newDist, v)` tuple onto the min-heap whenever you relax an edge, and discard popped pairs where `poppedDist > dist[u]` immediately.',
          'For grid pathfinding with uniform weights or A*, an admissible heuristic such as Manhattan distance never overestimates remaining cost—focusing search toward the target without sacrificing optimality.',
        ],
        callout: {
          kind: 'warning',
          title: 'Why Negative Edges Break Dijkstra',
          body: 'Dijkstra assumes `dist[u]` is final the moment `u` leaves the min-heap. A negative downstream edge can retroactively invalidate already-settled distances—use Bellman-Ford or SPFA instead.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Dijkstra Shortest Path',
        language: 'Pseudocode',
        caption: 'Greedy relaxation via Min-Heap.',
        code: `dist = {start: 0}, pq = [(0, start)]\nwhile pq:\n  d, u = pq.popMin()\n  if d > dist[u]: continue\n  for v, w in adj[u]:\n    if d + w < dist[v]: dist[v] = d + w; pq.push((dist[v], v))`,
      },
      {
        title: 'Dijkstra Shortest Path',
        language: 'Python',
        caption: 'Classic `heapq` lazy-deletion Dijkstra.',
        code: `import heapq\n\ndef dijkstra(adj, start):\n    dist = {start: 0}\n    pq = [(0, start)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist[u]: continue\n        for v, w in adj[u]:\n            nd = d + w\n            if nd < dist.get(v, float('inf')):\n                dist[v] = nd\n                heapq.heappush(pq, (nd, v))\n    return dist`,
      },
      {
        title: 'Dijkstra Shortest Path',
        language: 'TypeScript',
        caption: 'Priority-queue relaxation pattern.',
        code: `export function relaxEdge(dist: number[], u: number, v: number, w: number): boolean {\n  if (dist[u] + w < dist[v]) {\n    dist[v] = dist[u] + w;\n    return true;\n  }\n  return false;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Dijkstra',
        pros: 'Fast O((V+E) log V) for single-source non-negative weights.',
        cons: 'Fails with negative edges; expands in all directions without a goal.',
        bestFor: 'Routing tables (OSPF), general weighted graphs.',
      },
      {
        approach: 'A* Search',
        pros: 'Explores dramatically fewer nodes when a good heuristic exists.',
        cons: 'Requires a domain heuristic; slower if no target coordinates exist.',
        bestFor: 'Maps, games, robotics motion planning.',
      },
    ],
    productionCases: [
      {
        company: 'Google Maps / Waze',
        system: 'Contraction Hierarchies + A*',
        detail: 'Pre-shortcuts highway networks and guides queries with A* heuristics to route across continents in < 20ms.',
      },
      {
        company: 'Internet BGP / OSPF',
        system: 'Link-State & Distance-Vector Routing',
        detail: 'OSPF routers run Dijkstra locally on link-latency graphs; RIP/BGP echoes Bellman-Ford concepts.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Which algorithm is required if edges can have NEGATIVE weights (and you want to detect negative cycles)?',
        options: ['BFS', 'Dijkstra', 'Bellman-Ford', 'Prim’s MST'],
        correctIndex: 2,
        explanation: 'Bellman-Ford relaxes every edge V-1 times; if an edge relaxes on pass V, a negative cycle exists.',
      },
      {
        id: 'q2',
        prompt: 'In A*, if your heuristic `h(n)` OVERESTIMATES the true cost to the goal, what can happen?',
        options: [
          'It crashes',
          'It runs faster but might return a suboptimal (not shortest) path',
          'It becomes BFS',
          'Nothing changes',
        ],
        correctIndex: 1,
        explanation: 'Admissibility (h(n) ≤ actual remaining cost) is required to guarantee optimality.',
      },
      {
        id: 'q3',
        prompt: 'Why does Dijkstra check `if (d > dist[u]) continue;` after popping from the Priority Queue?',
        options: [
          'To skip outdated worse entries that were superseded by a shorter path earlier',
          'To sort edges',
          'To avoid negative numbers',
          'To stop infinite recursion',
        ],
        correctIndex: 0,
        explanation: 'Instead of an expensive decrease-key heap operation, we push the better entry and ignore the stale one later.',
      },
    ],
  },
  {
    id: 'dsa-23',
    slug: 'topological-sort-union-find',
    moduleId: 'dsa-graphs',
    order: 23,
    title: 'Topological Sort (DAGs) & Union-Find (DSU)',
    subtitle: 'Order dependent tasks cleanly with Kahn’s Algorithm—and merge connected groups in near-O(1) with Path Compression.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'dsa-topo-union-find',
    tags: ['Topological Sort', 'DAG', 'Union-Find', 'DSU', 'Cycle Detection'],
    beginnerSummary:
      'You must put on socks before shoes (Topological Sort). And if two friend circles merge, Union-Find merges their team captains in virtually O(1) time!',
    mentalModel:
      'Kahn’s Algorithm peels off 0-in-degree nodes in a DAG; Disjoint Set Union (DSU) tracks dynamic connectivity in O(α(N)) ≈ O(1) amortized.',
    everydayAnalogy: {
      title: 'College Prerequisites & Team Captains',
      story:
        'You can only take AI after taking OS and DB, which require DSA. Start with courses having 0 prerequisites; crossing off each completed course unlocks the next! Meanwhile, Union-Find picks one captain per friend group and points everyone directly to the captain (Path Compression).',
      mapping: [
        { realWorld: 'Courses with 0 remaining prerequisites', concept: 'inDegree === 0 Queue (Kahn’s)' },
        { realWorld: 'Circular dependency (A needs B, B needs A)', concept: 'Cycle Detected (order.length < N)' },
        { realWorld: 'Pointing directly to team captain', concept: 'Union-Find Path Compression' },
      ],
    },
    predictPrompt: {
      question:
        'After Kahn’s Topological Sort finishes its queue on 5 courses, only 2 courses were scheduled. Why?',
      options: [
        'The queue was too small',
        'The remaining 3 courses are locked inside a dependency cycle!',
        '2 courses is always the max',
      ],
      correctIndex: 1,
      reveal: 'Every node inside a cycle has at least 1 incoming prerequisite from another cycle node, so its in-degree NEVER drops to 0!',
    },
    complexity: {
      timeBest: 'O(V + E) Topo · O(α(N)) DSU',
      timeAvg: 'O(V + E) Topo · ~O(1) DSU',
      timeWorst: 'O(V + E) Topo',
      space: 'O(V + E)',
      scaleExample: 'Inverse Ackermann α(10⁸⁰) ≤ 4—DSU is practically constant time!',
    },
    glossary: {
      'Kahn’s Algorithm': 'BFS topological sort that repeatedly dequeues vertices whose in-degree reaches zero.',
      'In-Degree': 'Number of incoming directed prerequisite edges pointing into a vertex.',
      'Disjoint Set Union (DSU)': 'Union-Find structure maintaining connected components with near-O(1) `find` and `union` operations.',
      'Path Compression': 'Flattening parent pointers directly to the component root during `find(x)`, yielding O(α(n)) amortized time.',
    },
    feynmanPrompt:
      'How do Union-by-Rank and Path Compression work together inside Disjoint Set Union (DSU)?',
    keyTakeaways: [
      'Topological Sort ONLY exists for Directed Acyclic Graphs (DAGs).',
      'Kahn’s BFS detects directed cycles effortlessly: `scheduledCount < totalNodes`.',
      'Union-Find (DSU) answers "Are A and B connected?" and "Merge A & B" in ~O(1) amortized—essential for Kruskal’s MST and dynamic components.',
    ],
    experiments: [
      {
        id: 'exp-tu-1',
        title: 'Peel Zero-In-Degree Courses',
        instruction: 'Step through Kahn’s algorithm on the valid course DAG.',
        observation: 'CS101 unlocks DSA, which unlocks OS & DB, which unlock AI.',
      },
      {
        id: 'exp-tu-2',
        title: 'Inject a Dependency Cycle',
        instruction: 'Click "Inject Cycle (OS → DB → DSA)" and step to the end.',
        observation: 'Only CS101 runs; DSA, OS, DB, and AI deadlock in a cycle!',
      },
      {
        id: 'exp-tu-3',
        title: 'Verify Complete DAG Schedule',
        instruction: 'Remove the cycle and complete all 5 courses.',
        observation: 'order.length === 5 confirms an acyclic DAG.',
      },
    ],
    sections: [
      {
        id: 'dsu-power',
        title: 'Union-Find Path Compression in 4 Lines',
        paragraphs: [
          'In `find(x)`: `if (parent[x] !== x) parent[x] = find(parent[x]); return parent[x];`. That single recursive assignment flattens deep trees directly to the root captain so subsequent lookups take 1 hop!',
        ],
      },
      {
        id: 'cycle-detection-dsu-vs-kahns',
        title: 'Cycle Detection & Union-by-Rank vs. Kahn’s Indegree',
        paragraphs: [
          'In directed graphs, Kahn’s BFS topological sort detects cycles whenever fewer than V nodes reach `inDegree === 0`. In undirected graphs, DSU detects cycles the instant `find(u) === find(v)` before uniting edge `(u, v)`.',
          'Always pair path compression with union-by-rank (or union-by-size) so merging two components never creates a skewed chain—keeping worst-case sequences bounded by the inverse Ackermann function α(n) ≤ 5 for any practical input.',
        ],
        callout: {
          kind: 'insight',
          title: 'Directed vs. Undirected Toolkit',
          body: 'Need dependency order on a DAG? Use Kahn’s BFS (`inDegree === 0`). Merging dynamic undirected groups or finding Kruskal MST edges? Reach for DSU.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Kahn’s Topological Sort & DSU',
        language: 'Pseudocode',
        caption: 'Clean cycle detection + ordering.',
        code: `q = [u for u in nodes if inDeg[u] == 0]\nwhile q:\n  u = q.popLeft(); order.push(u)\n  for v in adj[u]:\n    inDeg[v]--\n    if inDeg[v] == 0: q.push(v)`,
      },
      {
        title: 'Kahn’s Topological Sort & DSU',
        language: 'Python',
        caption: 'Disjoint Set Union with path compression & rank.',
        code: `class DSU:\n    def __init__(self, n: int):\n        self.p = list(range(n))\n    def find(self, x: int) -> int:\n        if self.p[x] != x:\n            self.p[x] = self.find(self.p[x])\n        return self.p[x]\n    def union(self, a: int, b: int) -> bool:\n        ra, rb = self.find(a), self.find(b)\n        if ra == rb: return False\n        self.p[rb] = ra\n        return True`,
      },
      {
        title: 'Kahn’s Topological Sort & DSU',
        language: 'TypeScript',
        caption: 'Union-Find in 10 lines.',
        code: `export class DSU {\n  p: number[];\n  constructor(n: number) { this.p = Array.from({ length: n }, (_, i) => i); }\n  find(x: number): number { return this.p[x] === x ? x : (this.p[x] = this.find(this.p[x])); }\n  union(a: number, b: number): boolean {\n    const ra = this.find(a), rb = this.find(b);\n    if (ra === rb) return false;\n    this.p[rb] = ra;\n    return true;\n  }\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Union-Find (DSU)',
        pros: '~O(1) amortized merge & connectivity check; minimal memory.',
        cons: 'Does NOT support splitting/deleting edges easily.',
        bestFor: 'Dynamic connectivity, Kruskal’s MST, cycle detection in undirected graphs.',
      },
      {
        approach: 'BFS / DFS Components',
        pros: 'Gives exact paths between nodes.',
        cons: 'O(V + E) per query if edges keep changing.',
        bestFor: 'Static graphs or when you need actual node paths.',
      },
    ],
    productionCases: [
      {
        company: 'npm / Cargo / Bazel',
        system: 'Build & Package Dependency Planners',
        detail: 'Runs Topological Sort on package DAGs so shared libraries compile before dependent apps.',
      },
      {
        company: 'Image Processing',
        system: 'Connected Component Labeling',
        detail: 'Groups adjacent pixels into segmented objects in near-linear time using Union-Find.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Which graph type NEVER has a valid Topological Ordering?',
        options: ['A tree', 'A directed graph with a cycle', 'A disconnected DAG', 'A single node'],
        correctIndex: 1,
        explanation: 'A cycle implies A must finish before B and B before A—impossible!',
      },
      {
        id: 'q2',
        prompt: 'What does `parent[x] = find(parent[x])` achieve in Union-Find?',
        options: [
          'Sorts nodes',
          'Path Compression—flattens the tree so future finds hit the root in ~1 step',
          'Deletes cycles',
          'Splits components',
        ],
        correctIndex: 1,
        explanation: 'Every visited node along the path gets re-wired straight to the root.',
      },
      {
        id: 'q3',
        prompt: 'In Kahn’s algorithm, when is a node pushed onto the queue?',
        options: ['When first seen', 'When its remaining in-degree drops to 0', 'When out-degree is 0', 'At the end'],
        correctIndex: 1,
        explanation: 'Zero in-degree means all its prerequisites are completed.',
      },
    ],
  },
  {
    id: 'dsa-24',
    slug: 'minimum-spanning-trees-kruskal-prim',
    moduleId: 'dsa-graphs',
    order: 24,
    title: 'Minimum Spanning Trees (Kruskal & Prim)',
    subtitle: 'Wire every node in a weighted network at the lowest possible total cost with zero redundant cycles.',
    difficulty: 'Advanced',
    estimatedMinutes: 11,
    simulatorId: 'dsa-mst-flow',
    tags: ['MST', 'Kruskal', 'Prim', 'Greedy', 'Union-Find'],
    beginnerSummary:
      'Suppose you need to lay fiber cable connecting 6 cities for as little money as possible. Any loop wastes cable, so the cheapest network is always a Tree of V-1 edges!',
    mentalModel:
      'By the Cut Property, the lightest edge crossing ANY split of vertices is always safe to include in the Minimum Spanning Tree.',
    everydayAnalogy: {
      title: 'Laying Cheapest Fiber Between Towns Without Redundant Loops',
      story:
        'Kruskal sorts every possible road from cheapest to priciest and builds it if those two towns aren’t already connected (using Union-Find!). Prim starts at Town A and always adds the cheapest cable reaching an unvisited town.',
      mapping: [
        { realWorld: 'Connecting V towns with zero wasted loops', concept: 'Spanning Tree (V - 1 Edges)' },
        { realWorld: 'Building cheapest cables globally (skipping loops)', concept: 'Kruskal’s + Union-Find' },
        { realWorld: 'Expanding outward from Town A', concept: 'Prim’s + Priority Queue' },
      ],
    },
    predictPrompt: {
      question:
        'If a connected network has 50 data centers, how many edges will its Minimum Spanning Tree ALWAYS have?',
      options: ['50 edges', '49 edges (V - 1)', 'Depends on edge weights'],
      correctIndex: 1,
      reveal: 'Any spanning tree connecting V nodes without cycles ALWAYS has strictly V - 1 = 49 edges!',
    },
    complexity: {
      timeBest: 'O(E log E) Kruskal',
      timeAvg: 'O(E log V) Prim / Kruskal',
      timeWorst: 'O(E log E)',
      space: 'O(V + E)',
      scaleExample: 'Note: MST minimizes TOTAL wire cost, unlike Dijkstra (shortest path from 1 source)!',
    },
    glossary: {
      'Minimum Spanning Tree (MST)': 'Subset of V - 1 edges connecting all V vertices with minimum possible total weight and zero cycles.',
      'Kruskal’s Algorithm': 'Sorts all edges by weight ascending and greedily adds any edge that connects two distinct DSU components.',
      'Prim’s Algorithm': 'Grows an MST outward from one starting vertex using a min-heap of edges crossing the visited cut.',
      'Cut Property': 'Proof that the lightest edge crossing any partition of graph vertices must belong to some Minimum Spanning Tree.',
    },
    feynmanPrompt:
      'Why is the Minimum Spanning Tree NOT the same thing as Dijkstra’s shortest-path tree?',
    keyTakeaways: [
      'Kruskal: sort edges O(E log E), greedily accept edge if `dsu.union(u, v)` succeeds (no cycle).',
      'Prim: start at 1 node, use Min-Heap to pick cheapest edge crossing from visited → unvisited.',
      'Kruskal shines on sparse graphs; Prim with adjacency matrix shines on dense graphs.',
    ],
    experiments: [
      {
        id: 'exp-mst-1',
        title: 'Build MST with Kruskal’s',
        instruction: 'Inspect the green edges selected by Kruskal’s (Edge-Sort + DSU).',
        observation: 'Notice it picked weights 1, 2, 2, 2, 3 = total cost 10 with zero cycles.',
      },
      {
        id: 'exp-mst-2',
        title: 'Compare With Prim’s Frontier',
        instruction: 'Switch to Prim’s (Grow Frontier).',
        observation: 'Prim reaches the exact same minimum cost (10 units) by growing outward from A!',
      },
      {
        id: 'exp-mst-3',
        title: 'Verify V - 1 Edge Count',
        instruction: 'Check the "Edges Selected" telemetry metric.',
        observation: '6 nodes always need exactly 5 edges.',
      },
    ],
    sections: [
      {
        id: 'cut-property-proof',
        title: 'Why Greedy Works Here: The Cut Property',
        paragraphs: [
          'Split vertices into any two groups. If you take the single lightest edge crossing between the two groups, could swapping it for a heavier crossing edge ever make a cheaper tree? Never! That mathematical guarantee proves both Kruskal and Prim always find the exact global minimum.',
        ],
      },
      {
        id: 'kruskal-vs-prim-cut-property',
        title: 'Kruskal (Edge-Sorted + DSU) vs. Prim (Vertex-Cut + Min-Heap)',
        paragraphs: [
          'Kruskal shines on sparse graphs (`E ≈ V`) or when edges already come sorted: sort all edges by weight in O(E log E), then scan once uniting components with DSU in O(E α(V)).',
          'Prim mirrors Dijkstra on dense graphs (`E ≈ V²`): start from one vertex and pull the cheapest crossing edge from a min-heap (or O(V²) array without a heap when dense) until all V vertices join the spanning tree.',
        ],
        callout: {
          kind: 'insight',
          title: 'MST ≠ Shortest-Path Tree',
          body: 'Dijkstra minimizes total distance from ONE source root to each node; MST minimizes the SUM of all chosen edges across the entire network.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Kruskal’s MST',
        language: 'Pseudocode',
        caption: 'Sort edges + Union-Find in 6 lines.',
        code: `sort edges by weight ascending\ndsu = DSU(V)\nfor (u, v, w) in edges:\n  if dsu.union(u, v): mst.push((u, v, w))`,
      },
      {
        title: 'Kruskal’s MST',
        language: 'Python',
        caption: 'Clean Kruskal implementation.',
        code: `def kruskal(n: int, edges: list[tuple[int, int, int]]) -> int:\n    edges.sort(key=lambda e: e[2])\n    dsu = DSU(n)\n    total = 0\n    for u, v, w in edges:\n        if dsu.union(u, v):\n            total += w\n    return total`,
      },
      {
        title: 'Kruskal’s MST',
        language: 'TypeScript',
        caption: 'Pairs directly with DSU.',
        code: `export function kruskalMst(n: number, edges: [number, number, number][]): number {\n  const sorted = [...edges].sort((a, b) => a[2] - b[2]);\n  const dsu = new DSU(n);\n  return sorted.reduce((tot, [u, v, w]) => (dsu.union(u, v) ? tot + w : tot), 0);\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Kruskal’s Algorithm',
        pros: 'Simpler code; great when edges are already sorted or sparse.',
        cons: 'Sorts all E edges upfront.',
        bestFor: 'Sparse networks (cities, clustering).',
      },
      {
        approach: 'Prim’s Algorithm',
        pros: 'Better on dense graphs (O(V²) without heap, O((V+E) log V) with heap).',
        cons: 'Maintains heap entries per vertex.',
        bestFor: 'Dense geometric point clouds.',
      },
    ],
    productionCases: [
      {
        company: 'Network Topology',
        system: 'Ethernet Spanning Tree Protocol (STP)',
        detail: 'Switches elect a loop-free spanning tree across redundant cables so broadcast packets do not storm forever.',
      },
      {
        company: 'Machine Learning',
        system: 'Single-Linkage Hierarchical Clustering',
        detail: 'Builds a Kruskal MST over data points and cuts the K-1 longest edges to form K natural clusters.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Which helper structure makes Kruskal’s cycle check take ~O(1) time per edge?',
        options: ['Stack', 'Union-Find (DSU)', 'Trie', 'Bloom Filter'],
        correctIndex: 1,
        explanation: 'If `find(u) === find(v)`, adding edge (u, v) would create a cycle!',
      },
      {
        id: 'q2',
        prompt: 'Can a graph have two DIFFERENT Minimum Spanning Trees with the same total weight?',
        options: [
          'No, always unique',
          'Yes, if multiple edges share the exact same weight',
          'Only if V is even',
          'Only in directed graphs',
        ],
        correctIndex: 1,
        explanation: 'Distinct edge weights guarantee a unique MST; equal weights can allow ties.',
      },
      {
        id: 'q3',
        prompt: 'What is the time complexity of Kruskal’s algorithm on E edges?',
        options: ['O(E)', 'O(E log E)', 'O(V³)', 'O(2^V)'],
        correctIndex: 1,
        explanation: 'Sorting E edges dominates at O(E log E).',
      },
    ],
  },
];
