import type { Track } from '@/types/course';
import { dsaModule1Lessons } from './dsa/dsaModule1Foundations';
import { dsaModule2Lessons } from './dsa/dsaModule2Linear';
import { dsaModule3Lessons } from './dsa/dsaModule3SearchSort';
import { dsaModule4Lessons } from './dsa/dsaModule4TreesStrings';
import { dsaModule5Lessons } from './dsa/dsaModule5AdvancedDs';
import { dsaModule6Lessons } from './dsa/dsaModule6Graphs';
import { dsaModule7Lessons } from './dsa/dsaModule7BacktrackingGreedy';
import { dsaModule8Lessons } from './dsa/dsaModule8Dp';

export const dsaTrack: Track = {
  id: 'dsa',
  slug: 'dsa',
  title: 'Data Structures & Algorithms: Visual Mastery',
  shortTitle: 'DSA Mastery',
  category: 'Algorithms & Problem Solving',
  tagline: 'Zero-to-mastery visual DSA built on human learning science—analogies first, live step-traces, zero prerequisites.',
  description:
    'A complete 8-module, 28-lab visual curriculum covering Big-O, bit math, arrays, pointers, hashing, sorting, trees, heaps, tries, segment/Fenwick trees, graphs, Dijkstra/A*, backtracking, and dynamic programming.',
  accentColor: '#7c3aed',
  has3DExplorer: false,
  status: 'active',
  modules: [
    {
      id: 'dsa-foundations',
      order: 1,
      title: 'Algorithmic Thinking & Math Foundations',
      description: 'Big-O growth intuition, binary bit logic, prime sieves, and Euclidean GCD.',
      accentColor: '#7c3aed',
    },
    {
      id: 'dsa-linear',
      order: 2,
      title: 'Linear Structures & Pointer Patterns',
      description: 'Contiguous arrays, Two Pointers, Sliding Window, Linked Lists, Stacks & Queues.',
      accentColor: '#2563eb',
    },
    {
      id: 'dsa-search-sort',
      order: 3,
      title: 'Hashing, Searching & Sorting',
      description: 'O(1) Hash Tables, Binary Search halving, Comparison Sorting Arena & Linear Sorts.',
      accentColor: '#0891b2',
    },
    {
      id: 'dsa-trees-strings',
      order: 4,
      title: 'Trees, Heaps & String Algorithms',
      description: 'DFS/BFS Traversals, AVL Rotations, Priority Queues, Tries & KMP Pattern Matching.',
      accentColor: '#059669',
    },
    {
      id: 'dsa-advanced-ds',
      order: 5,
      title: 'Range Queries & Probabilistic Structures',
      description: 'Segment Trees, Fenwick Trees (BIT), Sparse Tables, Skip Lists & Bloom Filters.',
      accentColor: '#d97706',
    },
    {
      id: 'dsa-graphs',
      order: 6,
      title: 'Graphs, Shortest Paths & Networks',
      description: 'BFS/DFS/Bipartite, Dijkstra/A*, Kahn’s Topo Sort, Union-Find & Kruskal/Prim MST.',
      accentColor: '#db2777',
    },
    {
      id: 'dsa-backtracking-greedy',
      order: 7,
      title: 'Recursion, Backtracking & Greedy',
      description: 'Decision-tree pruning (N-Queens/Subsets), Interval Scheduling & Huffman Compression.',
      accentColor: '#ea580c',
    },
    {
      id: 'dsa-dp',
      order: 8,
      title: 'Dynamic Programming Mastery',
      description: 'Memoization vs Tabulation, Coin Change, 0/1 Knapsack, LCS & Edit Distance.',
      accentColor: '#4f46e5',
    },
  ],
  lessons: [
    ...dsaModule1Lessons,
    ...dsaModule2Lessons,
    ...dsaModule3Lessons,
    ...dsaModule4Lessons,
    ...dsaModule5Lessons,
    ...dsaModule6Lessons,
    ...dsaModule7Lessons,
    ...dsaModule8Lessons,
  ],
  graphEdges: [
    { from: 'big-o-time-space-complexity', to: 'arrays-memory-dynamic-resizing', label: 'measures' },
    { from: 'big-o-time-space-complexity', to: 'binary-search-divide-conquer', label: 'motivates O(log n)' },
    { from: 'bit-manipulation-binary-math', to: 'fenwick-tree-bit-sparse-table', label: 'powers i & -i' },
    { from: 'algorithmic-math-gcd-sieve', to: 'hash-tables-collision-resolution', label: 'prime modulo' },
    { from: 'arrays-memory-dynamic-resizing', to: 'two-pointers-partitioning', label: 'optimizes' },
    { from: 'two-pointers-partitioning', to: 'sliding-window-prefix-sums', label: 'extends to windows' },
    { from: 'arrays-memory-dynamic-resizing', to: 'linked-lists-pointer-rewiring', label: 'contrasts with' },
    { from: 'linked-lists-pointer-rewiring', to: 'stacks-queues-monotonic', label: 'implements' },
    { from: 'arrays-memory-dynamic-resizing', to: 'hash-tables-collision-resolution', label: 'bucket array' },
    { from: 'sliding-window-prefix-sums', to: 'hash-tables-collision-resolution', label: 'pairs with' },
    { from: 'binary-search-divide-conquer', to: 'comparison-sorting-arena', label: 'requires sorted' },
    { from: 'comparison-sorting-arena', to: 'linear-sorting-counting-radix', label: 'breaks n log n' },
    { from: 'stacks-queues-monotonic', to: 'binary-trees-traversals', label: 'DFS stack / BFS queue' },
    { from: 'binary-trees-traversals', to: 'binary-search-trees-avl', label: 'orders keys' },
    { from: 'binary-trees-traversals', to: 'heaps-priority-queues', label: 'complete tree' },
    { from: 'binary-trees-traversals', to: 'tries-prefix-trees', label: 'character tree' },
    { from: 'tries-prefix-trees', to: 'string-matching-kmp-rabin-karp', label: 'string patterns' },
    { from: 'binary-trees-traversals', to: 'segment-trees-lazy-propagation', label: 'interval tree' },
    { from: 'sliding-window-prefix-sums', to: 'fenwick-tree-bit-sparse-table', label: 'dynamic prefixes' },
    { from: 'hash-tables-collision-resolution', to: 'skip-lists-bloom-filters', label: 'probabilistic bits' },
    { from: 'stacks-queues-monotonic', to: 'graphs-bfs-dfs-bipartite', label: 'drives traversal' },
    { from: 'heaps-priority-queues', to: 'dijkstra-astar-bellman-ford', label: 'powers frontier' },
    { from: 'graphs-bfs-dfs-bipartite', to: 'dijkstra-astar-bellman-ford', label: 'adds weights' },
    { from: 'graphs-bfs-dfs-bipartite', to: 'topological-sort-union-find', label: 'DAG ordering' },
    { from: 'topological-sort-union-find', to: 'minimum-spanning-trees-kruskal-prim', label: 'DSU cycle check' },
    { from: 'binary-trees-traversals', to: 'recursion-backtracking-trees', label: 'decision tree' },
    { from: 'heaps-priority-queues', to: 'greedy-intervals-huffman', label: 'builds Huffman' },
    { from: 'recursion-backtracking-trees', to: 'dynamic-programming-memo-tabulation', label: 'caches overlap' },
    { from: 'dynamic-programming-memo-tabulation', to: 'dp-knapsack-lcs-edit-distance', label: 'scales to 2D' },
  ],
};
