import type { ConceptLesson } from '@/types/course';

export const dsaModule5Lessons: ConceptLesson[] = [
  {
    id: 'dsa-18',
    slug: 'segment-trees-lazy-propagation',
    moduleId: 'dsa-advanced-ds',
    order: 18,
    title: 'Segment Trees & Lazy Propagation',
    subtitle: 'Answer arbitrary range queries (sum, min, max) AND point/range updates in O(log n) time.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'dsa-segment-tree',
    tags: ['Segment Tree', 'Range Queries', 'Lazy Propagation', 'O(log n)'],
    beginnerSummary:
      'Prefix sums break if numbers keep changing! A Segment Tree builds a binary tournament bracket of precomputed sub-ranges so both queries AND updates stay O(log n).',
    mentalModel:
      'Every node caches the answer for a binary interval [l..r]; any query [ql..qr] decomposes into at most O(log n) disjoint tree nodes.',
    everydayAnalogy: {
      title: 'Weekly, Monthly & Yearly Sales Summaries',
      story:
        'To compute total store sales from Jan 4 to Nov 28, you would not add 330 individual daily receipts—you grab full Monthly totals (Feb–Oct) and only add the edge days! If a single Jan 15 receipt changes, you only update that day, its week, its month, and the year (4 updates!).',
      mapping: [
        { realWorld: 'Grabbing whole Months instead of 30 days', concept: 'Full Interval Overlap [ql ≤ l, r ≤ qr]' },
        { realWorld: 'Updating day → month → year', concept: 'O(log n) Point Update Path' },
        { realWorld: 'Holding a bonus note on a Manager until asked', concept: 'Lazy Propagation' },
      ],
    },
    predictPrompt: {
      question:
        'With 1,000,000 array elements that update frequently, why is Prefix Sum slow while Segment Tree stays fast?',
      options: [
        'Prefix Sum takes O(n) to rebuild after every update; Segment Tree updates only O(log n) ≈ 20 nodes',
        'Segment Trees use less RAM',
        'Prefix Sums cannot add negative numbers',
      ],
      correctIndex: 0,
      reveal: 'Updating index 0 in a Prefix Sum forces recomputing all 1,000,000 prefix entries, whereas a Segment Tree updates just 20 ancestors!',
    },
    complexity: {
      timeBest: 'O(log n) Query / Update',
      timeAvg: 'O(log n)',
      timeWorst: 'O(log n) · Build O(n)',
      space: 'O(4n)',
      scaleExample: 'Handles 100,000 interleaved updates + range-min queries in < 50ms',
    },
    feynmanPrompt:
      'Explain why a Segment Tree query visits at most ~4 log₂(n) nodes instead of scanning the whole tree.',
    glossary: {
      'Segment Tree': 'Binary interval tree storing range aggregates (sum, min, max) over `[0..n-1]` for O(log n) queries & updates.',
      'Lazy Propagation': 'Deferring interval updates on internal ancestor nodes (`lazy[node]`) and pushing downward only when visited later.',
      'Query Identity Value': 'Neutral element returned for out-of-bounds subtrees (`0` for sum, `+∞` for min, `-∞` for max).',
      '4N Array Sizing': 'Worst-case array allocation covering 1-indexed binary tree slots even when N is not a power of 2.',
    },
    keyTakeaways: [
      'A node completely outside [ql..qr] returns identity (0 for sum, ∞ for min); completely inside returns cached `tree[node]` immediately.',
      'Lazy Propagation defers range-add updates (`add +5 to [L..R]`) on parent nodes until a child is actually visited—keeping range updates O(log n).',
      'Allocate `4 * n` array slots for a clean 1-indexed binary tree layout (`2*i`, `2*i + 1`).',
    ],
    experiments: [
      {
        id: 'exp-seg-1',
        title: 'Grab Precomputed Whole Segments',
        instruction: 'Step through a query range like [1..5] and watch emerald whole-segment hits.',
        observation: 'Large internal ranges like [2..3] and [4..5] return without descending to leaves.',
      },
      {
        id: 'exp-seg-2',
        title: 'Observe O(log n) Aggregation',
        instruction: 'Play to completion and count how few segments were needed.',
        observation: 'At most 2 nodes per tree level are ever accepted.',
      },
      {
        id: 'exp-seg-3',
        title: 'Trigger a Point Update',
        instruction: 'Click "Point Update arr[3]" and re-run the query.',
        observation: 'Only the leaf and its ancestor sums update—everything else stays intact.',
      },
    ],
    sections: [
      {
        id: 'lazy-prop-explained',
        title: 'Lazy Propagation for Range Updates',
        paragraphs: [
          'If you need to add +10 to every element in [0..999,999], updating leaves takes O(n). Instead, store `lazy[node] += 10` on the few O(log n) covering nodes and push `lazy` down to children only when future queries walk below!',
        ],
        callout: {
          kind: 'formula',
          title: 'Lazy Pushdown Rule Before Touching Children',
          body: 'tree[2*node] += lazy[node] * len(left);  tree[2*node+1] += lazy[node] * len(right);  lazy[2*node] += lazy[node];  lazy[node] = 0',
        },
      },
      {
        id: 'iterative-bottom-up-segtree',
        title: 'Pro Tip: Iterative Bottom-Up Segment Tree (2N Space)',
        paragraphs: [
          'For point updates + range associative queries without lazy updates, an iterative bottom-up segment tree places leaves cleanly at `[n..2n-1]` inside just `2*n` slots—running 2×–4× faster with zero recursion!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Recursive Segment Tree Query',
        language: 'Pseudocode',
        caption: '3 clean cases: outside, inside, partial split.',
        code: `query(node, l, r, ql, qr):\n  if qr < l or ql > r: return 0\n  if ql <= l and r <= qr: return tree[node]\n  mid = (l + r) // 2\n  return query(2*node, l, mid, ql, qr) + query(2*node+1, mid+1, r, ql, qr)`,
      },
      {
        title: 'Recursive Segment Tree Query',
        language: 'Python',
        caption: 'Works for sum, min, max, or GCD.',
        code: `def query(tree, node, l, r, ql, qr):\n    if qr < l or ql > r:\n        return 0\n    if ql <= l and r <= qr:\n        return tree[node]\n    mid = (l + r) // 2\n    return query(tree, 2*node, l, mid, ql, qr) + query(tree, 2*node+1, mid+1, r, ql, qr)`,
      },
      {
        title: 'Recursive Segment Tree Query',
        language: 'TypeScript',
        caption: '4N array backing.',
        code: `export function segQuery(tree: number[], node: number, l: number, r: number, ql: number, qr: number): number {\n  if (qr < l || ql > r) return 0;\n  if (ql <= l && r <= qr) return tree[node];\n  const mid = (l + r) >> 1;\n  return segQuery(tree, 2 * node, l, mid, ql, qr) + segQuery(tree, 2 * node + 1, mid + 1, r, ql, qr);\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Segment Tree',
        pros: 'Supports non-invertible ops (range min/max/GCD) and Lazy range updates.',
        cons: 'Uses 4N memory and slightly larger constant factor.',
        bestFor: 'Range min/max, lazy interval updates, 2D grids.',
      },
      {
        approach: 'Fenwick Tree (BIT)',
        pros: 'Uses only 1N memory, tiny 5-line iterative loops.',
        cons: 'Mostly limited to invertible ops (sum, XOR).',
        bestFor: 'Dynamic prefix sums and inversion counts.',
      },
    ],
    productionCases: [
      {
        company: 'Prometheus / Time-Series DBs',
        system: 'Rollup Interval Aggregates',
        detail: 'Pre-aggregates downsampled 1m/1h/1d blocks so dashboard range queries touch minimal blocks.',
      },
      {
        company: 'Computational Geometry',
        system: 'Rectangle Union & Sweep Line',
        detail: 'Uses Lazy Segment Trees to maintain covered Y-axis intervals in O(log n) per sweep event.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why do we typically allocate size `4 * N` for a Segment Tree array?',
        options: [
          'Every element is stored 4 times',
          'When N is not a power of 2, the complete binary tree layout can reach up to ~4N indices',
          'To store floats',
          'For 4D arrays',
        ],
        correctIndex: 1,
        explanation: 'Rounding N up to the next power of 2 gives ≤ 2N leaves, so total binary tree nodes ≤ 4N.',
      },
      {
        id: 'q2',
        prompt: 'What problem does Lazy Propagation solve in a Segment Tree?',
        options: [
          'Making build O(1)',
          'Supporting range updates (like +5 to [L..R]) in O(log n) instead of O(n)',
          'Reducing memory to N/2',
          'Sorting the array',
        ],
        correctIndex: 1,
        explanation: 'Pending updates wait on covering parent nodes until a child is queried.',
      },
      {
        id: 'q3',
        prompt: 'What should a Range-Minimum Segment Tree return when a node is completely outside [ql..qr]?',
        options: ['0', '-1', '+Infinity (identity for min)', 'tree[1]'],
        correctIndex: 2,
        explanation: 'Returning +Infinity ensures out-of-bounds branches never win `Math.min(left, right)`.',
      },
    ],
  },
  {
    id: 'dsa-19',
    slug: 'fenwick-tree-bit-sparse-table',
    moduleId: 'dsa-advanced-ds',
    order: 19,
    title: 'Fenwick Tree (BIT) & Sparse Tables',
    subtitle: 'Use clever binary bit-tricks (`i & -i`) to maintain dynamic prefix sums in 1N array space.',
    difficulty: 'Advanced',
    estimatedMinutes: 10,
    simulatorId: 'dsa-fenwick-tree',
    tags: ['Fenwick Tree', 'BIT', 'Prefix Sum', 'Bit Trick'],
    beginnerSummary:
      'Just like paying $13 using $8 + $4 + $1 bills instead of 13 pennies, a Fenwick Tree breaks any prefix sum into at most log₂(n) power-of-two blocks using `idx & -idx`.',
    mentalModel:
      'Isolating the lowest set bit (`idx & -idx`) lets queries strip bits downward (`idx -= lsb`) and updates add bits upward (`idx += lsb`).',
    everydayAnalogy: {
      title: 'Making Change With Power-of-Two Dollar Bills',
      story:
        'To hand someone 7 items (`111` in binary), you hand them a pre-packed box of 1, a box of 2, and a box of 4—just 3 boxes instead of 7 loose items!',
      mapping: [
        { realWorld: '7 = 4 + 2 + 1 boxes', concept: 'BIT[7] + BIT[6] + BIT[4]' },
        { realWorld: 'Finding smallest bill in binary', concept: 'lsb = idx & -idx' },
        { realWorld: 'Dropping lowest bill each hop', concept: 'idx -= (idx & -idx)' },
      ],
    },
    predictPrompt: {
      question:
        'In 1-indexed binary, index 12 is `1100`. What is `12 & -12` (the size of the range stored in BIT[12])?',
      options: ['1', '4 (binary 0100)', '12'],
      correctIndex: 1,
      reveal: 'Two’s complement `-12` isolates the lowest set bit `0100` = 4! So BIT[12] stores the sum of 4 elements: [9..12].',
    },
    complexity: {
      timeBest: 'O(1) · Sparse Table Query',
      timeAvg: 'O(log n) BIT Query / Update',
      timeWorst: 'O(log n) BIT',
      space: 'O(n) BIT · O(n log n) Sparse Table',
      scaleExample: '10 lines of iterative code—often 3× faster than Segment Trees in practice',
    },
    feynmanPrompt:
      'Why does a Fenwick Tree use 1-based indexing instead of 0-based indexing?',
    glossary: {
      'Fenwick Tree (BIT)': 'Compact 1N array storing power-of-two partial prefix aggregates indexed via lowest-set-bit jumps.',
      'Lowest Set Bit (`i & -i`)': 'Two’s complement bit trick extracting the size of the interval managed by `bit[i]`.',
      'Sparse Table': 'Static `O(n log n)` precomputed 2^k table answering idempotent Range Min/Max/GCD queries in strictly O(1).',
      'Idempotence': 'Operation property (`min(x, x) = x`) allowing overlapping intervals to combine without changing the result.',
    },
    keyTakeaways: [
      '0 & -0 = 0 would loop forever! Always 1-index Fenwick Trees (`1..N`).',
      'Query `prefix(idx)`: `while (idx > 0) { sum += bit[idx]; idx -= idx & -idx; }`.',
      'Sparse Table precomputes `2^k` blocks so static RMQ (Range Min Query) runs in O(1) time!',
    ],
    experiments: [
      {
        id: 'exp-bitree-1',
        title: 'Watch Binary Bit-Stripping Hops',
        instruction: 'Step through idx = 7 (binary 111).',
        observation: 'It visits BIT[7] (1 item), BIT[6] (2 items), BIT[4] (4 items) = 7 items total!',
      },
      {
        id: 'exp-bitree-2',
        title: 'Observe Exact Prefix Sum',
        instruction: 'Finish the traversal for idx = 7.',
        observation: 'Just 3 array reads summed the first 7 elements.',
      },
      {
        id: 'exp-bitree-3',
        title: 'Compare Power-of-2 Index 8',
        instruction: 'Click "idx = 8 (1000)" and check hop count.',
        observation: 'BIT[8] covers all 8 elements in a SINGLE hop!',
      },
    ],
    sections: [
      {
        id: 'sparse-table-bonus',
        title: 'When Data Is Static: O(1) Sparse Table RMQ',
        paragraphs: [
          'If the array never changes and you need thousands of Range Minimum Queries, a Sparse Table caches `min` over every power-of-two length `[i .. i + 2^k - 1]`. Any query `[L..R]` is answered in O(1) by overlapping two power-of-two blocks: `min(st[L][k], st[R - 2^k + 1][k])`!',
        ],
        callout: {
          kind: 'formula',
          title: 'BIT Traversal Steps & Sparse Table K',
          body: 'BIT Add: idx += idx & -idx   |   BIT Prefix: idx -= idx & -idx   |   Sparse Table: k = ⌊log₂(R − L + 1)⌋',
        },
      },
      {
        id: 'bit-inversions-coord-compress',
        title: 'Counting Array Inversions With BIT + Coordinate Compression',
        paragraphs: [
          'Pair a Fenwick Tree with **Coordinate Compression** (`rank(val)` in `1..n`) to count inversions (`i < j` with `a[i] > a[j]`) or maintain live running order statistics (`binary lifting` on BIT sums in `O(log n)`!).',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Fenwick Tree (BIT)',
        language: 'Pseudocode',
        caption: 'Shortest O(log n) range-sum structure in computer science.',
        code: `add(idx, delta):\n  while idx <= N: bit[idx] += delta; idx += idx & -idx\nprefix(idx):\n  sum = 0\n  while idx > 0: sum += bit[idx]; idx -= idx & -idx\n  return sum`,
      },
      {
        title: 'Fenwick Tree (BIT)',
        language: 'Python',
        caption: 'Range sum [l..r] = prefix(r) - prefix(l - 1).',
        code: `class Fenwick:\n    def __init__(self, n: int):\n        self.bit = [0] * (n + 1)\n    def add(self, idx: int, delta: int):\n        while idx < len(self.bit):\n            self.bit[idx] += delta\n            idx += idx & -idx\n    def prefix(self, idx: int) -> int:\n        s = 0\n        while idx > 0:\n            s += self.bit[idx]\n            idx -= idx & -idx\n        return s`,
      },
      {
        title: 'Fenwick Tree (BIT)',
        language: 'TypeScript',
        caption: 'Used heavily for dynamic inversion counting.',
        code: `export class Fenwick {\n  bit: number[];\n  constructor(n: number) { this.bit = new Array(n + 1).fill(0); }\n  add(idx: number, delta: number) {\n    for (; idx < this.bit.length; idx += idx & -idx) this.bit[idx] += delta;\n  }\n  prefix(idx: number): number {\n    let s = 0;\n    for (; idx > 0; idx -= idx & -idx) s += this.bit[idx];\n    return s;\n  }\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Fenwick Tree',
        pros: '1N memory, super fast iterative bit ops, 10 lines of code.',
        cons: 'Cannot easily do range-min with arbitrary updates.',
        bestFor: 'Dynamic frequencies, inversion counts, order statistics.',
      },
      {
        approach: 'Sparse Table',
        pros: 'O(1) range min/max/GCD queries.',
        cons: 'Static only (O(n log n) rebuild on edits).',
        bestFor: 'Lowest Common Ancestor (LCA) and static RMQ.',
      },
    ],
    productionCases: [
      {
        company: 'Data Compression',
        system: 'Adaptive Arithmetic Coding',
        detail: 'Uses Fenwick Trees to maintain cumulative symbol frequencies in O(log alphabet) per byte.',
      },
      {
        company: 'Analytics Engines',
        system: 'Live Quantile & Inversion Trackers',
        detail: 'Maintains running ranks over streaming numeric buckets in O(log B).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why cannot a Fenwick Tree start at index 0?',
        options: ['Arrays start at 1 in C', '0 & -0 equals 0, causing an infinite loop', 'Negative indices fail', 'It wastes 1 byte'],
        correctIndex: 1,
        explanation: 'Both `idx += idx & -idx` and `idx -= idx & -idx` stall at 0.',
      },
      {
        id: 'q2',
        prompt: 'How do you compute `sum(L..R)` (1-indexed) using a Fenwick Tree?',
        options: ['prefix(R) - prefix(L)', 'prefix(R) - prefix(L - 1)', 'prefix(R + 1) - prefix(L)', 'bit[R] - bit[L]'],
        correctIndex: 1,
        explanation: 'Subtracting prefix(L - 1) leaves elements L through R inclusive.',
      },
      {
        id: 'q3',
        prompt: 'Why does Sparse Table RMQ allow overlapping blocks when answering `min(L..R)` in O(1)?',
        options: [
          'min(x, x) = x (idempotence)—counting an overlapping middle element twice does not change the minimum!',
          'It subtracts the overlap',
          'Because N is even',
          'It uses hashing',
        ],
        correctIndex: 0,
        explanation: 'Min, Max, and GCD are idempotent, unlike Sum.',
      },
    ],
  },
  {
    id: 'dsa-20',
    slug: 'skip-lists-bloom-filters',
    moduleId: 'dsa-advanced-ds',
    order: 20,
    title: 'Skip Lists & Bloom Filters',
    subtitle: 'Trade deterministic trees for randomized express lanes and ultra-compact probabilistic membership bits.',
    difficulty: 'Advanced',
    estimatedMinutes: 11,
    simulatorId: 'dsa-probabilistic-ds',
    tags: ['Bloom Filter', 'Skip List', 'Probabilistic', 'Databases'],
    beginnerSummary:
      'A Bloom Filter is a tiny checklist of bit switches: if ANY of your item’s switches is 0, the item is 100% definitely NOT there—saving expensive disk lookups!',
    mentalModel:
      'Bloom Filters trade tiny false-positive probability for massive 10×–100× RAM savings, with ZERO false negatives.',
    everydayAnalogy: {
      title: 'A Club Bouncer’s Tattoo Stamp Check vs. Express Subway Trains',
      story:
        'A Bloom Filter checks if a domain is on a blocklist using a tiny bit array: if any bit is 0, it is 100% safe (no disk lookup!). Skip Lists add express-train levels above a sorted linked list so you skip 16 or 32 stops at a time.',
      mapping: [
        { realWorld: 'At least one required bit is 0', concept: '100% Guaranteed NOT in Set (0 False Negatives)' },
        { realWorld: 'All bits happen to be 1 from others', concept: 'Possible False Positive → Double-check Disk' },
        { realWorld: 'Express subway skipping local stops', concept: 'Skip List Multi-Level Lanes O(log n)' },
      ],
    },
    predictPrompt: {
      question:
        'In a standard Bloom Filter (without deletions), if querying "evil.com" finds a 0 bit, could "evil.com" still secretly be in the database?',
      options: [
        'Yes, ~5% chance',
        'No—0% chance! Inserts only ever set bits to 1, never back to 0',
        'Only if hash collisions occurred',
      ],
      correctIndex: 1,
      reveal: 'Because inserting an item sets ALL of its hashed bits to 1, finding even a single 0 proves it was NEVER inserted!',
    },
    complexity: {
      timeBest: 'O(k) hashes · O(1)',
      timeAvg: 'O(k) Bloom · O(log n) Skip List',
      timeWorst: 'O(k) Bloom',
      space: '~10 bits per item for 1% false-positive rate!',
      scaleExample: '100M URLs in ~120 MB RAM instead of 4+ GB HashSet',
    },
    feynmanPrompt:
      'Why do database engines like RocksDB and Cassandra check a Bloom Filter before reading an SSTable file from disk?',
    glossary: {
      'Bloom Filter': 'Bit-array structure using `k` independent hashes guaranteeing ZERO false negatives while allowing tunable small false positives.',
      'Double Hashing (Kirsch–Mitzenmacher)': 'Generating `k` effective probe positions from just two independent hashes (`h1 + i * h2 mod m`) without degrading false-positive rates.',
      'Counting Bloom Filter': 'Replaces each 1-bit slot with a small counter so deletions decrement safely without breaking colliding items.',
      'Skip List': 'Sorted linked list augmented with randomized geometric express-lane forward pointers giving O(log n) search and range scans.',
    },
    keyTakeaways: [
      'Bloom Filter answers: "Definitely NO" (100% certain) or "Probably YES" (verify on disk).',
      'Cannot delete from a standard Bloom Filter—clearing a 1 to 0 could break another item sharing that bit (use Counting Bloom Filter instead).',
      'Skip Lists power Redis Sorted Sets (`ZSET`) with O(log n) average search and lock-friendly pointer levels without tree rotations.',
    ],
    experiments: [
      {
        id: 'exp-prob-1',
        title: 'Prove Guaranteed Negatives',
        instruction: 'Type an unadded domain like "safe.org" in Test Query.',
        observation: 'At least one probed bit is 0 (rose), proving 100% absence without storing strings.',
      },
      {
        id: 'exp-prob-2',
        title: 'Insert Domains & Watch Bits Fill',
        instruction: 'Add 2–3 new domains and watch the bit array saturate.',
        observation: 'Notice the estimated false-positive rate climbs as more bits flip to 1.',
      },
      {
        id: 'exp-prob-3',
        title: 'Shrink Bit Array to Trigger Collisions',
        instruction: 'Click "Toggle Size (16 → 8 bits)" and test unknown queries.',
        observation: 'Tight bit arrays increase hash overlap and false positives.',
      },
    ],
    sections: [
      {
        id: 'skip-lists-redis',
        title: 'Why Redis Chose Skip Lists Over Red-Black Trees',
        paragraphs: [
          'Skip Lists achieve O(log n) expected search, insert, and range scans simply by flipping a coin (`50%`) to decide how many express-lane levels a node gets—making range queries (`ZRANGE`) trivial and avoiding complex tree rebalancing.',
        ],
        callout: {
          kind: 'formula',
          title: 'Optimal Bloom Filter Bit Budget & Hash Count',
          body: 'Bits per item m/n ≈ 1.44 · log₂(1 / p)   (~9.6 bits/item for 1% false-positive rate with k ≈ 7 hashes)',
        },
      },
      {
        id: 'hyperloglog-cuckoo',
        title: 'Beyond Membership: Cuckoo Filters & HyperLogLog',
        paragraphs: [
          'Need deletions AND tiny false positives? **Cuckoo Filters** store compact fingerprints in 4-slot buckets supporting clean delete and high load factors (~95%). Need **distinct visitor count** (`COUNT(DISTINCT user_id)`) over 1 billion events in `1.5 KB`? **HyperLogLog** tracks leading zero runs of hashed IDs to estimate cardinality within `~2%`!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Minimal Bloom Filter',
        language: 'Pseudocode',
        caption: 'k independent hash positions per key.',
        code: `add(key):\n  for h in hashes(key): bits[h % m] = 1\nmightContain(key):\n  return all(bits[h % m] == 1 for h in hashes(key))`,
      },
      {
        title: 'Minimal Bloom Filter',
        language: 'Python',
        caption: 'Kirsch-Mitzenmacher double hashing combines two independent hashes cleanly.',
        code: `import hashlib, zlib\n\nclass BloomFilter:\n    def __init__(self, m: int = 1024, k: int = 3):\n        self.m, self.k = m, k\n        self.bits = bytearray(m)\n    def _probes(self, s: str):\n        b = s.encode()\n        h1 = zlib.crc32(b)\n        h2 = int.from_bytes(hashlib.blake2s(b, digest_size=4).digest(), 'little') | 1\n        return [(h1 + i * h2) % self.m for i in range(self.k)]\n    def add(self, s: str):\n        for p in self._probes(s): self.bits[p] = 1\n    def might_contain(self, s: str) -> bool:\n        return all(self.bits[p] for p in self._probes(s))`,
      },
      {
        title: 'Minimal Bloom Filter',
        language: 'TypeScript',
        caption: 'Independent FNV-1a + djb2 double hashing with odd step guarantees full ring coverage.',
        code: `function fnv1a(s: string): number {\n  let h = 0x811c9dc5;\n  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);\n  return h >>> 0;\n}\nfunction djb2(s: string): number {\n  let h = 5381;\n  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;\n  return h | 1; // force odd so h2 is coprime to power-of-two m\n}\nexport class BloomFilter {\n  bits: Uint8Array;\n  constructor(public m = 1024, public k = 3) { this.bits = new Uint8Array(m); }\n  private probes(s: string): number[] {\n    const h1 = fnv1a(s), h2 = djb2(s);\n    return Array.from({ length: this.k }, (_, i) => (h1 + i * h2) % this.m);\n  }\n  add(s: string) { for (const p of this.probes(s)) this.bits[p] = 1; }\n  mightContain(s: string) { return this.probes(s).every((p) => this.bits[p] === 1); }\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Bloom Filter',
        pros: '10×–50× smaller than HashSet; O(1) lookup.',
        cons: 'Small false-positive rate; no deletions or iteration.',
        bestFor: 'LSM-Tree SSTable filtering, malicious URL checks, cache-penetration guards.',
      },
      {
        approach: 'HashSet',
        pros: '100% exact membership + supports delete/iterate.',
        cons: 'Stores every full key string in RAM.',
        bestFor: 'When false positives are unacceptable and keys fit in RAM.',
      },
    ],
    productionCases: [
      {
        company: 'Google Chrome',
        system: 'Safe Browsing',
        detail: 'Ships compact Bloom-like prefix filters locally so browsers only call Google servers on potential phishing matches.',
      },
      {
        company: 'Redis',
        system: 'Sorted Sets (ZSET)',
        detail: 'Pairs a HashMap with a multi-level Skip List for O(log n) leaderboards and range slices.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Which statement is ALWAYS true of a standard Bloom Filter?',
        options: [
          'Zero false positives',
          'Zero false negatives (if it says NO, the item is guaranteed absent)',
          'Supports O(1) delete',
          'Stores sorted keys',
        ],
        correctIndex: 1,
        explanation: 'Inserts never clear bits, so an absent bit guarantees the item was never added.',
      },
      {
        id: 'q2',
        prompt: 'Why cannot you delete an item from a standard Bloom Filter by flipping its bits to 0?',
        options: [
          'Other inserted items might share those same bit positions and become false negatives',
          'Bits cannot be set to 0 in RAM',
          'It makes hashing slower',
          'It doubles array size',
        ],
        correctIndex: 0,
        explanation: 'A Counting Bloom Filter increments/decrements counters at each position to allow safe deletions.',
      },
      {
        id: 'q3',
        prompt: 'What is the expected search time complexity of a Skip List?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Randomized geometric express lanes halve the distance logarithmically.',
      },
    ],
  },
];
