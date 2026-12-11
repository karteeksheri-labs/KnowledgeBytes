import type { ConceptLesson } from '@/types/course';

export const dsaModule8Lessons: ConceptLesson[] = [
  {
    id: 'dsa-27',
    slug: 'dynamic-programming-memo-tabulation',
    moduleId: 'dsa-dp',
    order: 27,
    title: '1D Dynamic Programming: Brute Force → Memoization → Tabulation',
    subtitle: 'Stop recalculating identical subproblems—turn O(2ⁿ) recursion trees into O(n) tables.',
    difficulty: 'Intermediate',
    estimatedMinutes: 13,
    simulatorId: 'dsa-dp-foundations',
    tags: ['Dynamic Programming', 'Memoization', 'Tabulation', 'Coin Change'],
    beginnerSummary:
      'If someone asks "What is 1+1+1+1+1?" you count to 5. If they immediately add "+1", you do NOT recount from 1—you remember "5" and say "6"! That remembering is Dynamic Programming.',
    mentalModel:
      'DP = Recursion + Caching (Top-Down Memoization), or filling a small table from base cases upward (Bottom-Up Tabulation).',
    everydayAnalogy: {
      title: 'Writing Answers on Sticky Notes vs. Climbing Stairs',
      story:
        'Naive recursion asks "How many ways to reach stair 5?" and recalculates stair 3 twice, stair 2 three times, stair 1 five times! Sticky-noting `ways(3)` the first time means every later caller just reads the sticky note in O(1)!',
      mapping: [
        { realWorld: 'Recalculating stair 3 over and over', concept: 'Overlapping Subproblems O(2ⁿ)' },
        { realWorld: 'Writing solved answers on sticky notes', concept: 'Top-Down Memoization' },
        { realWorld: 'Solving stair 1, then 2, then 3 up to N', concept: 'Bottom-Up Tabulation (dp[])' },
      ],
    },
    predictPrompt: {
      question:
        'To compute Climbing Stairs(11) naively (`ways(n-1) + ways(n-2)`), there are 287 function calls. How many calls does DP need?',
      options: ['144 calls', 'Just 12 subproblems (0..11)!', 'Still 287 calls'],
      correctIndex: 1,
      reveal: 'There are only 12 distinct numbers from 0 to 11! Caching turns 287 (or 2,000,000,000 for N=45) into just N+1 steps!',
    },
    complexity: {
      timeBest: 'O(n) / O(n · coins)',
      timeAvg: 'O(n · coins)',
      timeWorst: 'O(n · coins)',
      space: 'O(n) table (often reducible to O(1))',
      scaleExample: 'Stairs(50): Naive = ~40 BILLION calls (minutes) vs DP = 51 loops (< 1 µs)',
    },
    glossary: {
      'Overlapping Subproblems': 'Property where naive recursion repeatedly solves the exact same subproblem inputs.',
      'Optimal Substructure': 'Property where an optimal global solution can be built directly from optimal solutions to smaller subproblems.',
      'Memoization': 'Top-down recursion paired with a cache storing computed results keyed by state parameters.',
      'Tabulation': 'Bottom-up iterative computation filling a DP table in dependency order to eliminate call-stack overhead.',
    },
    feynmanPrompt:
      'Explain the 3 ingredients you write to design ANY DP solution (State, Recurrence Transition, Base Case).',
    keyTakeaways: [
      'Two requirements for DP: (1) Overlapping Subproblems and (2) Optimal Substructure.',
      'Framework: 1) Define `dp[i]` in plain English. 2) Write transition `dp[i] = ...`. 3) Set base case `dp[0]`. 4) Pick loop order.',
      'Coin Change shows why DP beats Greedy: `dp[a] = min(dp[a], dp[a - coin] + 1)` tests all coins safely.',
    ],
    experiments: [
      {
        id: 'exp-dp1-1',
        title: 'Observe Exponential Naive Blowup',
        instruction: 'Drag the Climbing Stairs N slider from 3 up to 11.',
        observation: 'Naive calls explode exponentially while DP subproblems grow by just +1 each step!',
      },
      {
        id: 'exp-dp1-2',
        title: 'Watch Bottom-Up Coin Dependencies',
        instruction: 'Step through Coin Change dp[0..11] and watch green source cells light up.',
        observation: 'Each dp[a] only reads already-finished cells to its left.',
      },
      {
        id: 'exp-dp1-3',
        title: 'Verify Exact Minimum Coins',
        instruction: 'Step to the end of amount 11, then test target 13.',
        observation: 'dp[11] = 3 coins (5 + 5 + 1) built systematically from base dp[0] = 0.',
      },
    ],
    sections: [
      {
        id: 'memo-vs-tab',
        title: 'Top-Down Memoization vs. Bottom-Up Tabulation',
        paragraphs: [
          'Memoization is effortless to write from a recursive brute force—just add a `@cache` / `memo` map! Tabulation eliminates recursion stack overhead and makes rolling-array O(1) space optimization easy (like keeping only `prev1, prev2` for Climbing Stairs).',
        ],
      },
      {
        id: 'state-design-and-space-compression',
        title: 'State Design & Space Compression',
        paragraphs: [
          'The hardest step in dynamic programming is naming every piece of history your decision still depends on. For House Robber, only `i` matters; for Best Time to Buy & Sell Stock with Cooldown, state expands to `(day, holding, cooldown)`.',
          'Once a 1D recurrence only reads `dp[i - 1]` and `dp[i - 2]`, replace the entire array with two scalar variables—keeping O(n) time while collapsing memory from O(n) to O(1).',
        ],
        callout: {
          kind: 'insight',
          title: 'Top-Down vs. Bottom-Up Checklist',
          body: 'Start with a recurrence on paper (`dp[i] = min/max/sum(...)`), verify base cases on `i = 0` and `i = 1`, then compress dimensions if each step depends only on a constant window.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Coin Change (Bottom-Up DP)',
        language: 'Pseudocode',
        caption: 'Build minimum coins from 0 up to amount.',
        code: `dp = array(amount + 1, Infinity); dp[0] = 0\nfor a = 1 to amount:\n  for coin in coins:\n    if a - coin >= 0: dp[a] = min(dp[a], dp[a - coin] + 1)\nreturn dp[amount]`,
      },
      {
        title: 'Coin Change (Bottom-Up DP)',
        language: 'Python',
        caption: 'O(amount × len(coins)) time, O(amount) space.',
        code: `def coin_change(coins: list[int], amount: int) -> int:\n    dp = [amount + 1] * (amount + 1)\n    dp[0] = 0\n    for a in range(1, amount + 1):\n        for c in coins:\n            if a - c >= 0:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return -1 if dp[amount] > amount else dp[amount]`,
      },
      {
        title: 'Coin Change (Bottom-Up DP)',
        language: 'TypeScript',
        caption: 'Iterative table avoids call stack limits.',
        code: `export function coinChange(coins: number[], amount: number): number {\n  const dp = new Array<number>(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++) {\n    for (const c of coins) {\n      if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Top-Down Memoization',
        pros: 'Only computes reachable states; natural recursive intuition.',
        cons: 'Uses recursion stack space; slightly slower function call overhead.',
        bestFor: 'Trees/DAGs or sparse state spaces.',
      },
      {
        approach: 'Bottom-Up Tabulation',
        pros: 'No stack overflow; easy to compress space (e.g., 2 rows → 1 row).',
        cons: 'Computes all states in loop order even if unreachable.',
        bestFor: '1D/2D grids, Knapsack, production speed.',
      },
    ],
    productionCases: [
      {
        company: 'TeX / LaTeX / Browser Layout',
        system: 'Knuth-Plass Line Breaking',
        detail: 'Uses 1D Dynamic Programming to choose optimal line breaks across whole paragraphs instead of greedy word wrapping.',
      },
      {
        company: 'Speech Recognition (ASR)',
        system: 'Viterbi Decoding',
        detail: 'Finds the most likely spoken word sequence across audio frames via 1D/2D DP.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What are the two core properties a problem needs for Dynamic Programming to apply?',
        options: [
          'Sorted array and positive weights',
          'Overlapping Subproblems and Optimal Substructure',
          'Cycles and recursion',
          'Hashing and randomization',
        ],
        correctIndex: 1,
        explanation: 'Subproblems repeat (so caching helps) and optimal answers build from optimal smaller answers.',
      },
      {
        id: 'q2',
        prompt: 'In Climbing Stairs (`dp[i] = dp[i-1] + dp[i-2]`), how much extra space do we actually need?',
        options: ['O(n²)', 'O(n)', 'O(1) — just 2 variables (`prev1`, `prev2`)', 'O(log n)'],
        correctIndex: 2,
        explanation: 'Since `dp[i]` only depends on the last two states, we can discard everything older!',
      },
      {
        id: 'q3',
        prompt: 'Why is `dp[0] = 0` critical in Bottom-Up Coin Change?',
        options: [
          'It marks 0 coins needed for amount 0, seeding `dp[c] = dp[0] + 1 = 1` for every single coin',
          'To skip negative numbers',
          'Because arrays start at 0',
          'It is optional',
        ],
        correctIndex: 0,
        explanation: 'Without `dp[0] = 0`, every state would stay at Infinity!',
      },
    ],
  },
  {
    id: 'dsa-28',
    slug: 'dp-knapsack-lcs-edit-distance',
    moduleId: 'dsa-dp',
    order: 28,
    title: 'Classic 2D DP: 0/1 Knapsack, LCS & Edit Distance',
    subtitle: 'Master the 2D state grid powering git diff, spellcheckers, DNA alignment, and resource packing.',
    difficulty: 'Advanced',
    estimatedMinutes: 14,
    simulatorId: 'dsa-dp-classic',
    tags: ['2D DP', '0/1 Knapsack', 'LCS', 'Edit Distance', 'Levenshtein'],
    beginnerSummary:
      'When your decision depends on TWO changing variables—like (item index, remaining bag weight) or (prefix of word A, prefix of word B)—a 2D spreadsheet grid tracks every combination cleanly!',
    mentalModel:
      'Every 2D DP cell `dp[i][j]` combines at most 3 immediate neighbors: top `(i-1, j)`, left `(i, j-1)`, and diagonal `(i-1, j-1)`.',
    everydayAnalogy: {
      title: 'Packing a Carry-On Bag & Grading Word Similarity',
      story:
        'Packing a 5kg carry-on: for each item, ask "Is my bag happier WITHOUT this item (`dp[i-1][w]`) or WITH this item (`value + dp[i-1][w - weight]`)?" That exact yes/no choice fills the entire 2D table!',
      mapping: [
        { realWorld: 'Skipping the current item', concept: 'dp[i - 1][w] (Cell Directly Above)' },
        { realWorld: 'Packing the item into remaining space', concept: 'val + dp[i - 1][w - wt]' },
        { realWorld: 'Two characters match in Git Diff / DNA', concept: '1 + dp[i - 1][j - 1] (Diagonal)' },
      ],
    },
    predictPrompt: {
      question:
        'In 0/1 Knapsack, you can compress the 2D table into a 1D array `dp[w]`. Why must you loop capacity `w` BACKWARD from `C` down to `weight`?',
      options: [
        'To avoid using the same item twice in one row (which would turn 0/1 Knapsack into Unbounded Knapsack!)',
        'Because JS loops run faster backward',
        'To sort weights descending',
      ],
      correctIndex: 0,
      reveal: 'Looping backward reads `dp[w - weight]` from the PREVIOUS row before overwriting it; looping forward lets an item build on itself multiple times!',
    },
    complexity: {
      timeBest: 'O(m · n)',
      timeAvg: 'O(m · n) / O(n · W)',
      timeWorst: 'O(m · n) / O(n · W)',
      space: 'O(m · n) or O(min(m,n)) compressed',
      scaleExample: 'Git diff & Levenshtein Edit Distance both rely on 2D string DP',
    },
    glossary: {
      '2D DP Table': 'Matrix `dp[i][j]` capturing the optimal answer over prefixes of two sequences or item-index vs. remaining capacity.',
      '0/1 Knapsack': 'Classic choice DP where each item is taken at most once: `max(skip, val + dp[i-1][w - wt])`.',
      'Edit Distance': 'Minimum insertions, deletions, and substitutions to transform string A into string B via Levenshtein recurrence.',
      'Path Reconstruction': 'Walking backward from `dp[m][n]` along winning transitions to recover exact chosen items or alignment edits.',
    },
    feynmanPrompt:
      'Compare the 3 neighbor transitions in Edit Distance (Insert, Delete, Substitute) in plain English.',
    keyTakeaways: [
      '0/1 Knapsack: `dp[i][w] = max(skip: dp[i-1][w], take: val + dp[i-1][w-wt])`.',
      'LCS: if `a[i-1] == b[j-1]` take `1 + dp[i-1][j-1]`, else `max(dp[i-1][j], dp[i][j-1])`.',
      'Edit Distance (Levenshtein): if chars differ, `1 + min(delete: dp[i-1][j], insert: dp[i][j-1], replace: dp[i-1][j-1])`.',
    ],
    experiments: [
      {
        id: 'exp-dp2-1',
        title: 'Vary 0/1 Knapsack Bag Capacity',
        instruction: 'Drag the Capacity slider from 2kg to 8kg and watch packed items change.',
        observation: 'Notice how the optimal combination shifts non-greedily as capacity opens up.',
      },
      {
        id: 'exp-dp2-2',
        title: 'Compute Longest Common Subsequence',
        instruction: 'Switch to "LCS" and test "STONE" vs "LONGEST".',
        observation: 'Diagonal matches accumulate to extract "ONE" (length 3).',
      },
      {
        id: 'exp-dp2-3',
        title: 'Measure Edit Distance',
        instruction: 'Switch to "Edit Distance" and compare two words.',
        observation: 'Bottom-right emerald cell gives exact minimum edits to transform A into B.',
      },
    ],
    sections: [
      {
        id: 'reconstructing-path',
        title: 'Reconstructing the Actual Items or Diff Path',
        paragraphs: [
          'The bottom-right corner gives the optimal VALUE. To recover WHICH items were packed (or WHICH characters matched), simply walk backward from `dp[n][W]`: if `dp[i][w] !== dp[i-1][w]`, item `i` was taken, so subtract `weight[i]` and step up!',
        ],
      },
      {
        id: 'rolling-array-and-loop-direction',
        title: '1D Rolling-Array Compression & Iteration Direction',
        paragraphs: [
          'Because row `i` in LCS, Edit Distance, or 0/1 Knapsack only reads row `i - 1`, you can compress an O(m·n) table to O(n) space using one 1D array (saving up to 99% of RAM on large inputs).',
          'Watch the inner loop direction carefully! In **0/1 Knapsack** you MUST iterate capacity `w` backward (`W` down to `wt[i]`) so each item is used once; in **Unbounded Knapsack / Coin Change**, iterating forward intentionally lets an item build on itself.',
        ],
        callout: {
          kind: 'warning',
          title: 'Forward vs. Backward 1D Loop',
          body: 'Backward capacity loop = at most 1 copy per item (0/1 Knapsack). Forward capacity loop = unlimited copies per item (Coin Change / Unbounded Knapsack).',
        },
      },
    ],
    codeBlueprints: [
      {
        title: '0/1 Knapsack & Edit Distance',
        language: 'Pseudocode',
        caption: 'Both follow clean 2D recurrence grids.',
        code: `// 0/1 Knapsack (1D space-optimized)\ndp = array(W + 1, 0)\nfor (wt, val) in items:\n  for w = W down to wt:\n    dp[w] = max(dp[w], dp[w - wt] + val)`,
      },
      {
        title: '0/1 Knapsack & Edit Distance',
        language: 'Python',
        caption: 'Edit Distance (Levenshtein) in 10 lines.',
        code: `def min_distance(a: str, b: str) -> int:\n    m, n = len(a), len(b)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(m + 1): dp[i][0] = i\n    for j in range(n + 1): dp[0][j] = j\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1]\n            else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])\n    return dp[m][n]`,
      },
      {
        title: '0/1 Knapsack & Edit Distance',
        language: 'TypeScript',
        caption: '1D space-compressed 0/1 Knapsack.',
        code: `export function knapsack01(weights: number[], values: number[], W: number): number {\n  const dp = new Array<number>(W + 1).fill(0);\n  for (let i = 0; i < weights.length; i++) {\n    for (let w = W; w >= weights[i]; w--) {\n      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);\n    }\n  }\n  return dp[W];\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Full 2D DP Table',
        pros: 'Allows backtracking/reconstructing the exact chosen items or diff.',
        cons: 'Uses O(m · n) memory.',
        bestFor: 'Git diffs, DNA alignments, path reconstruction.',
      },
      {
        approach: '1D Rolling-Row DP',
        pros: 'Cuts space to O(min(m, n)) while keeping identical time.',
        cons: 'Only returns the optimal numeric score, not the full item trace.',
        bestFor: 'Huge strings or tight RAM budgets.',
      },
    ],
    productionCases: [
      {
        company: 'Git / GitHub',
        system: 'Myers Diff & LCS',
        detail: 'Computes minimal line-by-line code diffs using LCS-inspired dynamic programming.',
      },
      {
        company: 'Search Engines & Spellcheckers',
        system: 'Fuzzy Typo Tolerance',
        detail: 'Uses Levenshtein Edit Distance (plus BK-Trees / Levenshtein Automata) to suggest "Did you mean...?".',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'In Edit Distance, if `a[i-1] === b[j-1]`, what is `dp[i][j]`?',
        options: ['1 + dp[i-1][j-1]', 'dp[i-1][j-1] (0 extra cost!)', 'dp[i-1][j] + 1', '0'],
        correctIndex: 1,
        explanation: 'Matching characters require zero edits, so you inherit the diagonal cost directly.',
      },
      {
        id: 'q2',
        prompt: 'What is the time complexity of 0/1 Knapsack with N items and capacity W?',
        options: ['O(N)', 'O(N log W)', 'O(N × W) (pseudo-polynomial)', 'O(2^N)'],
        correctIndex: 2,
        explanation: 'Filling an N × W grid takes O(N × W) operations.',
      },
      {
        id: 'q3',
        prompt: 'In LCS of `"ABCDE"` and `"ACE"`, what is the length of the Longest Common Subsequence?',
        options: ['1', '2', '3 ("ACE")', '5'],
        correctIndex: 2,
        explanation: 'Subsequences need not be contiguous, only in relative order: A, C, E.',
      },
    ],
  },
];
