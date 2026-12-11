import type { ConceptLesson } from '@/types/course';

export const dsaModule2Lessons: ConceptLesson[] = [
  {
    id: 'dsa-04',
    slug: 'arrays-memory-dynamic-resizing',
    moduleId: 'dsa-linear',
    order: 4,
    title: 'Arrays, Contiguous Memory & Dynamic Resizing',
    subtitle: 'Why array[i] is instant O(1) pointer math—and why inserting at index 0 is expensive.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'dsa-arrays-memory',
    tags: ['Arrays', 'Memory', 'Cache Locality', 'Amortized O(1)'],
    beginnerSummary:
      'An array stores items side-by-side in consecutive memory lockers. Jumping straight to locker #4 is instant math, but squeezing a new item into locker #1 means shifting everyone down.',
    mentalModel:
      'Contiguous layout gives O(1) random access (base + i × size) and CPU cache friendliness at the cost of O(n) middle shifts.',
    everydayAnalogy: {
      title: 'Numbered Movie Theater Seats in One Row',
      story:
        'If friends sit in seats 10, 11, 12, 13, you can walk straight to seat 12 instantly. But if a late friend insists on sitting in seat 10, everyone in seats 10–13 must stand up and scoot one seat right!',
      mapping: [
        { realWorld: 'Consecutive numbered seats', concept: 'Contiguous RAM Addresses' },
        { realWorld: 'Walking directly to seat #3', concept: 'O(1) Random Access' },
        { realWorld: 'Everyone scooting right for a late arrival', concept: 'O(n) Insert Shift' },
        { realWorld: 'Moving to a row twice as wide when full', concept: '2× Dynamic Resizing' },
      ],
    },
    predictPrompt: {
      question: 'You have an array of 1,000,000 integers. Which operation is fastest?',
      options: ['Insert a new number at index 0', 'Read the element at index 742,109', 'Delete index 0'],
      correctIndex: 1,
      reveal: 'Reading index 742,109 takes 1 arithmetic step (base + 742109 × 4 bytes) = O(1), whereas inserting/deleting at index 0 shifts all 1,000,000 items!',
    },
    complexity: {
      timeBest: 'O(1) Read / Append',
      timeAvg: 'O(1) Amortized Append',
      timeWorst: 'O(n) Insert / Delete Mid',
      space: 'O(n)',
      scaleExample: 'Appending 1M items to a doubling dynamic array averages < 2 copies per item',
    },
    feynmanPrompt:
      'Explain why reading arr[999] is O(1) while inserting at arr[0] is O(n).',
    glossary: {
      'Contiguous Memory': 'Storing array items side-by-side at consecutive RAM addresses without gaps.',
      'Random Access (O(1))': 'Jumping directly to any index via arithmetic `baseAddress + index * elementBytes`.',
      'Cache Line Spatial Locality': 'Fetching 64 consecutive bytes into CPU L1 cache automatically on a single element read.',
      'Geometric Resizing': 'Doubling (or 1.5×–2× growing) dynamic array capacity when full to keep average append cost O(1) amortized.',
    },
    keyTakeaways: [
      'Random access address = baseAddress + index × elementBytes → strictly O(1).',
      'Dynamic arrays (Python list, JS Array, C++ vector) double capacity when full for O(1) amortized append.',
      'Arrays outperform linked lists in practice because consecutive bytes fit cleanly in CPU L1 cache lines.',
    ],
    experiments: [
      {
        id: 'exp-arr-1',
        title: 'Trigger an O(n) Rightward Shift',
        instruction: 'Set Insert Index to [0] or [1] and step through the insertion.',
        observation: 'Every element to the right must copy one slot forward before writing.',
      },
      {
        id: 'exp-arr-2',
        title: 'Complete the Contiguous Write',
        instruction: 'Step to the final step to write the new value into the freed slot.',
        observation: 'Memory addresses stay tightly packed (0x1000, 0x1004, 0x1008...).',
      },
      {
        id: 'exp-arr-3',
        title: 'Compare With O(1) Tail Append',
        instruction: 'Switch Insert Index to [5] (End - O(1)).',
        observation: 'Zero shifts are required when appending to the end!',
      },
    ],
    sections: [
      {
        id: 'cache-locality',
        title: 'The Secret Superpower: CPU Cache Locality',
        paragraphs: [
          'When the CPU reads arr[0], it automatically fetches the next 64 bytes (16 integers) into ultra-fast L1 cache (~1 ns). Scanning an array sequentially is often 10×–50× faster than chasing scattered pointers in a linked list.',
        ],
        callout: {
          kind: 'formula',
          title: 'Pointer Offset & Amortized Resize Cost',
          body: 'Address(i) = Base + i × sizeof(T)   |   Total copy work for N appends with 2× doubling < 2N → O(1) amortized!',
        },
      },
      {
        id: 'array-aliasing-in-place',
        title: 'In-Place Array Pitfalls: Shift Direction & Static Capacity',
        paragraphs: [
          'When inserting at `idx` in-place, always shift right-to-left (`i = n-1` down to `idx`) so you never overwrite elements before copying them! Conversely, deleting at `idx` shifts left-to-right (`i = idx` up to `n-2`).',
          'To delete in `O(1)` when element order does not matter (common in game-entity pools and heaps), swap the deleted element with the last element and `pop_back()` (`swap-remove`).',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'In-Place Array Shift Insert',
        language: 'Pseudocode',
        caption: 'Always shift from right to left so you do not overwrite elements.',
        code: `for i = n - 1 down to idx:\n  arr[i + 1] = arr[i]\narr[idx] = newValue`,
      },
      {
        title: 'In-Place Array Shift Insert',
        language: 'Python',
        caption: 'Python lists are dynamic arrays under the hood.',
        code: `arr = [14, 28, 35, 42]\narr.append(56)      # O(1) amortized\narr.insert(1, 99)   # O(n) shifts 28, 35, 42, 56 right`,
      },
      {
        title: 'In-Place Array Shift Insert',
        language: 'TypeScript',
        caption: 'Typed arrays provide raw contiguous byte buffers.',
        code: `const buf = new Int32Array([14, 28, 35, 42]);\nconst x = buf[2]; // O(1): base + 2 * 4 bytes`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Dynamic Array',
        pros: 'O(1) random access and superb CPU cache speed.',
        cons: 'O(n) insert/delete in the middle or front.',
        bestFor: '90% of lists, buffers, and sequential iteration.',
      },
      {
        approach: 'Linked List',
        pros: 'O(1) splice/delete if you already hold the node reference.',
        cons: 'O(n) index lookup and poor cache locality.',
        bestFor: 'LRU caches and intrusive kernel queues.',
      },
    ],
    productionCases: [
      {
        company: 'PostgreSQL / SQLite',
        system: 'Columnar & Page Buffers',
        detail: 'Packs records contiguously in 4KB–8KB pages so CPU cache prefetching accelerates table scans.',
      },
      {
        company: 'NumPy / PyTorch',
        system: 'Strided Tensors',
        detail: 'Stores multi-dimensional tensors in one flat contiguous C-array using index stride math.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'If a 32-bit integer array starts at memory address 0x1000, what is the address of arr[3]?',
        options: ['0x1003', '0x100C (0x1000 + 12)', '0x1016', 'Depends on array length'],
        correctIndex: 1,
        explanation: 'Each 32-bit int takes 4 bytes: 3 × 4 = 12 bytes (0xC in hex).',
      },
      {
        id: 'q2',
        prompt: 'Why do dynamic arrays double capacity (2×) instead of adding +10 slots on resize?',
        options: [
          'Doubling makes average append O(1) amortized instead of O(n)',
          'RAM only allocates powers of 2',
          'Addition is slower than multiplication',
          'To waste memory intentionally',
        ],
        correctIndex: 0,
        explanation: 'Geometric growth ensures total copy work over N appends sums to < 2N, keeping amortized cost O(1).',
      },
      {
        id: 'q3',
        prompt: 'Which operation is O(n) on a standard dynamic array?',
        options: ['arr[500]', 'arr.pop() from the end', 'arr.shift() / removing index 0', 'arr.length'],
        correctIndex: 2,
        explanation: 'Removing index 0 forces every remaining element to shift 1 slot left.',
      },
    ],
  },
  {
    id: 'dsa-05',
    slug: 'two-pointers-partitioning',
    moduleId: 'dsa-linear',
    order: 5,
    title: 'Two Pointers & In-Place Partitioning',
    subtitle: 'Collapse O(n²) nested pair loops into a single O(n), O(1)-space walk.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'dsa-two-pointers',
    tags: ['Two Pointers', 'In-Place', 'Sorted Arrays', 'Partition'],
    beginnerSummary:
      'Instead of checking every possible pair with two slow nested loops, place one finger on the smallest number and one on the largest, and walk them toward each other.',
    mentalModel:
      'Monotonicity lets two pointers discard an entire row or column of candidate pairs with every single comparison.',
    everydayAnalogy: {
      title: 'Two Friends Meeting on a Numbered Street',
      story:
        'Suppose sorted house numbers are [2, 5, 8, 12, 16, 21] and you want two houses adding to 28. Start one friend at 2 and one at 21 (sum 23, too small!). Moving the right friend down only makes it smaller—so the left friend MUST step forward!',
      mapping: [
        { realWorld: 'Friend at smallest house', concept: 'Left Pointer (L)' },
        { realWorld: 'Friend at largest house', concept: 'Right Pointer (R)' },
        { realWorld: 'Sum too small → left friend steps up', concept: 'L++ (Eliminates all pairs with L)' },
        { realWorld: 'Sum too big → right friend steps down', concept: 'R-- (Eliminates all pairs with R)' },
      ],
    },
    predictPrompt: {
      question:
        'In sorted array [2, 5, 8, 12, 16, 21] looking for target 28, L=0 (2) and R=5 (21) sum to 23. Which pointer should move?',
      options: ['Move R left to 16', 'Move L right to 5', 'Move both at once'],
      correctIndex: 1,
      reveal: '23 < 28, so we need a BIGGER sum. Only moving L right can increase the sum!',
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(n)',
      timeWorst: 'O(n)',
      space: 'O(1)',
      scaleExample: '100,000 elements: ~100,000 steps vs 5,000,000,000 for brute force',
    },
    feynmanPrompt:
      'Why is it safe to throw away all remaining pairs involving L when arr[L] + arr[R] < target?',
    glossary: {
      'Two Pointers': 'Technique advancing two integer indices across a sequence in O(n) total moves and O(1) auxiliary space.',
      'Monotonicity': 'Sorted or structured property guaranteeing moving a pointer one way strictly increases or decreases the metric.',
      'In-Place Partitioning': 'Rearranging array items using swaps inside the original array without allocating a copy.',
      'Dutch National Flag': 'Three-pointer (`low, mid, high`) 1-pass O(n) algorithm partitioning three categories (e.g., 0s, 1s, 2s).',
    },
    keyTakeaways: [
      'Opposite-direction pointers work on sorted arrays (Two Sum II, 3Sum, Container With Most Water).',
      'Same-direction fast/slow pointers remove duplicates in-place or partition zeros/ones in O(1) space.',
      'Since L and R together travel at most N steps, total runtime is strictly O(n).',
    ],
    experiments: [
      {
        id: 'exp-tp-1',
        title: 'Watch Pointer Convergence',
        instruction: 'Step through target 28 and watch L and R move inward.',
        observation: 'Each step safely eliminates multiple impossible pairs at once.',
      },
      {
        id: 'exp-tp-2',
        title: 'Hit the Exact Pair',
        instruction: 'Reach the final match step on target 28 or 21.',
        observation: 'Found in O(n) without allocating a HashMap.',
      },
      {
        id: 'exp-tp-3',
        title: 'Verify Miss Termination',
        instruction: 'Click Target "99 (Miss)" and step until termination.',
        observation: 'The loop stops cleanly as soon as L meets R.',
      },
    ],
    sections: [
      {
        id: 'two-pointer-flavors',
        title: 'The 3 Flavors of Two Pointers',
        paragraphs: [
          '1) Opposite ends (L=0, R=n-1): Pair sums, palindromes, trapping rain water.',
          '2) Slow & Fast writer/reader: Remove duplicates in-place where `slow` tracks the end of the clean prefix.',
          '3) 3-way Dutch National Flag (low, mid, high): Sorts 0s, 1s, and 2s in a single pass.',
        ],
        callout: {
          kind: 'insight',
          title: 'How to Spot Opposite-End Two Pointers in 5 Seconds',
          body: 'Sorting + looking for a pair/triplet (`Two Sum II`, `3Sum`, `Container With Most Water`) or checking symmetry from edges inward (`Valid Palindrome`) screams `L = 0, R = n - 1`!',
        },
      },
      {
        id: 'three-sum-dedup',
        title: 'Duplicate Skipping in 3Sum & Partition Boundaries',
        paragraphs: [
          'In **3Sum**, fix `nums[i]` and run Two Pointers `l = i + 1, r = n - 1`—reducing `O(n³)` down to `O(n²)`. Always skip duplicate values for `i` (`if (i > 0 && nums[i] === nums[i-1]) continue`) AND advance `l` past identical values after recording a match so output sets stay unique without a HashSet.',
          'For **Slow/Fast Partitioning**, `slow` marks the boundary *after* the clean region (`nums[0..slow-1]` keeps valid elements), keeping logic clean with zero off-by-one confusion.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Sorted Two-Sum via Two Pointers',
        language: 'Pseudocode',
        caption: 'Requires sorted input; uses zero extra memory.',
        code: `L = 0, R = n - 1\nwhile L < R:\n  s = arr[L] + arr[R]\n  if s == target: return [L, R]\n  if s < target: L++ else: R--`,
      },
      {
        title: 'Sorted Two-Sum via Two Pointers',
        language: 'Python',
        caption: 'Clean O(n) time, O(1) space implementation.',
        code: `def two_sum_sorted(nums: list[int], target: int) -> list[int]:\n    l, r = 0, len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target: return [l, r]\n        if s < target: l += 1\n        else: r -= 1\n    return []`,
      },
      {
        title: 'Sorted Two-Sum via Two Pointers',
        language: 'TypeScript',
        caption: 'Also ideal inside 3Sum after sorting.',
        code: `export function twoSumSorted(nums: number[], target: number): [number, number] | null {\n  let l = 0, r = nums.length - 1;\n  while (l < r) {\n    const s = nums[l] + nums[r];\n    if (s === target) return [l, r];\n    if (s < target) l++; else r--;\n  }\n  return null;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Two Pointers (on sorted)',
        pros: 'O(1) extra space; super cache-friendly.',
        cons: 'Input must be sorted first (O(n log n) if unsorted).',
        bestFor: 'Sorted arrays, 3Sum, palindromes.',
      },
      {
        approach: 'HashMap Lookup',
        pros: 'Works on unsorted arrays in O(n).',
        cons: 'Uses O(n) extra memory.',
        bestFor: 'Unsorted Two Sum.',
      },
    ],
    productionCases: [
      {
        company: 'PostgreSQL',
        system: 'Sort-Merge Join',
        detail: 'Walks two sorted table streams with two pointers to join millions of rows in a single linear pass.',
      },
      {
        company: 'Git / Diff Tools',
        system: 'Merge Conflict Scanners',
        detail: 'Advance file pointers monotonically through sorted hunk offsets.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What precondition is required for opposite-end Two Pointers pair sum to work?',
        options: ['Array has only positive numbers', 'Array is sorted', 'Array length is even', 'Array has no duplicates'],
        correctIndex: 1,
        explanation: 'Sorting guarantees that moving L right increases the sum and moving R left decreases it.',
      },
      {
        id: 'q2',
        prompt: 'What is the extra space complexity of in-place Two Pointers?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
        correctIndex: 2,
        explanation: 'It only stores two integer indices regardless of input size.',
      },
      {
        id: 'q3',
        prompt: 'Why is Two Pointers still O(n) even when nested inside a single loop for slow/fast removal?',
        options: [
          'Both pointers only move forward and never reset to 0',
          'The compiler unrolls it',
          'Because N is small',
          'Fast pointer skips odd indices',
        ],
        correctIndex: 0,
        explanation: 'Total increments of both pointers combined cannot exceed 2N.',
      },
    ],
  },
  {
    id: 'dsa-06',
    slug: 'sliding-window-prefix-sums',
    moduleId: 'dsa-linear',
    order: 6,
    title: 'Sliding Window & Prefix Sums',
    subtitle: 'Track dynamic subarrays and answer instant range-sum queries without recounting from scratch.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-sliding-window',
    tags: ['Sliding Window', 'Substrings', 'Prefix Sum', 'O(n)'],
    beginnerSummary:
      'When sliding a frame across a string, do not recount everything inside the frame each step—just add the new item entering on the right and drop the old item leaving on the left.',
    mentalModel:
      'Sliding Window reuses overlapping work between adjacent subarrays; Prefix Sums turn any range sum into a single subtraction.',
    everydayAnalogy: {
      title: 'Looking Out a Train Window vs. Odometer Mile Markers',
      story:
        'To count people in a 3-car train view as it moves forward one car, you do not recount all 3 cars—you just add the 1 new car entering and subtract the 1 car leaving! And like highway mile markers, Prefix Sums let you compute miles from Exit 12 to Exit 40 by subtracting Marker[40] - Marker[12].',
      mapping: [
        { realWorld: 'Front edge of the train window', concept: 'Right Pointer (Expand)' },
        { realWorld: 'Back edge dropping old items', concept: 'Left Pointer (Shrink)' },
        { realWorld: 'Highway mile marker subtraction', concept: 'prefix[R+1] - prefix[L]' },
      ],
    },
    predictPrompt: {
      question:
        'If a nested loop checks all substrings of a 10,000-char string (O(n²)), how many operations is that compared to a single O(n) Sliding Window pass?',
      options: ['2× slower', '~5,000× slower (50M vs 10k)', 'Same speed'],
      correctIndex: 1,
      reveal: 'O(n²) checks ~50,000,000 substrings while Sliding Window visits each character at most twice (~20,000 steps)!',
    },
    complexity: {
      timeBest: 'O(n)',
      timeAvg: 'O(n)',
      timeWorst: 'O(n)',
      space: 'O(k) charset / O(n) prefix',
      scaleExample: 'Each pointer moves only forward: at most 2N total pointer moves',
    },
    feynmanPrompt:
      'Explain why Sliding Window runs in O(n) even when there is a while-loop shrinking Left inside the for-loop.',
    glossary: {
      'Sliding Window': 'Contiguous `[left..right]` subarray/substring maintained incrementally without recounting from scratch.',
      'Prefix Sum': 'Cumulative array `prefix[i+1] = prefix[i] + arr[i]` answering any range sum `[L..R]` in O(1) via subtraction.',
      'Amortized 2N Traversal': 'Proof that a nested `while` shrinking `left` stays O(n) overall because `left` never moves backward.',
      'At-Most Trick': 'Counting "exactly K distinct" subarrays cleanly via `atMost(K) - atMost(K - 1)`.',
    },
    keyTakeaways: [
      'Fixed-size window: move L and R together (max sum of size K).',
      'Variable-size window: expand R to meet condition, shrink L to restore validity or minimize length.',
      'Prefix Sum array: rangeSum(L, R) = prefix[R + 1] - prefix[L] in O(1) time.',
    ],
    experiments: [
      {
        id: 'exp-sw-1',
        title: 'Trigger a Duplicate Shrink',
        instruction: 'Step forward on "ABCABCBB" until the second "A" forces L to jump.',
        observation: 'Left jumps directly past the previous occurrence in O(1) instead of restarting.',
      },
      {
        id: 'exp-sw-2',
        title: 'Capture Best Unique Window',
        instruction: 'Continue stepping until Best Length reaches 3 ("ABC").',
        observation: 'Every character enters and leaves the window at most once.',
      },
      {
        id: 'exp-sw-3',
        title: 'Test Tricky Input PWWKEW',
        instruction: 'Click the "PWWKEW" preset and scrub through the middle steps.',
        observation: 'Notice how encountering the second W collapses L right past the first W.',
      },
    ],
    sections: [
      {
        id: 'when-to-use-window',
        title: 'How to Spot a Sliding Window Problem Instantly',
        paragraphs: [
          'Whenever a problem asks for the "longest", "shortest", or "count of" a CONTIGUOUS subarray or substring meeting a condition, think Sliding Window or Prefix Sum + HashMap.',
        ],
        callout: {
          kind: 'formula',
          title: 'Prefix Sum Range & Subarray-Equals-K Identity',
          body: 'rangeSum(L, R) = prefix[R + 1] − prefix[L]   |   Subarrays summing to K ending at j = count(prefix[i] == currSum − K)',
        },
      },
      {
        id: 'prefix-hashmap-negatives',
        title: 'Why Negative Numbers Break Sliding Window (And Fix It With Prefix + Map)',
        paragraphs: [
          'Variable Sliding Window relies on **monotonicity**: expanding `right` must only push a metric *toward* breaking, and shrinking `left` must only restore validity. Negative numbers violate that rule (`[-5, 10, -5]`).',
          'Whenever negative numbers appear in "Subarray Sum Equals K", store cumulative sums in a HashMap initialized with `{0: 1}` and check how many prior prefixes equal `currSum - k` in strict `O(n)`!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Longest Unique Substring',
        language: 'Pseudocode',
        caption: 'Tracks last-seen index to jump Left immediately.',
        code: `left = 0, best = 0, seen = {}\nfor right, ch in enumerate(s):\n  if ch in seen and seen[ch] >= left:\n    left = seen[ch] + 1\n  seen[ch] = right\n  best = max(best, right - left + 1)`,
      },
      {
        title: 'Longest Unique Substring',
        language: 'Python',
        caption: 'O(n) time, O(min(n, charset)) space.',
        code: `def length_of_longest_substring(s: str) -> int:\n    seen, left, best = {}, 0, 0\n    for right, ch in enumerate(s):\n        if ch in seen and seen[ch] >= left:\n            left = seen[ch] + 1\n        seen[ch] = right\n        best = max(best, right - left + 1)\n    return best`,
      },
      {
        title: 'Longest Unique Substring',
        language: 'TypeScript',
        caption: 'Map keeps lookup O(1) per character.',
        code: `export function longestUniqueSubstring(s: string): number {\n  const seen = new Map<string, number>();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const prev = seen.get(s[right]);\n    if (prev !== undefined && prev >= left) left = prev + 1;\n    seen.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Sliding Window',
        pros: 'O(n) single pass; O(1) or O(alphabet) memory.',
        cons: 'Requires monotonic window condition (fails if negative numbers break sum monotonicity).',
        bestFor: 'Substrings, positive subarray sums, streaming averages.',
      },
      {
        approach: 'Prefix Sum + HashMap',
        pros: 'Handles negative numbers cleanly in O(n).',
        cons: 'Uses O(n) extra memory for prefix sums.',
        bestFor: 'Subarray Sum Equals K with negatives.',
      },
    ],
    productionCases: [
      {
        company: 'TCP Networking',
        system: 'Congestion Sliding Window',
        detail: 'TCP tracks in-flight unacknowledged packets using a sliding window between sequence pointers.',
      },
      {
        company: 'Kafka / Flink',
        system: 'Tumbling & Sliding Time Windows',
        detail: 'Aggregates real-time metrics over the last 60 seconds by adding incoming events and expiring leaving ones.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Using a prefix sum array where prefix[0] = 0 and prefix[i+1] = prefix[i] + arr[i], how do you compute sum(L..R)?',
        options: ['prefix[R] - prefix[L]', 'prefix[R + 1] - prefix[L]', 'prefix[R] + prefix[L]', 'prefix[R - L]'],
        correctIndex: 1,
        explanation: 'prefix[R + 1] includes elements 0..R, and subtracting prefix[L] removes elements 0..L-1.',
      },
      {
        id: 'q2',
        prompt: 'Why must Sliding Window check `seen[ch] >= left` before jumping Left?',
        options: [
          'To avoid jumping Left backward to a stale character already outside the window',
          'To handle uppercase letters',
          'To sort the string',
          'It is optional',
        ],
        correctIndex: 0,
        explanation: 'Characters seen before `left` are no longer inside the active window.',
      },
      {
        id: 'q3',
        prompt: 'When does standard two-pointer Sliding Window fail on Subarray Sum = K?',
        options: ['When K is even', 'When the array contains negative numbers', 'When N > 1000', 'When sorted'],
        correctIndex: 1,
        explanation: 'Negative numbers mean expanding right can decrease the sum and shrinking left can increase it, breaking monotonicity.',
      },
    ],
  },
  {
    id: 'dsa-07',
    slug: 'linked-lists-pointer-rewiring',
    moduleId: 'dsa-linear',
    order: 7,
    title: 'Linked Lists & Pointer Rewiring',
    subtitle: 'Chain nodes anywhere in memory via next pointers—reverse in-place and detect cycles.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-linked-list',
    tags: ['Linked List', 'Pointers', 'Cycle Detection', 'In-Place'],
    beginnerSummary:
      'Instead of sitting in one unbroken theater row, linked list nodes sit anywhere in memory, each holding a treasure-hunt clue pointing to the next node.',
    mentalModel:
      'To reverse or splice a linked list without losing nodes, always save `curr.next` BEFORE changing where `curr.next` points.',
    everydayAnalogy: {
      title: 'A Scavenger Hunt Where Each Clue Names the Next Stop',
      story:
        'Each node is an envelope containing a value plus the address of the next envelope. To insert a new stop in the middle, you do not move any buildings—you just rewrite two addresses!',
      mapping: [
        { realWorld: 'Envelope with data + next address', concept: 'ListNode (val, next)' },
        { realWorld: 'Rewriting address arrows backward', concept: 'In-Place Reversal' },
        { realWorld: 'Two runners on a circular track (1× vs 2×)', concept: 'Floyd’s Tortoise & Hare' },
      ],
    },
    predictPrompt: {
      question:
        'In-place linked list reversal updates `curr.next = prev`. What happens if you forget to save `next = curr.next` first?',
      options: [
        'Nothing, it works fine',
        'You permanently lose access to the rest of the list!',
        'It reverses twice as fast',
      ],
      correctIndex: 1,
      reveal: 'Once `curr.next` points backward to `prev`, there is no reference left pointing forward to the remaining nodes!',
    },
    complexity: {
      timeBest: 'O(1) Head Insert/Delete',
      timeAvg: 'O(n) Search / Reverse',
      timeWorst: 'O(n) Search',
      space: 'O(1) extra',
      scaleExample: 'Reversing 1,000,000 nodes in-place uses only 3 pointer variables',
    },
    feynmanPrompt:
      'Why does Floyd’s Tortoise (1×) and Hare (2×) guarantee they will meet if there is a cycle?',
    glossary: {
      'ListNode': 'Heap-allocated record holding `val` plus a reference pointer (`next`, and optionally `prev`) to adjacent nodes.',
      'Dummy Head (Sentinel)': 'Artificial node placed before `head` so inserts/deletes at the front share identical code to middle nodes.',
      'Floyd’s Cycle Detection': 'Slow (1-step) and fast (2-step) pointers catching cycle collisions in O(n) time and O(1) space.',
      'Pointer Rewiring': 'Flipping `curr.next` references in-place after backing up `next = curr.next` to reverse or merge lists.',
    },
    keyTakeaways: [
      'Always use a `dummy` head node when building or modifying lists—it eliminates head-null edge cases.',
      'Reversing takes 3 pointers (`prev`, `curr`, `next`) in O(n) time and O(1) space.',
      'Slow (1 step) and Fast (2 steps) pointers find middle nodes and cycles in a single pass.',
    ],
    experiments: [
      {
        id: 'exp-ll-1',
        title: 'Watch Arrow Rewiring',
        instruction: 'Step forward twice and watch the arrows flip from → to ←.',
        observation: 'Only one pointer flips per step; no new nodes are allocated.',
      },
      {
        id: 'exp-ll-2',
        title: 'Complete In-Place Reversal',
        instruction: 'Step until curr reaches null.',
        observation: 'prev becomes the new head pointing cleanly through the reversed chain.',
      },
      {
        id: 'exp-ll-3',
        title: 'Append Node & Re-Trace',
        instruction: 'Click "+ Append Node" and run reversal again.',
        observation: 'Memory stays strictly O(1) extra pointers regardless of list length.',
      },
    ],
    sections: [
      {
        id: 'doubly-linked-lru',
        title: 'Doubly Linked Lists & O(1) LRU Caches',
        paragraphs: [
          'Adding a `prev` pointer makes a Doubly Linked List. Pairing a HashMap (key → node) with a Doubly Linked List lets an LRU Cache promote, insert, and evict items in strictly O(1) time.',
        ],
        callout: {
          kind: 'warning',
          title: 'Null-Check `fast && fast.next` Every Step',
          body: 'Advancing `fast = fast.next.next` throws a null-dereference exception if `fast.next` is `null`—always guard loop conditions with `while (fast && fast.next)`.',
        },
      },
      {
        id: 'floyd-cycle-entry-math',
        title: 'Finding the Exact Start of a Linked List Cycle',
        paragraphs: [
          'Once Floyd’s Tortoise and Hare collide inside the cycle, reset one pointer back to `head` and step BOTH pointers forward by `1` node at a time: the exact node where they meet next is mathematically guaranteed to be the cycle entrance!',
          'That holds because distance from `head` to cycle entry (`a`) equals remaining cycle wrap distance (`c`) modulo loop length.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'In-Place Linked List Reversal',
        language: 'Pseudocode',
        caption: 'The classic 3-pointer dance.',
        code: `prev = null, curr = head\nwhile curr != null:\n  next = curr.next\n  curr.next = prev\n  prev = curr; curr = next\nreturn prev`,
      },
      {
        title: 'In-Place Linked List Reversal',
        language: 'Python',
        caption: 'Tuple unpacking makes pointer swaps super clean.',
        code: `def reverse_list(head):\n    prev, curr = None, head\n    while curr:\n        nxt = curr.next\n        curr.next = prev\n        prev, curr = curr, nxt\n    return prev`,
      },
      {
        title: 'In-Place Linked List Reversal',
        language: 'TypeScript',
        caption: 'Strict null-safe reversal.',
        code: `export function reverseList<T>(head: ListNode<T> | null): ListNode<T> | null {\n  let prev: ListNode<T> | null = null;\n  let curr = head;\n  while (curr) {\n    const next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Singly Linked List',
        pros: '1 pointer overhead; O(1) prepend.',
        cons: 'Cannot delete a node in O(1) without knowing its predecessor.',
        bestFor: 'Stacks, hash bucket chains, functional persistent lists.',
      },
      {
        approach: 'Doubly Linked List',
        pros: 'O(1) removal given any node reference.',
        cons: '2 pointers per node + more edge cases when splicing.',
        bestFor: 'LRU Cache, browser history, undo/redo lists.',
      },
    ],
    productionCases: [
      {
        company: 'Redis',
        system: 'LRU Eviction & Quicklist',
        detail: 'Uses doubly linked nodes and compact listpacks to track eviction order in O(1).',
      },
      {
        company: 'Linux Kernel',
        system: 'Intrusive list_head',
        detail: 'Embeds next/prev pointers directly inside task_struct structs to manage process runqueues with zero extra allocations.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the time complexity to access the k-th element of a singly linked list?',
        options: ['O(1)', 'O(log k)', 'O(k)', 'O(k²)'],
        correctIndex: 2,
        explanation: 'You must follow next pointers starting from head one node at a time.',
      },
      {
        id: 'q2',
        prompt: 'Why does a dummy head node simplify linked list algorithms?',
        options: [
          'It doubles speed',
          'It avoids special-casing an empty list or changing head',
          'It prevents cycles',
          'It sorts nodes automatically',
        ],
        correctIndex: 1,
        explanation: 'Every real node—including the first one—then has a non-null predecessor.',
      },
      {
        id: 'q3',
        prompt: 'In Floyd’s cycle detection, when fast reaches null, what do you know?',
        options: ['There is a cycle', 'There is NO cycle', 'List is empty', 'Slow is at head'],
        correctIndex: 1,
        explanation: 'Any finite acyclic list ends at null.',
      },
    ],
  },
  {
    id: 'dsa-08',
    slug: 'stacks-queues-monotonic',
    moduleId: 'dsa-linear',
    order: 8,
    title: 'Stacks, Queues, Deques & Monotonic Stack',
    subtitle: 'Master LIFO, FIFO, circular buffers, and the monotonic stack pattern for next-greater problems.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-stacks-queues',
    tags: ['Stack', 'Queue', 'LIFO', 'FIFO', 'Monotonic Stack'],
    beginnerSummary:
      'A Stack is a stack of cafeteria plates (last plate on, first plate off). A Queue is a coffee shop line (first person in, first person served).',
    mentalModel:
      'Stacks remember unfinished nested work (recursion, brackets, undo); Queues preserve fair arrival order (BFS, task scheduling).',
    everydayAnalogy: {
      title: 'Cafeteria Plate Stack vs. Coffee Shop Line',
      story:
        'When you open `({[`, each opener goes onto a plate stack. A closing `]` can ONLY match the topmost plate! Meanwhile, a Queue serves people in exact arrival order.',
      mapping: [
        { realWorld: 'Spring-loaded stack of cafeteria plates', concept: 'LIFO Stack (Push / Pop)' },
        { realWorld: 'Coffee shop checkout line', concept: 'FIFO Queue (Enqueue / Dequeue)' },
        { realWorld: 'Waiting for a taller building to block your view', concept: 'Monotonic Stack' },
      ],
    },
    predictPrompt: {
      question: 'You push A, then B, then C onto a Stack, pop once, then push D. What is on top?',
      options: ['A', 'C', 'D'],
      correctIndex: 2,
      reveal: 'Pop removes C (leaving A, B). Pushing D places D right on top!',
    },
    complexity: {
      timeBest: 'O(1) Push / Pop / Peek',
      timeAvg: 'O(1)',
      timeWorst: 'O(1) amortized',
      space: 'O(n)',
      scaleExample: 'Monotonic stack solves Next Greater Element for 100,000 items in 1 pass',
    },
    feynmanPrompt:
      'Explain why balanced brackets like "([)]" fail even though counts of ( and [ match.',
    glossary: {
      'LIFO Stack': 'Last-In First-Out container (`push`, `pop`, `peek`) powering expression parsing, undo, and iterative DFS.',
      'FIFO Queue': 'First-In First-Out buffer implemented via ring array or linked deque for BFS and fair scheduling.',
      'Deque (Double-Ended Queue)': 'Container supporting O(1) push and pop at BOTH front and back ends—essential for Sliding Window Maximum.',
      'Monotonic Stack': 'Stack maintaining sorted order by popping dominated elements upon push, answering next-greater queries in O(n).',
    },
    keyTakeaways: [
      'Stack = LIFO (DFS, expression parsing, function call stack, undo history).',
      'Queue = FIFO (BFS, print jobs, message queues); implement with circular ring buffer or linked list for O(1) dequeue.',
      'Monotonic Stack keeps elements sorted inside the stack to answer "next greater/smaller" in O(n) total.',
    ],
    experiments: [
      {
        id: 'exp-sq-1',
        title: 'Watch Stack Grow & Collapse',
        instruction: 'Step through "{[()]}" and watch the LIFO stack column.',
        observation: 'Depth peaks at 3, then each closing bracket pops its exact mirror.',
      },
      {
        id: 'exp-sq-2',
        title: 'Catch an Order Mismatch',
        instruction: 'Select "({[)]}" and step to index 3.',
        observation: 'Counts match, but the stack top is "[" while ")" arrived—caught immediately!',
      },
      {
        id: 'exp-sq-3',
        title: 'Verify Valid Nesting',
        instruction: 'Click "({[)]}" then compare with "((()))".',
        observation: 'Valid expressions always end with an empty stack.',
      },
    ],
    sections: [
      {
        id: 'monotonic-pattern',
        title: 'Level-Up Pattern: Monotonic Stack',
        paragraphs: [
          'Suppose you want the next warmer day for every temperature in [73, 74, 75, 71, 69, 72]. Keep a stack of waiting indices in decreasing order: when 72 arrives, pop 69 and 71—both just found their next warmer day in O(n) total!',
        ],
        callout: {
          kind: 'insight',
          title: 'Two-Stack Queue & Monotonic Deque Tricks',
          body: 'Using a Monotonic **Deque** (`pushBack` + pop smaller back + pop expired front `i - k`) solves Sliding Window Maximum in pure `O(n)` instead of `O(n log k)` heap overhead!',
        },
      },
      {
        id: 'monotonic-histogram',
        title: 'Classic Hard Interview Upgrade: Largest Rectangle in Histogram',
        paragraphs: [
          'Whenever you scan bars left-to-right maintaining an **increasing Monotonic Stack**, any bar shorter than the stack top forces `top` to pop: the popped height’s maximum extendable width spans cleanly from the *new* stack top `(left boundary)` to the current index `i (right boundary)`.',
          'Adding a sentinel `0` height at the end flushes every remaining bar in the same clean O(n) pass!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Balanced Brackets & Monotonic Stack',
        language: 'Pseudocode',
        caption: 'LIFO check ensures innermost brackets close first.',
        code: `stack = []\nfor ch in expr:\n  if ch in "([{": stack.push(ch)\n  else if stack.empty() or stack.pop() != pair[ch]: return false\nreturn stack.empty()`,
      },
      {
        title: 'Balanced Brackets & Monotonic Stack',
        language: 'Python',
        caption: 'Uses Python list as O(1) stack.',
        code: `def is_valid(s: str) -> bool:\n    pairs = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return not stack`,
      },
      {
        title: 'Balanced Brackets & Monotonic Stack',
        language: 'TypeScript',
        caption: 'Clean O(n) validator.',
        code: `export function isValidBrackets(s: string): boolean {\n  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };\n  const stack: string[] = [];\n  for (const ch of s) {\n    if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else stack.push(ch);\n  }\n  return stack.length === 0;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Circular Ring-Buffer Queue',
        pros: 'O(1) enqueue/dequeue in contiguous cache-friendly array.',
        cons: 'Fixed max size unless resized.',
        bestFor: 'High-throughput network/audio buffers.',
      },
      {
        approach: 'Array.shift() Queue (Naive)',
        pros: 'Short syntax in JS/Python.',
        cons: 'O(n) per dequeue—turns O(n) BFS into O(n²)!',
        bestFor: 'Tiny lists only; use `collections.deque` or index head instead.',
      },
    ],
    productionCases: [
      {
        company: 'JavaScript / Python',
        system: 'Runtime Call Stack & Event Loop Queue',
        detail: 'Uses a LIFO call stack for active functions and a FIFO task queue for async callbacks.',
      },
      {
        company: 'Linux Kernel',
        system: 'kfifo Ring Buffer',
        detail: 'Lock-free single-producer single-consumer FIFO circular queue for device drivers.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why should you avoid `array.shift()` (removing index 0) when implementing a BFS Queue?',
        options: [
          'It throws an error on empty arrays',
          'Shifting all items left makes each dequeue O(n)',
          'It reverses the array',
          'It uses recursion',
        ],
        correctIndex: 1,
        explanation: 'A circular buffer or doubly-linked deque gives true O(1) dequeue.',
      },
      {
        id: 'q2',
        prompt: 'Which data structure powers recursive function calls and browser "Back" history?',
        options: ['Queue', 'Min-Heap', 'Stack', 'Trie'],
        correctIndex: 2,
        explanation: 'Most recent call or visited page is returned first (LIFO).',
      },
      {
        id: 'q3',
        prompt: 'What is the total time complexity of finding Next Greater Element for N items using a Monotonic Stack?',
        options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'],
        correctIndex: 2,
        explanation: 'Every element is pushed onto the stack once and popped at most once (2N ops).',
      },
    ],
  },
];
