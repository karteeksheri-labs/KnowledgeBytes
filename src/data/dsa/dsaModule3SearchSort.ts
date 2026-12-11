import type { ConceptLesson } from '@/types/course';

export const dsaModule3Lessons: ConceptLesson[] = [
  {
    id: 'dsa-09',
    slug: 'hash-tables-collision-resolution',
    moduleId: 'dsa-search-sort',
    order: 9,
    title: 'Hash Tables & Collision Resolution',
    subtitle: 'Achieve O(1) average lookup by turning keys into array slots—and handle collisions gracefully.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-hash-table',
    tags: ['HashMap', 'Hash Function', 'Collisions', 'Load Factor'],
    beginnerSummary:
      'A Hash Table converts any word (like "alice") into a slot number via a math formula, letting you jump straight to that slot in O(1) without searching!',
    mentalModel:
      'Hash(key) % buckets turns arbitrary keys into O(1) array indices; keeping Load Factor α < 0.75 keeps collisions rare.',
    everydayAnalogy: {
      title: 'A Coat Check With Numbered Hooks',
      story:
        'Instead of searching 1,000 coats, a coat check hashes your name ("alice" → Hook #3) and hangs your coat there. If two people hash to Hook #3 (collision), you either hang a mini-chain of coats on Hook #3 (Chaining) or walk to the next empty hook (Linear Probing).',
      mapping: [
        { realWorld: 'Turning "alice" into Hook #3', concept: 'hash(key) % numBuckets' },
        { realWorld: 'Two coats wanting Hook #3', concept: 'Hash Collision' },
        { realWorld: 'Hanging a linked mini-rack on Hook #3', concept: 'Separate Chaining' },
        { realWorld: 'Walking to Hook #4, #5 until empty', concept: 'Linear Probing' },
      ],
    },
    predictPrompt: {
      question:
        'With 7 buckets and 6 keys, what happens when Load Factor approaches 1.0 (every bucket nearly full) in Linear Probing?',
      options: [
        'Lookups stay 1 step fast',
        'Keys cluster together and probes stretch toward O(n)',
        'The hash function stops working',
      ],
      correctIndex: 1,
      reveal: 'High load factors cause primary clustering! Production hash maps double capacity and rehash once α > 0.75.',
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(1)',
      timeWorst: 'O(n) on heavy collisions',
      space: 'O(n)',
      scaleExample: 'Dict/Map lookup in 1,000,000 keys takes ~1–2 hops on average',
    },
    feynmanPrompt:
      'Explain the difference between Separate Chaining and Linear Probing when two keys land in the same bucket.',
    glossary: {
      'Load Factor (α)': 'Ratio `items / buckets`; rehashing around `α ≈ 0.75` preserves O(1) expected probe length.',
      'Separate Chaining': 'Storing a linked list or short array per bucket to resolve hash collisions.',
      'Open Addressing': 'Placing colliding entries directly into other array slots via Linear Probing, Robin Hood, or SwissTable.',
      'HashDoS Resistance': 'Randomizing hash seeds (SipHash/AES) per process so attackers cannot craft deliberate Bucket #0 collisions.',
    },
    keyTakeaways: [
      'A good hash function is deterministic and spreads similar keys uniformly across buckets.',
      'Load Factor α = items / buckets. Resizing & rehashing at α ≈ 0.75 preserves O(1) average lookup.',
      'Hash Tables have no sorted order—use a TreeMap/BST if you need range queries or sorted keys.',
    ],
    experiments: [
      {
        id: 'exp-ht-1',
        title: 'Observe a Bucket Collision',
        instruction: 'Step through inserting the 6 keys in Separate Chaining mode.',
        observation: 'When two keys land on the same bucket, they form a short chain.',
      },
      {
        id: 'exp-ht-2',
        title: 'Switch to Linear Probing',
        instruction: 'Toggle to Linear Probing and step through the insertions.',
        observation: 'Colliding keys probe forward into the next empty slot instead of chaining.',
      },
      {
        id: 'exp-ht-3',
        title: 'Insert a Custom Key',
        instruction: 'Type a key (like "grace") and click Insert Key.',
        observation: 'Watch Load Factor α rise toward 1.0 as buckets fill up.',
      },
    ],
    sections: [
      {
        id: 'hash-dos-security',
        title: 'Why Production Languages Randomize Hash Seeds',
        paragraphs: [
          'If an attacker knows your exact hash function, they can send 10,000 carefully crafted keys that all collide into Bucket #0, degrading your server from O(1) to O(n²). Languages like Python, Rust, and Go use randomized SipHash/AES seeds per process to stop HashDoS attacks.',
        ],
        callout: {
          kind: 'warning',
          title: 'Tombstones in Open Addressing Deletes',
          body: 'Deleting an item in Linear Probing cannot simply clear the slot to `EMPTY`, or probes searching past it would stop early! Mark deleted slots with a `TOMBSTONE` marker until rehash.',
        },
      },
      {
        id: 'rolling-and-immutable-keys',
        title: 'Key Immutability & Custom Composite Hash Keys',
        paragraphs: [
          'In Java (`hashCode` + `equals`) and Python (`__hash__` + `__eq__`), two equal keys MUST produce identical hashes, and a key inserted into a map must NEVER mutate fields participating in its hash.',
          'For grouping anagrams or coordinates without string concatenation allocations, canonical tuple keys or fixed frequency-tuple keys preserve O(1) expected lookup.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Two-Sum in O(n) with a Hash Map',
        language: 'Pseudocode',
        caption: 'Trades O(n) RAM to achieve single-pass O(n) lookup.',
        code: `seen = HashMap()\nfor i, x in nums:\n  if (target - x) in seen: return [seen[target - x], i]\n  seen[x] = i`,
      },
      {
        title: 'Two-Sum in O(n) with a Hash Map',
        language: 'Python',
        caption: 'dict gives O(1) amortized membership and insertion.',
        code: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            return [seen[need], i]\n        seen[x] = i\n    return []`,
      },
      {
        title: 'Two-Sum in O(n) with a Hash Map',
        language: 'TypeScript',
        caption: 'Prefer Map over plain objects for arbitrary keys.',
        code: `export function twoSum(nums: number[], target: number): [number, number] | null {\n  const seen = new Map<number, number>();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need)!, i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Separate Chaining',
        pros: 'Gracefully handles α > 1; easy deletion.',
        cons: 'Pointer chasing per linked node hurts CPU cache.',
        bestFor: 'General-purpose HashMaps (Java HashMap).',
      },
      {
        approach: 'Open Addressing (Robin Hood / SwissTable)',
        pros: 'Contiguous array layout → blazing cache hits.',
        cons: 'Requires tombstones on delete and strict α < 0.75.',
        bestFor: 'High-speed engines (Rust HashMap, Abseil, Python dict).',
      },
    ],
    productionCases: [
      {
        company: 'Google Abseil',
        system: 'SwissTable',
        detail: 'Uses 16-byte SIMD control groups to probe 16 hash metadata slots in a single CPU instruction.',
      },
      {
        company: 'Python 3.7+',
        system: 'Compact Dict',
        detail: 'Separates sparse index table from dense entry table, saving ~25% RAM while preserving insertion order.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is a Hash Table NOT ideal when you need all keys between "cat" and "dog" in alphabetical order?',
        options: [
          'Hash functions scramble key order across random buckets',
          'Strings cannot be hashed',
          'Hash Tables only store numbers',
          'Because load factor is 0',
        ],
        correctIndex: 0,
        explanation: 'Hashing destroys ordering to spread keys uniformly; use a BST or B-Tree for range scans.',
      },
      {
        id: 'q2',
        prompt: 'What triggers a Hash Table to double capacity and rehash?',
        options: ['First collision', 'Load factor α exceeding threshold (~0.75)', 'Every 5 lookups', 'Deleting 1 key'],
        correctIndex: 1,
        explanation: 'Keeping α below ~0.75 keeps expected probe/chain lengths close to 1.',
      },
      {
        id: 'q3',
        prompt: 'Why must hash keys be immutable (like strings/tuples, not mutable lists)?',
        options: [
          'Mutable objects are too big',
          'If a key changes after insertion, its new hash points to the wrong bucket and it becomes lost',
          'Mutable keys are slower to print',
          'Hardware restriction',
        ],
        correctIndex: 1,
        explanation: 'Lookup computes hash(key) again; if the key mutated, it will probe a different bucket!',
      },
    ],
  },
  {
    id: 'dsa-10',
    slug: 'binary-search-divide-conquer',
    moduleId: 'dsa-search-sort',
    order: 10,
    title: 'Binary Search & Search on Answer Space',
    subtitle: 'Cut sorted search spaces in half every step—and apply the same trick to optimization problems.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-binary-search',
    tags: ['Binary Search', 'Divide & Conquer', 'O(log n)', 'Monotonic'],
    beginnerSummary:
      'If you guess 50 in a 1–100 guessing game and hear "Too high", you instantly eliminate 50 through 100 in a single guess!',
    mentalModel:
      'Any monotonic yes/no predicate (false, false, ..., true, true) can be solved in O(log n) with Binary Search.',
    everydayAnalogy: {
      title: 'The 1-to-1,000 Number Guessing Game',
      story:
        'If a friend thinks of a number from 1 to 1,000, guessing 1, 2, 3 takes up to 1,000 tries. Guessing the exact midpoint (500 → 250 → 125...) ALWAYS wins in at most 10 tries!',
      mapping: [
        { realWorld: 'Smallest possible number', concept: 'low Pointer' },
        { realWorld: 'Largest possible number', concept: 'high Pointer' },
        { realWorld: 'Always guessing halfway', concept: 'mid = low + (high - low) / 2' },
        { realWorld: 'Throwing away 500 wrong numbers at once', concept: 'O(log n) Halving' },
      ],
    },
    predictPrompt: {
      question:
        'How many comparisons AT MOST does Binary Search take to find any name in a sorted phonebook of 1,000,000,000 (1 billion) people?',
      options: ['500,000,000 comparisons', '1,000 comparisons', '30 comparisons'],
      correctIndex: 2,
      reveal: 'Because 2³⁰ = 1,073,741,824! Just 30 midpoint checks narrow down 1 billion items to 1.',
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(log n)',
      timeWorst: 'O(log n)',
      space: 'O(1) iterative',
      scaleExample: '1 billion sorted items → max 30 steps',
    },
    feynmanPrompt:
      'Explain why Binary Search works on "What is the minimum truck capacity to ship packages in D days?" even without a sorted array.',
    glossary: {
      'Binary Search': 'Halving a sorted or monotonic search interval repeatedly in O(log n) steps.',
      'Loop Invariant': 'Truth condition (e.g., target if present lies inside `[low, high]`) preserved across every iteration to prevent infinite loops.',
      'Lower Bound': 'First index `i` where `arr[i] >= target` (leftmost match or insertion point).',
      'Binary Search on Answer': 'Applying binary search over candidate answers `[minPossible..maxPossible]` when feasibility `isOk(x)` flips monotonically from false to true.',
    },
    keyTakeaways: [
      'Avoid integer overflow with `mid = low + Math.floor((high - low) / 2)`.',
      'Always define loop invariant clearly (`low <= high` for exact match vs `low < high` for boundary/lower_bound).',
      'Binary Search on Answer: if capacity C works, any capacity > C also works (monotonic!).',
    ],
    experiments: [
      {
        id: 'exp-bs-1',
        title: 'Watch Half the Array Dim Out',
        instruction: 'Step forward twice on target 58.',
        observation: 'Half the boxes fade out at every single step.',
      },
      {
        id: 'exp-bs-2',
        title: 'Click Any Value to Race',
        instruction: 'Click any box (like 7 or 80) and play to completion.',
        observation: 'It never takes more than 5 comparisons on 16 items.',
      },
      {
        id: 'exp-bs-3',
        title: 'Test a Missing Element',
        instruction: 'Click "Test Missing Value (50)" and step to the end.',
        observation: 'low crosses past high, proving 50 cannot exist anywhere in the array.',
      },
    ],
    sections: [
      {
        id: 'binary-search-bounds',
        title: 'Finding First True / Lower Bound',
        paragraphs: [
          'In interviews and production code, you often want the FIRST index ≥ target (even with duplicates). When `arr[mid] >= target`, record `ans = mid` and keep searching left (`high = mid - 1`) to see if an earlier match exists.',
        ],
        callout: {
          kind: 'warning',
          title: 'Beware the `low < high` + `low = mid` Infinite Loop!',
          body: 'When bisecting for the LAST true position with 2 elements (`low = 4, high = 5`), `Math.floor((4 + 5) / 2) = 4`! Setting `low = mid` repeats `(4, 5)` forever—use upper midpoint `mid = low + ((high - low + 1) >> 1)` or save `ans = mid; low = mid + 1`.',
        },
      },
      {
        id: 'search-on-answer-pattern',
        title: 'Template for Binary Search on Answer Space',
        paragraphs: [
          'Classic examples—Koko Eating Bananas, Ship Packages Within D Days, Split Array Largest Sum—share one fingerprint: "find the minimum X such that a greedy linear check `feasible(X)` returns `true`".',
          'Set `[lo, hi]` cleanly (`minSpeed..maxElement` or `maxWeight..totalSum`), check `feasible(mid)` in `O(n)`, and narrow in `O(log Range)` for `O(n log Range)` total time!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Classic Iterative Binary Search',
        language: 'Pseudocode',
        caption: 'O(1) space and zero recursion overhead.',
        code: `low = 0, high = n - 1\nwhile low <= high:\n  mid = low + (high - low) // 2\n  if arr[mid] == target: return mid\n  if arr[mid] < target: low = mid + 1\n  else: high = mid - 1\nreturn -1`,
      },
      {
        title: 'Classic Iterative Binary Search',
        language: 'Python',
        caption: 'Python also provides `bisect.bisect_left` in stdlib.',
        code: `def binary_search(nums: list[int], target: int) -> int:\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = low + (high - low) // 2\n        if nums[mid] == target: return mid\n        if nums[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1`,
      },
      {
        title: 'Classic Iterative Binary Search',
        language: 'TypeScript',
        caption: 'Safe midpoint prevents 32-bit overflow.',
        code: `export function binarySearch(nums: number[], target: number): number {\n  let low = 0, high = nums.length - 1;\n  while (low <= high) {\n    const mid = low + ((high - low) >> 1);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Binary Search (Sorted Array)',
        pros: 'O(1) memory, O(log n) lookup, cache-friendly.',
        cons: 'Keeping array sorted costs O(n) per insert.',
        bestFor: 'Static or batch-sorted datasets (Git bisect, SSTable indexes).',
      },
      {
        approach: 'Hash Table',
        pros: 'O(1) average lookup and O(1) insert.',
        cons: 'Cannot find range bounds (`>= target`) and uses more RAM.',
        bestFor: 'Exact-key dynamic lookups.',
      },
    ],
    productionCases: [
      {
        company: 'Git',
        system: 'git bisect',
        detail: 'Finds the exact commit that introduced a bug out of 10,000 commits in ~13 builds using binary search.',
      },
      {
        company: 'RocksDB / LevelDB',
        system: 'SSTable Block Index',
        detail: 'Binary-searches sorted sparse fence pointers in memory to jump straight to the right 4KB disk block.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why write `mid = low + (high - low) / 2` instead of `(low + high) / 2`?',
        options: [
          'It is faster',
          'It prevents integer overflow when low + high exceeds MAX_INT',
          'It rounds up instead of down',
          'Required by Python',
        ],
        correctIndex: 1,
        explanation: 'Adding two huge 32-bit indices can overflow into a negative number; subtracting first stays safely in bounds.',
      },
      {
        id: 'q2',
        prompt: 'For N = 64 sorted elements, what is the worst-case number of Binary Search comparisons?',
        options: ['32', '7', '16', '64'],
        correctIndex: 1,
        explanation: 'log₂(64) + 1 = 7 comparisons at most.',
      },
      {
        id: 'q3',
        prompt: 'When does Binary Search work on an UNSORTED array?',
        options: [
          'Never',
          'Whenever you can discard half the array based on a local property (e.g., Find Peak Element)',
          'Only if N is odd',
          'Only with duplicates',
        ],
        correctIndex: 1,
        explanation: 'Peak-finding checks slope direction at mid to guarantee a peak exists on the rising half.',
      },
    ],
  },
  {
    id: 'dsa-11',
    slug: 'comparison-sorting-arena',
    moduleId: 'dsa-search-sort',
    order: 11,
    title: 'Comparison Sorting Visual Arena',
    subtitle: 'See Bubble, Insertion, Merge, Quick, and Heap Sort race across random, nearly sorted, and reversed inputs.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'dsa-sorting-arena',
    tags: ['Merge Sort', 'Quick Sort', 'Insertion Sort', 'Heap Sort'],
    beginnerSummary:
      'Simple sorts compare neighbors one pair at a time (O(n²)), while Merge and Quick Sort split the array in half recursively to finish in O(n log n).',
    mentalModel:
      'Divide-and-conquer sorting cuts total work from N² down to N log N; Insertion Sort still wins on tiny or nearly sorted arrays.',
    everydayAnalogy: {
      title: 'Sorting a Hand of Playing Cards vs. Splitting a Deck With Friends',
      story:
        'When sorting 7 cards in your hand, you pick up one card at a time and slide it into place (Insertion Sort). To sort 10,000 exam papers, you split the pile in half, hand each half to a friend to sort, and zip the two sorted piles together (Merge Sort)!',
      mapping: [
        { realWorld: 'Sliding each new playing card into place', concept: 'Insertion Sort' },
        { realWorld: 'Splitting pile in half & zipping sorted halves', concept: 'Merge Sort O(n log n)' },
        { realWorld: 'Picking a divider & tossing smaller left / bigger right', concept: 'Quick Sort Partition' },
      ],
    },
    predictPrompt: {
      question:
        'Which O(n²) algorithm suddenly becomes blazing O(n) linear time when the array is ALREADY nearly sorted?',
      options: ['Selection Sort', 'Insertion Sort', 'Merge Sort'],
      correctIndex: 1,
      reveal: 'Insertion Sort only shifts elements that are out of order—so on nearly sorted data it barely shifts anything!',
    },
    complexity: {
      timeBest: 'O(n) Insertion / O(n log n) Merge',
      timeAvg: 'O(n log n) Merge / Quick / Heap',
      timeWorst: 'O(n log n) Merge/Heap · O(n²) Quick',
      space: 'O(1) Heap/Insertion · O(n) Merge',
      scaleExample: 'Sorting 1M numbers: ~20M ops (Merge/Quick) vs 500B ops (Bubble)',
    },
    feynmanPrompt:
      'Compare Merge Sort and Quick Sort in 2 sentences: when would you pick each one?',
    glossary: {
      'Stable Sort': 'Sorting algorithm preserving original relative order among keys with equal sort values.',
      'Divide & Conquer': 'Splitting an array recursively (`Merge Sort` / `Quick Sort`) to beat quadratic pairwise comparisons in O(n log n).',
      'Lomuto / Hoare Partition': 'In-place Quick Sort routine grouping elements `< pivot` left and `> pivot` right in O(n).',
      'TimSort / IntroSort': 'Production hybrid sorts pairing Quick/Merge Sort with Insertion Sort on tiny runs (and Heap Sort guard in IntroSort).',
    },
    keyTakeaways: [
      'Insertion Sort is O(n) on nearly sorted data and fastest for tiny arrays (N < 32)—used inside TimSort!',
      'Merge Sort guarantees O(n log n) worst case and is Stable (preserves equal-key order), using O(n) extra RAM.',
      'Quick Sort is in-place O(log n) stack and cache-fastest on average; randomize pivot to avoid O(n²) worst case.',
    ],
    experiments: [
      {
        id: 'exp-sort-1',
        title: 'Observe Pivot Partitioning',
        instruction: 'Select QUICK and step through until a pivot locks into emerald.',
        observation: 'Every element left of the locked pivot is smaller; everything right is larger.',
      },
      {
        id: 'exp-sort-2',
        title: 'Compare Bubble on Reversed Data',
        instruction: 'Switch to BUBBLE + Reversed dataset and play to completion.',
        observation: 'Notice how many comparisons & writes O(n²) wastes compared to Merge/Quick.',
      },
      {
        id: 'exp-sort-3',
        title: 'Compare Merge vs. Quick',
        instruction: 'Switch between MERGE and QUICK on the Random preset.',
        observation: 'Both finish in O(n log n) far fewer steps than Bubble.',
      },
    ],
    sections: [
      {
        id: 'stability-and-timsort',
        title: 'Stability & Why Production Uses Hybrids (TimSort / IntroSort)',
        paragraphs: [
          'A sort is Stable if two equal items (say two emails with the same timestamp) keep their original relative order. Merge Sort and Insertion Sort are stable; standard Quick Sort and Heap Sort are not.',
          'Python and Java use TimSort (Merge + Insertion Sort), while C++ std::sort uses IntroSort (Quick Sort + Heap Sort fallback + Insertion Sort).',
        ],
        callout: {
          kind: 'formula',
          title: 'Comparison Sort Lower Bound',
          body: 'Ω(n log₂ n) comparisons worst case — because log₂(n!) ≈ n log₂(n) − 1.44n binary decisions are needed to identify 1 permutation out of n!',
        },
      },
      {
        id: 'quickselect-kth',
        title: 'QuickSelect: Finding K-th Largest in O(n) Average Time',
        paragraphs: [
          'You do not need to sort all N elements to find the Median or Top-K cutoff! **QuickSelect** runs Quick Sort’s partition step and recurses ONLY into the half containing index `K` (`T(n) = T(n/2) + n = O(n)` expected time!).',
          'Just like Quick Sort, pick a randomized pivot so sorted inputs never degrade QuickSelect into `O(n²)`.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Merge Sort & Quick Sort Partition',
        language: 'Pseudocode',
        caption: 'Divide, sort halves, merge.',
        code: `function mergeSort(arr):\n  if len(arr) <= 1: return arr\n  mid = len(arr) // 2\n  return merge(mergeSort(arr[:mid]), mergeSort(arr[mid:]))`,
      },
      {
        title: 'Merge Sort & Quick Sort Partition',
        language: 'Python',
        caption: 'Readable recursive Merge Sort.',
        code: `def merge_sort(arr: list[int]) -> list[int]:\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    res, i, j = [], 0, 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            res.append(left[i]); i += 1\n        else:\n            res.append(right[j]); j += 1\n    return res + left[i:] + right[j:]`,
      },
      {
        title: 'Merge Sort & Quick Sort Partition',
        language: 'TypeScript',
        caption: 'In-place Quick Sort with Lomuto partition.',
        code: `export function quickSort(arr: number[], l = 0, r = arr.length - 1): void {\n  if (l >= r) return;\n  const pivot = arr[r];\n  let i = l;\n  for (let j = l; j < r; j++) {\n    if (arr[j] < pivot) { [arr[i], arr[j]] = [arr[j], arr[i]]; i++; }\n  }\n  [arr[i], arr[r]] = [arr[r], arr[i]];\n  quickSort(arr, l, i - 1);\n  quickSort(arr, i + 1, r);\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Merge Sort',
        pros: 'Guaranteed O(n log n) worst case; Stable; great for external disk sorting.',
        cons: 'Allocates O(n) temporary array space.',
        bestFor: 'Linked lists, external sorting, stable DB sorts.',
      },
      {
        approach: 'Quick Sort (Randomized)',
        pros: 'In-place O(log n) stack; unbeatable CPU cache locality.',
        cons: 'Unstable; theoretical O(n²) worst case on adversarial pivots.',
        bestFor: 'In-memory primitive arrays.',
      },
    ],
    productionCases: [
      {
        company: 'Python / Java',
        system: 'TimSort',
        detail: 'Detects naturally sorted runs in real-world data and merges them with Insertion Sort + Merge Sort.',
      },
      {
        company: 'C++ STL',
        system: 'IntroSort',
        detail: 'Starts with Quick Sort for speed, switches to Heap Sort if recursion gets too deep (preventing O(n²) attacks).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the theoretical lower bound for ANY comparison-based sorting algorithm in the worst case?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
        correctIndex: 1,
        explanation: 'To distinguish all n! permutations via binary yes/no comparisons requires log₂(n!) = Ω(n log n) comparisons.',
      },
      {
        id: 'q2',
        prompt: 'Which algorithm is guaranteed O(n log n) worst-case AND uses only O(1) extra space?',
        options: ['Merge Sort', 'Quick Sort', 'Heap Sort', 'Counting Sort'],
        correctIndex: 2,
        explanation: 'Heap Sort sorts in-place in O(n log n) worst case (though it is unstable and less cache-friendly than Quick Sort).',
      },
      {
        id: 'q3',
        prompt: 'Why does sorting first often unlock faster algorithms downstream?',
        options: [
          'Sorted data unlocks O(log n) Binary Search and O(n) Two Pointers / duplicate detection',
          'Sorting compresses RAM',
          'CPUs reject unsorted arrays',
          'Sorting removes duplicates automatically',
        ],
        correctIndex: 0,
        explanation: 'Paying O(n log n) once to sort frequently turns O(n²) problems into O(n log n).',
      },
    ],
  },
  {
    id: 'dsa-12',
    slug: 'linear-sorting-counting-radix',
    moduleId: 'dsa-search-sort',
    order: 12,
    title: 'Non-Comparison Sorting: Counting, Radix & Bucket Sort',
    subtitle: 'Break the O(n log n) barrier when keys are bounded integers or fixed-digit numbers.',
    difficulty: 'Intermediate',
    estimatedMinutes: 9,
    simulatorId: 'dsa-linear-sort',
    tags: ['Counting Sort', 'Radix Sort', 'Bucket Sort', 'O(n + k)'],
    beginnerSummary:
      'Instead of comparing cards pairwise, drop each card directly into a labeled bucket—bucket 0, bucket 1, bucket 2—and gather them in order!',
    mentalModel:
      'Comparison sorts cannot beat O(n log n), but exploiting key digits/ranges drops sorting to linear O(n + k).',
    everydayAnalogy: {
      title: 'Sorting Graded Exams Into Score Bins 0–100',
      story:
        'If 500 students scored between 0 and 100, you would never compare two exams 4,500 times! You make 101 stacks labeled 0..100, drop each exam straight onto its score stack, and pick up stacks 0 to 100.',
      mapping: [
        { realWorld: '101 score bins on a table', concept: 'Frequency Array counts[0..k]' },
        { realWorld: 'Dropping each exam onto its bin', concept: 'O(n) Tallying (Zero Comparisons)' },
        { realWorld: 'Sorting by 1s digit, then 10s, then 100s', concept: 'Radix Sort (LSD)' },
      ],
    },
    predictPrompt: {
      question: 'Why can’t you use Counting Sort directly to sort 1,000 random 64-bit numbers?',
      options: [
        'It only works on strings',
        'You would need 2⁶⁴ buckets—more RAM than exists on Earth!',
        '64-bit numbers have no order',
      ],
      correctIndex: 1,
      reveal: 'Counting Sort takes O(n + k) space where k is the value range. Huge k breaks RAM—which is why Radix Sort sorts digit by digit (k = 10 or 256)!',
    },
    complexity: {
      timeBest: 'O(n + k)',
      timeAvg: 'O(n + k) / O(d·(n + b))',
      timeWorst: 'O(n + k)',
      space: 'O(n + k)',
      scaleExample: 'Sorting 1M 32-bit integers via 8-bit Radix Sort takes just 4 linear passes!',
    },
    feynmanPrompt:
      'How does Radix Sort handle huge numbers like 9,842,103 without needing 9 million buckets?',
    glossary: {
      'Counting Sort': 'Non-comparison O(n + k) stable sort tallying frequencies directly across bounded key range `0..k`.',
      'Radix Sort (LSD)': 'Sorting multi-digit integers or fixed-length strings pass-by-pass from least-significant digit upward using a stable sub-sort.',
      'Bucket Sort': 'Scattering uniformly distributed values into range bins, sorting small bins individually, and concatenating.',
      'Base / Radix (b)': 'Number of buckets per Radix pass (e.g., 256 buckets for 1 byte/pass on 32-bit or 64-bit ints).',
    },
    keyTakeaways: [
      'Counting Sort makes ZERO comparisons and runs in O(n + k) when range k is small.',
      'Radix Sort runs stable Counting Sort from least-significant digit to most-significant digit.',
      'Bucket Sort excels when floats are uniformly distributed across [0, 1).',
    ],
    experiments: [
      {
        id: 'exp-ls-1',
        title: 'Watch Zero-Comparison Tallying',
        instruction: 'Step forward through the input array and watch bucket counters increment.',
        observation: 'No two elements are ever compared to each other.',
      },
      {
        id: 'exp-ls-2',
        title: 'Reconstruct Sorted Array',
        instruction: 'Step to the end to flatten buckets 0→9.',
        observation: 'Reading buckets in order yields the exact sorted sequence in O(n + k).',
      },
      {
        id: 'exp-ls-3',
        title: 'Test Duplicate-Heavy Data',
        instruction: 'Click "Load Duplicate-Heavy" and play through.',
        observation: 'Many duplicates collapse cleanly into just a few tall buckets.',
      },
    ],
    sections: [
      {
        id: 'radix-stability',
        title: 'Why Radix Sort Needs a Stable Sub-Sort',
        paragraphs: [
          'When Radix Sort moves from the 1s digit to the 10s digit, numbers with the same 10s digit (like 21 and 29) MUST preserve their earlier 1s-digit ordering. Stability in Counting Sort guarantees correctness!',
        ],
        callout: {
          kind: 'insight',
          title: 'Sorting Signed & Negative Numbers With Radix Sort',
          body: 'To sort signed 32-bit integers via byte-level Radix Sort, flip the sign bit (`x ^ 0x80000000`) so negative numbers sort cleanly before positives, then flip back after the final pass!',
        },
      },
      {
        id: 'prefix-count-stability',
        title: 'Making Counting Sort Stable for Real Objects',
        paragraphs: [
          'When sorting key-value objects rather than bare integers, turn `counts[]` into cumulative prefix end-indices (`counts[v] += counts[v-1]`), then walk the original array **backward from `n - 1` down to `0`** placing each record at `--counts[key]`—preserving exact input order for equal keys!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Counting Sort',
        language: 'Pseudocode',
        caption: 'Linear time when value range k = O(n).',
        code: `counts = array(maxVal + 1, 0)\nfor x in arr: counts[x]++\nfor val in 0..maxVal:\n  emit val counts[val] times`,
      },
      {
        title: 'Counting Sort',
        language: 'Python',
        caption: 'Stable prefix-sum version preserves object order.',
        code: `def counting_sort(arr: list[int], k: int) -> list[int]:\n    counts = [0] * (k + 1)\n    for x in arr: counts[x] += 1\n    out = []\n    for v, c in enumerate(counts):\n        out.extend([v] * c)\n    return out`,
      },
      {
        title: 'Counting Sort',
        language: 'TypeScript',
        caption: 'Zero comparisons needed.',
        code: `export function countingSort(arr: number[], maxVal: number): number[] {\n  const counts = new Array<number>(maxVal + 1).fill(0);\n  for (const x of arr) counts[x]++;\n  const out: number[] = [];\n  for (let v = 0; v <= maxVal; v++) {\n    for (let c = 0; c < counts[v]; c++) out.push(v);\n  }\n  return out;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Radix / Counting Sort',
        pros: 'Beats O(n log n) in linear O(d(n+b)) time for integers/strings.',
        cons: 'Not general-purpose (cannot sort arbitrary custom comparators easily).',
        bestFor: 'Fixed-width integers, IPv4 addresses, suffix arrays.',
      },
      {
        approach: 'Comparison Sort (TimSort / Quick)',
        pros: 'Works on any comparable object with zero range constraints.',
        cons: 'Bounded by Ω(n log n).',
        bestFor: 'General-purpose sorting.',
      },
    ],
    productionCases: [
      {
        company: 'ClickHouse / DuckDB',
        system: 'SIMD Radix Sort',
        detail: 'Sorts billions of 64-bit integer keys 3×–5× faster than Quick Sort using 256-bucket radix passes.',
      },
      {
        company: 'GPU Computing (CUDA)',
        system: 'Thrust Radix Sort',
        detail: 'Radix sort parallelizes cleanly across thousands of GPU cores for physics particle sorting.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why does the O(n log n) lower bound NOT apply to Counting Sort or Radix Sort?',
        options: [
          'They use GPUs',
          'They do not sort via pairwise comparisons—they index directly by key value/digits',
          'They run in O(n²) on big data',
          'They ignore duplicates',
        ],
        correctIndex: 1,
        explanation: 'The Ω(n log n) proof only applies to comparison-based decision trees.',
      },
      {
        id: 'q2',
        prompt: 'In Least-Significant-Digit Radix Sort, why must each digit pass be stable?',
        options: [
          'To save memory',
          'So ties in the current digit retain the sorted order of earlier (less significant) digits',
          'To handle negative numbers',
          'To run in O(1)',
        ],
        correctIndex: 1,
        explanation: 'Without stability, sorting the tens digit would scramble the ones-digit order you just computed.',
      },
      {
        id: 'q3',
        prompt: 'Which sort works best for 100,000 floating-point numbers uniformly distributed in [0, 1)?',
        options: ['Bubble Sort', 'Bucket Sort', 'Selection Sort', 'Shell Sort'],
        correctIndex: 1,
        explanation: 'Uniform distribution puts ~1–2 elements per bucket, sorting each bucket in O(1) for O(n) total.',
      },
    ],
  },
];
