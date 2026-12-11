import type { ConceptLesson } from '@/types/course';

export const dsaModule7Lessons: ConceptLesson[] = [
  {
    id: 'dsa-25',
    slug: 'recursion-backtracking-trees',
    moduleId: 'dsa-backtracking-greedy',
    order: 25,
    title: 'Recursion & Backtracking Decision Trees',
    subtitle: 'Explore combinatorial choices systematically—choose, recurse, and undo—while pruning dead ends early.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'dsa-backtracking',
    tags: ['Recursion', 'Backtracking', 'N-Queens', 'Subsets', 'Pruning'],
    beginnerSummary:
      'Backtracking is how humans solve a Sudoku or maze: try placing a number, walk forward until stuck, erase your pencil mark (undo), and try the next possibility!',
    mentalModel:
      'Every backtracking algorithm is a DFS over a Decision Tree following 3 steps: Choose → Explore → Unchoose (Undo).',
    everydayAnalogy: {
      title: 'Solving a Sudoku With a Pencil & Eraser',
      story:
        'You write a 4 in pencil, fill two more boxes, and suddenly hit a contradiction. Instead of throwing out the whole book, you erase your last pencil mark and try 7!',
      mapping: [
        { realWorld: 'Writing a candidate with pencil', concept: 'Make Choice (Place Queen / Push)' },
        { realWorld: 'Seeing two 4s in the same row immediately', concept: 'Constraint Pruning (Skip Branch)' },
        { realWorld: 'Erasing the pencil mark when stuck', concept: 'Backtrack / Unchoose (Pop)' },
      ],
    },
    predictPrompt: {
      question:
        'Why is Backtracking vastly faster than Brute Force on N-Queens (e.g., 8×8 board)?',
      options: [
        'It uses dynamic programming',
        'If Queen 1 and Queen 2 collide on Row 1, Pruning skips millions of invalid boards in Rows 2–7 immediately',
        'It only places Queens on white squares',
      ],
      correctIndex: 1,
      reveal: 'Early pruning chops off massive subtrees of the decision tree the moment a conflict appears!',
    },
    complexity: {
      timeBest: 'O(N) (early match / heavy constraint pruning)',
      timeAvg: 'O(2ⁿ) – O(N!) (pruned decision tree)',
      timeWorst: 'O(n · 2ⁿ) Subsets · O(n · N!) Permutations',
      space: 'O(N) recursion stack',
      scaleExample: 'Backtracking N ≤ 15 easily; beyond N ≈ 20 switch to Greedy or DP',
    },
    glossary: {
      'Backtracking': 'Depth-first search over a decision tree that undoes partial choices whenever a branch finishes or hits a constraint.',
      'State Space Tree': 'Conceptual tree where each edge represents a decision and each leaf represents a candidate solution.',
      'Pruning': 'Abandoning an entire subtree early once partial constraints prove no valid solution can exist underneath.',
      'Unchoose Step': 'Restoring mutable state (popping from path or clearing a visited flag) after returning from recursion.',
    },
    feynmanPrompt:
      'Write down the 3-step template (`Choose → Explore → Unchoose`) and explain why the `Unchoose` line is essential.',
    keyTakeaways: [
      'Subsets: each item has 2 choices (include or skip) → 2ⁿ leaves.',
      'Permutations: pick any unused item for the next slot → N! leaves.',
      'Always copy mutable arrays (`[...path]`) when saving a solution to `results`, otherwise later pops erase it!',
    ],
    experiments: [
      {
        id: 'exp-btk-1',
        title: 'Observe Constraint Pruning',
        instruction: 'Step through 4×4 N-Queens until you see a red ✕ conflict.',
        observation: 'Attacked columns and diagonals are rejected immediately without recursing further.',
      },
      {
        id: 'exp-btk-2',
        title: 'Trigger a Backtrack Undo',
        instruction: 'Step until the Backtracks counter increments above 0.',
        observation: 'When row 2 has no safe squares, Queen on row 1 is erased and moved right.',
      },
      {
        id: 'exp-btk-3',
        title: 'Solve 4×4 and 5×5 Boards',
        instruction: 'Play to completion on 4×4, then switch to 5×5 or 6×6.',
        observation: 'Watch how a valid arrangement emerges systematically.',
      },
    ],
    sections: [
      {
        id: 'subsets-vs-perms',
        title: 'Subsets vs. Combinations vs. Permutations',
        paragraphs: [
          'Use a `startIndex` parameter for Subsets and Combinations so you never pick earlier elements again (avoiding `[1,2]` and `[2,1]` duplicates). Use a `used[]` boolean array for Permutations where order matters.',
        ],
      },
      {
        id: 'pruning-and-duplicate-skipping',
        title: 'Pruning & Duplicate Skipping Patterns',
        paragraphs: [
          'Sorting the input first turns duplicate-handling into a one-line guard: `if (i > start && nums[i] === nums[i - 1]) continue` for combinations, or `if (i > 0 && nums[i] === nums[i - 1] && !used[i - 1]) continue` for permutations.',
          'Aggressive constraint pruning—such as stopping immediately when `remaining < candidates[i]` on sorted inputs—cuts real execution time by orders of magnitude while preserving correctness.',
        ],
        callout: {
          kind: 'insight',
          title: 'Choose → Explore → Unchoose Invariant',
          body: 'Whatever state you mutate before the recursive call (`path.push`, `used[i] = true`, `board[r][c] = "#"`) must be symmetrically reverted immediately after the call returns.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Backtracking Subsets Template',
        language: 'Pseudocode',
        caption: 'Choose, recurse, undo.',
        code: `backtrack(idx, path):\n  result.push(copy(path))\n  for i = idx to n - 1:\n    path.push(nums[i])          // Choose\n    backtrack(i + 1, path)      // Explore\n    path.pop()                  // Unchoose`,
      },
      {
        title: 'Backtracking Subsets Template',
        language: 'Python',
        caption: 'Always append `path[:]` copy.',
        code: `def subsets(nums: list[int]) -> list[list[int]]:\n    res = []\n    def dfs(start: int, path: list[int]):\n        res.append(path[:])\n        for i in range(start, len(nums)):\n            path.append(nums[i])\n            dfs(i + 1, path)\n            path.pop()\n    dfs(0, [])\n    return res`,
      },
      {
        title: 'Backtracking Subsets Template',
        language: 'TypeScript',
        caption: 'Clean O(n · 2^n) generator.',
        code: `export function subsets(nums: number[]): number[][] {\n  const res: number[][] = [];\n  const path: number[] = [];\n  function dfs(start: number) {\n    res.push([...path]);\n    for (let i = start; i < nums.length; i++) {\n      path.push(nums[i]);\n      dfs(i + 1);\n      path.pop();\n    }\n  }\n  dfs(0);\n  return res;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Backtracking',
        pros: 'Finds ALL valid combinations/paths; O(N) stack memory.',
        cons: 'Exponential time when pruning cannot shrink the tree.',
        bestFor: 'Constraint puzzles (Sudoku, N-Queens), subsets, regex, word search.',
      },
      {
        approach: 'Dynamic Programming',
        pros: 'Turns exponential overlapping subproblems into polynomial time.',
        cons: 'Typically solves counts/optima rather than enumerating every combo.',
        bestFor: 'Optimization with overlapping subproblems.',
      },
    ],
    productionCases: [
      {
        company: 'Constraint Solvers (OR-Tools / Z3)',
        system: 'DPLL / CDCL SAT Solvers',
        detail: 'Combines backtracking search with smart clause pruning to verify hardware chips and schedule airlines.',
      },
      {
        company: 'Compilers / Prolog',
        system: 'Type Inference & Unification',
        detail: 'Searches candidate trait/overload resolutions via backtracking.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why must you push `[...path]` (a shallow copy) instead of `path` directly when recording a solution?',
        options: [
          'It is faster',
          'Because `path` is mutated in-place; later `pop()` calls would leave `results` full of empty arrays!',
          'TypeScript requires it',
          'To sort the array',
        ],
        correctIndex: 1,
        explanation: 'All references to the same mutable array would reflect subsequent pops.',
      },
      {
        id: 'q2',
        prompt: 'How many total subsets does a set of N distinct items have?',
        options: ['N²', '2ⁿ', 'N!', 'N log N'],
        correctIndex: 1,
        explanation: 'Each of the N items is either included or excluded (2 × 2 × ... × 2).',
      },
      {
        id: 'q3',
        prompt: 'What is the maximum recursion depth of N-Queens on an 8×8 board?',
        options: ['64', '8', '40,320', '16'],
        correctIndex: 1,
        explanation: 'Each recursion frame handles one row, so depth never exceeds N = 8.',
      },
    ],
  },
  {
    id: 'dsa-26',
    slug: 'greedy-intervals-huffman',
    moduleId: 'dsa-backtracking-greedy',
    order: 26,
    title: 'Greedy Algorithms: Intervals & Huffman Coding',
    subtitle: 'When making the locally best choice right now guarantees the exact global optimum.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'dsa-greedy-huffman',
    tags: ['Greedy', 'Intervals', 'Huffman Coding', 'Compression'],
    beginnerSummary:
      'A Greedy algorithm takes the best-looking option right now without ever looking back. For scheduling meetings, always pick the meeting that ENDS earliest so your calendar stays free!',
    mentalModel:
      'Greedy works ONLY when the problem has the Greedy Choice Property (exchange argument proves swapping never helps); otherwise use DP.',
    everydayAnalogy: {
      title: 'Packing Meetings Into One Conference Room & Morse Code',
      story:
        'To fit the MOST meetings into one conference room today, don’t pick the shortest meeting or earliest starting one—pick the one that FREES UP THE ROOM EARLIEST! And in Morse Code, common letters like `E` get a tiny dot (`.`) while rare `Z` gets `--..`—that’s Huffman Coding!',
      mapping: [
        { realWorld: 'Picking the meeting that ends earliest', concept: 'Interval Scheduling (Sort by end)' },
        { realWorld: 'Short 1-bit code for frequent letter E', concept: 'Huffman Prefix-Free Tree' },
        { realWorld: 'No codeword is a prefix of another', concept: 'Unambiguous Decoding' },
      ],
    },
    predictPrompt: {
      question:
        'Suppose you have 3 meetings: [0..10], [1..3], [4..6]. What does "Pick Earliest Start Time" choose?',
      options: [
        '2 meetings ([1..3], [4..6])',
        'Only 1 meeting ([0..10]), wasting the whole day!',
        'All 3 meetings',
      ],
      correctIndex: 1,
      reveal: 'Sorting by start time picks [0..10] and blocks everything else! Sorting by END time picks [1..3] then [4..6] = optimal 2 meetings.',
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n) sorting / heap',
      timeWorst: 'O(n log n)',
      space: 'O(n)',
      scaleExample: 'Huffman Coding compresses typical English text by ~40–50% losslessly',
    },
    glossary: {
      'Greedy Choice Property': 'A globally optimal solution can be constructed by making a locally optimal choice at each step without backtracking.',
      'Exchange Argument': 'Proof technique showing any optimal solution can be swapped step-by-step into the greedy solution without hurting its score.',
      'Interval Scheduling': 'Sorting intervals by earliest finish time to maximize the number of non-overlapping tasks.',
      'Counterexample Test': 'Constructing a tiny adversarial input (like coins [1, 3, 4] for target 6) to disprove a false greedy hunch fast.',
    },
    feynmanPrompt:
      'Give one example where Greedy works (e.g. US coins [1,5,10,25]) and one where Greedy FAILS (e.g. coins [1,3,4] for target 6).',
    keyTakeaways: [
      'Interval Scheduling (max non-overlapping): sort by `end` ascending. Merge Intervals: sort by `start` ascending.',
      'Huffman Coding builds a tree bottom-up with a Min-Heap, merging the two lowest-frequency nodes repeatedly.',
      'Always test a counterexample before trusting Greedy—when Greedy fails (0/1 Knapsack, arbitrary Coin Change), switch to DP!',
    ],
    experiments: [
      {
        id: 'exp-grdy-1',
        title: 'Inspect Earliest-Finish Timeline',
        instruction: 'Click "Inspect Choice" and look at the emerald bars in the timeline.',
        observation: 'Every chosen bar is the earliest-ending compatible interval.',
      },
      {
        id: 'exp-grdy-2',
        title: 'See Huffman Frequency Compression',
        instruction: 'Edit the Huffman input string (e.g. "AAAAABBC") and watch bit lengths shift.',
        observation: 'High-frequency "A" gets a 1-bit code ("0" or "1") while rare characters get longer codes.',
      },
      {
        id: 'exp-grdy-3',
        title: 'Measure Bits Saved',
        instruction: 'Check the "Space Saved" telemetry card as you make one letter dominant.',
        observation: 'Skewed frequencies achieve huge compression ratios vs fixed-width encoding.',
      },
    ],
    sections: [
      {
        id: 'when-greedy-fails',
        title: 'How to Know When Greedy Fails',
        paragraphs: [
          'Consider coins [1, 3, 4] and target 6. Greedy grabs 4 first, leaving 2 → 4+1+1 = 3 coins. Optimal is 3+3 = 2 coins! Whenever a local choice locks you out of a better combination, you need Dynamic Programming.',
        ],
      },
      {
        id: 'exchange-arguments-greedy-check',
        title: 'Proving Greedy Choices Safe via Exchange Arguments',
        paragraphs: [
          'Before coding a greedy solution, test your rule on small adversarial inputs (3–4 elements). If the greedy pick breaks on `[1, 3, 4]`, pivot immediately to DP instead of patching heuristics.',
          'When greedy does hold—such as Activity Selection sorted by earliest end time or Jump Game tracking farthest reach—an exchange argument shows any optimal plan can swap its first step for the greedy choice with zero loss.',
        ],
        callout: {
          kind: 'insight',
          title: 'Two-Minute Greedy Sanity Check',
          body: 'Ask: "Can taking the locally best item right now ever block a globally better pair later?" If yes (as in 0/1 Knapsack), greedy is unsafe.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Max Non-Overlapping Intervals',
        language: 'Pseudocode',
        caption: 'Sort by end time ascending.',
        code: `sort intervals by end ascending\ncount = 0, lastEnd = -infinity\nfor (start, end) in intervals:\n  if start >= lastEnd:\n    count++; lastEnd = end`,
      },
      {
        title: 'Max Non-Overlapping Intervals',
        language: 'Python',
        caption: 'O(n log n) time, O(1) extra space.',
        code: `def max_activities(intervals: list[tuple[int, int]]) -> int:\n    intervals.sort(key=lambda x: x[1])\n    count, last_end = 0, float('-inf')\n    for s, e in intervals:\n        if s >= last_end:\n            count += 1\n            last_end = e\n    return count`,
      },
      {
        title: 'Max Non-Overlapping Intervals',
        language: 'TypeScript',
        caption: 'Clean greedy interval selector.',
        code: `export function maxActivities(intervals: [number, number][]): number {\n  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);\n  let count = 0, lastEnd = -Infinity;\n  for (const [s, e] of sorted) {\n    if (s >= lastEnd) { count++; lastEnd = e; }\n  }\n  return count;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Greedy Algorithm',
        pros: 'Fast O(n log n) or O(n); minimal memory; simple loops.',
        cons: 'Only optimal for problems satisfying the Greedy Choice Property.',
        bestFor: 'Intervals, MST, Dijkstra, Huffman, Jump Game.',
      },
      {
        approach: 'Dynamic Programming',
        pros: 'Guaranteed optimal even when choices interact across subproblems.',
        cons: 'Higher time/space (often O(n·W) or O(n²)).',
        bestFor: '0/1 Knapsack, general Coin Change, Edit Distance.',
      },
    ],
    productionCases: [
      {
        company: 'ZIP / GZIP / HTTP2',
        system: 'DEFLATE & HPACK Compression',
        detail: 'Uses Huffman trees to compress web payloads and HTTP headers by 30%–70%.',
      },
      {
        company: 'JPEG / MP3',
        system: 'Entropy Coding Stage',
        detail: 'Final encoding step packs quantized frequency coefficients using Huffman bit tables.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'In Interval Scheduling (max non-overlapping meetings), what must you sort by?',
        options: ['Start time', 'Duration (end - start)', 'End time ascending', 'Meeting title'],
        correctIndex: 2,
        explanation: 'Sorting by end time leaves the maximum remaining timeline available for subsequent meetings.',
      },
      {
        id: 'q2',
        prompt: 'Why are Huffman codes called "prefix-free"?',
        options: [
          'They have no prefixes',
          'No character’s bit code is the starting prefix of another character’s code—so you can decode a bit stream unambiguously without separators',
          'All codes have the same length',
          'They start with 0',
        ],
        correctIndex: 1,
        explanation: 'Characters sit only at leaves of the Huffman binary tree, never at internal nodes.',
      },
      {
        id: 'q3',
        prompt: 'Which problem CANNOT be solved optimally in general by Greedy?',
        options: ['Fractional Knapsack', '0/1 Knapsack', 'Huffman Coding', 'Kruskal MST'],
        correctIndex: 1,
        explanation: 'When items cannot be split (0/1), greedy value-per-kg can leave wasted gap space; DP is required.',
      },
    ],
  },
];
