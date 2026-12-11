import type { ConceptLesson } from '@/types/course';

export const dsaModule1Lessons: ConceptLesson[] = [
  {
    id: 'dsa-01',
    slug: 'big-o-time-space-complexity',
    moduleId: 'dsa-foundations',
    order: 1,
    title: 'Big-O Time, Space & Amortized Analysis',
    subtitle: 'How engineers measure whether an algorithm stays instant at 10 million users or grinds to a halt.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'dsa-big-o',
    tags: ['Big-O', 'Time Complexity', 'Space Complexity', 'Amortized'],
    beginnerSummary:
      'Big-O is not a speed test in seconds—it counts how the number of steps grows when your input gets 10x or 1,000x larger.',
    mentalModel:
      'Big-O strips away CPU speed and constant factors to describe the shape of growth as input size N approaches infinity.',
    everydayAnalogy: {
      title: 'Looking Up a Friend vs. Introducing Everyone at a Party',
      story:
        'Imagine finding a name on page 1 of a phonebook (instant, O(1)), flipping pages in half to find a name (O(log n)), reading every page one by one (O(n)), or asking every guest at a party to shake hands with every other guest (O(n²)).',
      mapping: [
        { realWorld: 'Opening straight to page 1', concept: 'O(1) Constant' },
        { realWorld: 'Ripping a dictionary in half repeatedly', concept: 'O(log n) Logarithmic' },
        { realWorld: 'Reading every name on a guest list', concept: 'O(n) Linear' },
        { realWorld: 'Every guest shaking every other guest’s hand', concept: 'O(n²) Quadratic' },
      ],
    },
    predictPrompt: {
      question:
        'If an O(n²) algorithm takes 1 millisecond for 1,000 items, roughly how long will it take for 10,000 items (10× more data)?',
      options: ['10 milliseconds (10× slower)', '100 milliseconds (100× slower)', '2 milliseconds (2× slower)'],
      correctIndex: 1,
      reveal: 'Because 10² = 100! Multiplying N by 10 multiplies work by 100 in quadratic algorithms.',
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(log n) – O(n log n)',
      timeWorst: 'O(n²) / O(2ⁿ)',
      space: 'O(1) – O(n)',
      scaleExample: 'At N = 10,000: O(log n) ≈ 13 ops vs O(n²) = 100,000,000 ops',
    },
    feynmanPrompt:
      'In 2 simple sentences, explain why O(n²) explodes as N grows while O(log n) barely notices.',
    glossary: {
      'Big-O Upper Bound': 'Asymptotic growth rate of operations as input size N scales toward infinity, ignoring constant multipliers.',
      'Amortized Complexity': 'Worst-case average cost per operation over a sequence of N operations (e.g., O(1) push with occasional O(n) doubling).',
      'Auxiliary Space': 'Extra memory allocated by the algorithm beyond the input structure itself, including recursion stack frames.',
      'Recurrence Relation': 'Equation defining runtime in terms of smaller subproblem inputs (e.g., T(n) = 2T(n/2) + O(n) → O(n log n)).',
      'Dominant Term': 'Fastest-growing component of a cost expression (`n²` dominates `50n + 100` for large N).',
    },
    keyTakeaways: [
      'Drop constants and lower-order terms: 3n² + 50n + 7 simplifies to O(n²).',
      'O(log n) cuts the problem in half each step—1 billion items takes only ~30 steps.',
      'Amortized analysis averages occasional expensive steps (like doubling an array) across cheap steps.',
    ],
    experiments: [
      {
        id: 'exp-bigo-1',
        title: 'Cross the Quadratic Cliff',
        instruction: 'Drag the N slider above 50 items and compare O(n) vs. O(n²) bars.',
        observation: 'O(n²) climbs far faster than O(n) and O(n log n).',
      },
      {
        id: 'exp-bigo-2',
        title: 'Observe Exponential Explosion',
        instruction: 'Slide N past 500 items and watch the O(2ⁿ) row.',
        observation: 'O(2ⁿ) rapidly exceeds the age of the universe on real hardware.',
      },
      {
        id: 'exp-bigo-3',
        title: 'Test 10,000 Items Preset',
        instruction: 'Click the "N = 10,000" preset button.',
        observation: 'O(log n) needs just 13 operations while O(n²) needs 100 million operations.',
      },
    ],
    sections: [
      {
        id: 'why-growth-beats-clock',
        title: 'Why We Count Steps Instead of Seconds',
        paragraphs: [
          'A fast laptop might run an O(n²) loop quickly on 50 items, tricking you into thinking it is fast. At 100,000 items, the exact same code does 10 billion steps and freezes.',
          'Space complexity measures extra memory your algorithm allocates beyond the input itself—recursion call stacks count toward space!',
        ],
        callout: {
          kind: 'formula',
          title: 'The Golden Interview Rule of Thumb',
          body: 'Modern CPUs do ~10^8 simple operations/sec. If N ≤ 10^6, you need O(n) or O(n log n). If N ≤ 10^3, O(n²) passes. If N ≤ 20, O(2^n) backtracking passes.',
        },
      },
      {
        id: 'amortized-intuition',
        title: 'Amortized O(1): Occasional Spikes, Fast Average',
        paragraphs: [
          'Think of a coffee punch card: 9 coffees cost $5, the 10th is free. Dynamic arrays work similarly—999 appends are instant O(1), and the 1,000th doubles capacity in O(n), averaging out to O(1) amortized per append.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Comparing Growth Classes',
        language: 'Pseudocode',
        caption: 'Loop nesting directly reveals polynomial growth.',
        code: `// O(1): single index lookup\nreturn arr[0]\n\n// O(n): single pass\nfor x in arr: sum += x\n\n// O(n^2): nested pair scan\nfor i in 0..n: for j in i+1..n: check(arr[i], arr[j])`,
      },
      {
        title: 'Comparing Growth Classes',
        language: 'Python',
        caption: 'Avoid hidden O(n) operations inside O(n) loops (like list.insert(0)).',
        code: `def has_duplicate_slow(nums: list[int]) -> bool:\n    for i in range(len(nums)):          # O(n^2)\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]: return True\n    return False\n\ndef has_duplicate_fast(nums: list[int]) -> bool:\n    return len(set(nums)) < len(nums)   # O(n)`,
      },
      {
        title: 'Comparing Growth Classes',
        language: 'TypeScript',
        caption: 'Using a Set drops duplicate checks from O(n²) to O(n).',
        code: `export function hasDuplicateFast(nums: number[]): boolean {\n  const seen = new Set<number>();\n  for (const n of nums) {\n    if (seen.has(n)) return true;\n    seen.add(n);\n  }\n  return false;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Time-Optimized (Hash/Cache)',
        pros: 'Drops runtime from O(n²) to O(n) or O(1).',
        cons: 'Uses O(n) extra RAM to store lookup tables.',
        bestFor: 'Latency-sensitive APIs and large inputs.',
      },
      {
        approach: 'Space-Optimized (In-Place)',
        pros: 'Uses O(1) extra memory—ideal for embedded/RAM limits.',
        cons: 'Often requires sorting O(n log n) or extra passes.',
        bestFor: 'Memory-constrained environments.',
      },
    ],
    productionCases: [
      {
        company: 'Cloudflare',
        system: 'Regex Denial-of-Service Prevention',
        detail: 'Replaced backtracking O(2ⁿ) regex engines with linear O(n) finite automata so malicious inputs cannot stall edge workers.',
      },
      {
        company: 'Chrome V8',
        system: 'TimSort & Hidden Classes',
        detail: 'Optimizes object property access from linear scan O(n) down to O(1) inline-cached offsets.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the simplified Big-O complexity of 5n log n + 200n + 42?',
        options: ['O(n)', 'O(n log n)', 'O(200n)', 'O(n²)'],
        correctIndex: 1,
        explanation: 'Keep only the fastest-growing dominant term (n log n) and drop constant multipliers.',
      },
      {
        id: 'q2',
        prompt: 'An algorithm halves the remaining search space every iteration. Its complexity is:',
        options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)'],
        correctIndex: 1,
        explanation: 'Repeatedly dividing N by 2 takes log₂(N) steps.',
      },
      {
        id: 'q3',
        prompt: 'Why is recursive DFS on a balanced tree of height H said to use O(H) space?',
        options: [
          'The tree copies itself',
          'Each active recursive call occupies a frame on the call stack',
          'CPU caches store H pointers',
          'It allocates an array of size 2^H',
        ],
        correctIndex: 1,
        explanation: 'The maximum number of simultaneous frames on the call stack equals the recursion depth H.',
      },
    ],
  },
  {
    id: 'dsa-02',
    slug: 'bit-manipulation-binary-math',
    moduleId: 'dsa-foundations',
    order: 2,
    title: 'Bit Manipulation & Binary Logic',
    subtitle: 'Talk directly to silicon registers with AND, OR, XOR, bitmasks, and power-of-two tricks.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-bit-manipulation',
    tags: ['Binary', 'XOR', 'Bitmask', 'Shifts'],
    beginnerSummary:
      'Every number inside a computer is just a row of tiny on/off light switches (1s and 0s). Bitwise operators flip or combine those switches in 1 CPU cycle.',
    mentalModel:
      'XOR is a toggle switch: flipping a switch twice returns it to off (x ^ x = 0), letting pairs erase each other in O(1) space.',
    everydayAnalogy: {
      title: 'A Row of 8 Bedroom Light Switches',
      story:
        'Imagine 8 light switches side-by-side. AND checks if two rooms both have lights on; OR turns on lights if either room has them on; XOR flips a switch whenever the second input is 1—flipping twice brings it right back!',
      mapping: [
        { realWorld: '8 on/off switches in a row', concept: '8-bit Byte' },
        { realWorld: 'Flipping a switch twice cancels out', concept: 'x ^ x = 0 (XOR Identity)' },
        { realWorld: 'Sliding all bulbs one room left', concept: 'Left Shift (<< 1 = ×2)' },
        { realWorld: 'Compact 8-item checklist in one number', concept: 'Bitmask' },
      ],
    },
    predictPrompt: {
      question: 'What is the result of (5 ^ 9 ^ 5) without doing any arithmetic?',
      options: ['19', '9', '0'],
      correctIndex: 1,
      reveal: 'Because XOR is commutative and x ^ x = 0, the two 5s cancel out leaving 0 ^ 9 = 9!',
    },
    complexity: {
      timeBest: 'O(1) per op',
      timeAvg: 'O(1) per op',
      timeWorst: 'O(n) for XOR array scan',
      space: 'O(1)',
      scaleExample: 'Bitwise ops execute in 1 single CPU clock cycle (~0.3 ns)',
    },
    feynmanPrompt:
      'Explain why XOR can find the single non-duplicate number in an array using zero extra memory.',
    glossary: {
      'Bitmask': 'Single integer storing up to 32 or 64 independent boolean flags via individual bit positions.',
      'XOR (Exclusive OR)': 'Bitwise operator returning 1 only when bits differ; obeys `x ^ x = 0` and `x ^ 0 = x`.',
      'Two’s Complement': 'Standard signed binary representation where `-n` equals `~n + 1`, isolating lowest set bit via `n & -n`.',
      'Brian Kernighan Trick': 'Expression `n & (n - 1)` clears the lowest 1-bit in O(1), testing powers of two or counting set bits.',
      'Bit Shift (`<<`, `>>`)': 'Moves all bits left (multiplying by 2^k) or right (dividing by 2^k) in 1 CPU cycle.',
    },
    keyTakeaways: [
      'n & 1 checks odd/even; n & (n - 1) clears the lowest set 1-bit (great for power-of-two checks!).',
      'Left shift (x << 1) multiplies by 2; right shift (x >> 1) divides by 2.',
      'Bitmasks let you store up to 32 or 64 boolean flags inside a single integer.',
    ],
    experiments: [
      {
        id: 'exp-bit-1',
        title: 'Flip Individual Silicon Bits',
        instruction: 'Click bits inside Register A or B to change their binary values.',
        observation: 'Watch decimal and binary representations update instantaneously.',
      },
      {
        id: 'exp-bit-2',
        title: 'Compare AND, OR, XOR, and Shifts',
        instruction: 'Switch between the 5 bitwise gate buttons.',
        observation: 'Notice how LSHIFT doubles values while XOR highlights differing bits.',
      },
      {
        id: 'exp-bit-3',
        title: 'Trace XOR Pair Cancellation',
        instruction: 'Step through the XOR Single-Number tracer to the end.',
        observation: 'Duplicate numbers cancel to 0, leaving only the lone unique number.',
      },
    ],
    sections: [
      {
        id: 'essential-bit-idioms',
        title: '4 Bitwise Tricks Every Engineer Uses',
        paragraphs: [
          'Checking whether a number is a power of two takes one expression: n > 0 && (n & (n - 1)) === 0, because powers of two have exactly one 1-bit.',
          'Unix file permissions (chmod 755), feature flags, and network subnet masks all pack boolean permissions into integer bitmasks.',
        ],
        bullets: [
          'Read bit k: (mask >> k) & 1',
          'Set bit k: mask | (1 << k)',
          'Clear bit k: mask & ~(1 << k)',
          'Toggle bit k: mask ^ (1 << k)',
        ],
        callout: {
          kind: 'formula',
          title: 'Single-Cycle Bit Tricks Worth Memorizing',
          body: 'Clear lowest 1-bit: n & (n - 1)   |   Isolate lowest 1-bit: n & -n   |   Swap without temp: a ^= b; b ^= a; a ^= b',
        },
      },
      {
        id: 'signed-overflow-shifts',
        title: 'Logical (`>>>`) vs. Arithmetic (`>>`) Shifts & Masking Habits',
        paragraphs: [
          'In signed 32-bit integers (JavaScript bitwise ops treat operands as signed 32-bit!), `>>` preserves the negative sign bit, whereas unsigned right shift `>>>` fills left bits with zeros—crucial in binary search midpoints (`(lo + hi) >>> 1`).',
          'Remember operator precedence traps in C/Java/JS: `==` binds tighter than `&`! Always wrap `(flags & MASK) !== 0` in parentheses so you never accidentally compute `flags & (MASK !== 0)`.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Single Number via XOR',
        language: 'Pseudocode',
        caption: 'Finds the unique element when every other element appears twice.',
        code: `acc = 0\nfor num in nums:\n  acc = acc XOR num\nreturn acc`,
      },
      {
        title: 'Single Number via XOR',
        language: 'Python',
        caption: 'O(n) time and strictly O(1) space.',
        code: `def single_number(nums: list[int]) -> int:\n    acc = 0\n    for num in nums:\n        acc ^= num\n    return acc`,
      },
      {
        title: 'Single Number via XOR',
        language: 'TypeScript',
        caption: 'Also includes power-of-two helper.',
        code: `export function singleNumber(nums: number[]): number {\n  return nums.reduce((acc, n) => acc ^ n, 0);\n}\nexport const isPowerOfTwo = (n: number) => n > 0 && (n & (n - 1)) === 0;`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Bitmask Integer',
        pros: '64 flags in 8 bytes; O(1) union/intersection via | and &.',
        cons: 'Limited to fixed word width (32/64 items) and harder to read.',
        bestFor: 'Permissions, DP state compression, bloom filters.',
      },
      {
        approach: 'Set / Boolean Array',
        pros: 'Unlimited items and self-documenting.',
        cons: 'Much higher memory footprint and pointer overhead.',
        bestFor: 'General application logic.',
      },
    ],
    productionCases: [
      {
        company: 'Linux Kernel',
        system: 'File Permissions & Epoll Masks',
        detail: 'Uses bitmasks (READ | WRITE | EXEC) to evaluate permissions in a single CPU instruction.',
      },
      {
        company: 'Redis',
        system: 'HyperLogLog & Bitmaps',
        detail: 'Tracks millions of daily active user IDs in kilobytes using raw bit arrays.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What does (n & (n - 1)) === 0 check for a positive integer n?',
        options: ['Whether n is odd', 'Whether n is a power of 2', 'Whether n is prime', 'Whether n is divisible by 10'],
        correctIndex: 1,
        explanation: 'A power of 2 has a single 1-bit; subtracting 1 flips that bit to 0 and lower bits to 1, making the AND zero.',
      },
      {
        id: 'q2',
        prompt: 'What is 6 << 2 in decimal?',
        options: ['12', '24', '8', '3'],
        correctIndex: 1,
        explanation: 'Left-shifting by 2 multiplies by 2² = 4: 6 × 4 = 24.',
      },
      {
        id: 'q3',
        prompt: 'What is (13 ^ 13) ^ 7?',
        options: ['13', '0', '7', '20'],
        correctIndex: 2,
        explanation: '13 ^ 13 = 0, and 0 ^ 7 = 7.',
      },
    ],
  },
  {
    id: 'dsa-03',
    slug: 'algorithmic-math-gcd-sieve',
    moduleId: 'dsa-foundations',
    order: 3,
    title: 'Algorithmic Math: Sieve of Eratosthenes & Euclidean GCD',
    subtitle: 'Ancient number-theory shortcuts that turn slow brute-force checks into logarithmic and near-linear passes.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'dsa-math-sieve',
    tags: ['Primes', 'Sieve', 'GCD', 'Modular Math'],
    beginnerSummary:
      'Instead of testing every number for divisibility, the Sieve crosses out multiples in waves, and Euclid’s GCD shrinks huge numbers with remainders.',
    mentalModel:
      'Any factor larger than √N must pair with a factor smaller than √N—so prime sieves only ever sweep up to √N.',
    everydayAnalogy: {
      title: 'Tiling a Bathroom Floor & Crossing Out Multiples on a Calendar',
      story:
        'Finding the GCD of 48 and 18 is like finding the largest square tile that fits a 48×18 floor cleanly: lay 18×18 squares until a 12×18 strip remains, then tile that with 12×12 squares until 6×6 finishes it!',
      mapping: [
        { realWorld: 'Crossing out every 2nd, 3rd, 5th calendar day', concept: 'Sieve of Eratosthenes' },
        { realWorld: 'Repeatedly fitting the largest square tile', concept: 'Euclidean GCD (a % b)' },
        { realWorld: 'Starting at p² because smaller multiples are gone', concept: 'O(n log log n) Optimization' },
      ],
    },
    predictPrompt: {
      question:
        'When crossing out multiples of prime p = 5 in a Sieve up to 100, what is the FIRST multiple you actually need to cross out?',
      options: ['10 (2 × 5)', '15 (3 × 5)', '25 (5 × 5)'],
      correctIndex: 2,
      reveal: '10, 15, and 20 were already crossed out by primes 2 and 3! Starting at p² = 25 saves huge work.',
    },
    complexity: {
      timeBest: 'O(log min(a,b)) GCD',
      timeAvg: 'O(n log log n) Sieve',
      timeWorst: 'O(n log log n) Sieve',
      space: 'O(n) Sieve / O(1) GCD',
      scaleExample: 'Sieve finds all primes up to 1,000,000 in ~5 milliseconds',
    },
    feynmanPrompt:
      'Explain why the Sieve of Eratosthenes only needs to check primes up to √N and start crossing out at p².',
    glossary: {
      'Sieve of Eratosthenes': 'Prime generation algorithm marking multiples starting at `p²` in O(n log log n) time and O(n) space.',
      'Euclidean GCD': 'Greatest common divisor via repeated remainder reduction `gcd(a, b) = gcd(b, a % b)` in O(log min(a, b)).',
      'LCM (Least Common Multiple)': 'Smallest positive multiple shared by a and b: `(a / gcd(a, b)) * b` (divide first to prevent overflow).',
      'Modular Exponentiation': 'Computing `a^b mod m` in O(log b) multiplications by squaring exponents on binary bits.',
      'Prime Factorization Bound': 'Every composite integer `N` has at least one prime factor `≤ √N`.',
    },
    keyTakeaways: [
      'Euclidean GCD runs in O(log min(a, b))—even 100-digit numbers finish in ~300 steps.',
      'LCM(a, b) = (a / GCD(a, b)) * b (divide first to avoid integer overflow!).',
      'The Sieve trades O(n) boolean array space for near-linear O(n log log n) prime generation.',
    ],
    experiments: [
      {
        id: 'exp-math-1',
        title: 'Watch Wave Elimination at p = 2',
        instruction: 'Step forward in Prime Sieve mode past p = 2.',
        observation: 'Half the grid disappears in a single sweep.',
      },
      {
        id: 'exp-math-2',
        title: 'Collect All Primes',
        instruction: 'Play or scrub the Prime Sieve to completion.',
        observation: 'Notice the sweep stops once p² exceeds N.',
      },
      {
        id: 'exp-math-3',
        title: 'Trace Euclidean Remainder Shrinking',
        instruction: 'Switch to Euclidean GCD mode and step through gcd(48, 18) or gcd(107, 46).',
        observation: 'Numbers shrink exponentially down to the exact GCD.',
      },
    ],
    sections: [
      {
        id: 'modular-arithmetic',
        title: 'Modular Arithmetic & Fast Exponentiation',
        paragraphs: [
          'Competitive and cryptographic algorithms frequently compute answers modulo 10⁹ + 7 to prevent integer overflow. Key rule: (a * b) % m = ((a % m) * (b % m)) % m.',
          'Exponentiation by squaring computes aᵇ mod m in O(log b) steps by squaring the base when the exponent bit is even.',
        ],
        callout: {
          kind: 'formula',
          title: 'Modular Inverse via Fermat’s Little Theorem (Prime p = 10⁹ + 7)',
          body: '(a ÷ b) mod p = (a × b^(p − 2)) mod p   |   LCM(a, b) = (a / GCD(a, b)) * b',
        },
      },
      {
        id: 'sieve-segmented-limits',
        title: 'Memory Optimization: Segmented Sieve & Odd-Only Storage',
        paragraphs: [
          'Storing booleans for `N = 10⁸` takes ~100 MB in a naive byte array—packing bits (`BitSet`) shrinks it 8× to ~12.5 MB, and skipping even numbers shrinks it 16× cleanly into L3 cache!',
          'When `N` exceeds RAM or you need primes in a high range `[10¹², 10¹² + 10⁶]`, run a standard Sieve up to `√R` first, then sweep segmented windows across `[L..R]` fitting snugly inside CPU L1/L2 cache.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Sieve & Euclidean GCD',
        language: 'Pseudocode',
        caption: 'Both algorithms are under 10 lines.',
        code: `function gcd(a, b):\n  while b != 0: a, b = b, a % b\n  return a`,
      },
      {
        title: 'Sieve & Euclidean GCD',
        language: 'Python',
        caption: 'Slice assignment makes the Sieve blazingly fast in Python.',
        code: `def sieve(n: int) -> list[int]:\n    prime = [True] * (n + 1)\n    prime[0:2] = [False, False]\n    for p in range(2, int(n ** 0.5) + 1):\n        if prime[p]:\n            for m in range(p * p, n + 1, p):\n                prime[m] = False\n    return [i for i, ok in enumerate(prime) if ok]`,
      },
      {
        title: 'Sieve & Euclidean GCD',
        language: 'TypeScript',
        caption: 'Iterative GCD uses O(1) stack space.',
        code: `export function gcd(a: number, b: number): number {\n  while (b !== 0) {\n    [a, b] = [b, a % b];\n  }\n  return Math.abs(a);\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Trial Division up to √n',
        pros: 'O(1) memory; good for testing a single number.',
        cons: 'Too slow (O(n√n)) if testing thousands of numbers.',
        bestFor: 'One-off primality checks.',
      },
      {
        approach: 'Sieve of Eratosthenes',
        pros: 'Generates all primes ≤ N in O(n log log n).',
        cons: 'Requires O(n) RAM.',
        bestFor: 'Batch prime queries and factorization tables.',
      },
    ],
    productionCases: [
      {
        company: 'TLS / HTTPS',
        system: 'RSA & Diffie-Hellman Key Exchange',
        detail: 'Relies on fast modular exponentiation and Euclid’s extended GCD to compute modular inverses for private keys.',
      },
      {
        company: 'Consistent Hashing',
        system: 'Prime Ring Sizes',
        detail: 'Hash tables often choose prime bucket sizes (like 997) so keys with patterns distribute uniformly without clustering.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the time complexity of Euclidean GCD(a, b)?',
        options: ['O(a + b)', 'O(log min(a, b))', 'O(√a)', 'O(a × b)'],
        correctIndex: 1,
        explanation: 'Every two steps reduce the numbers by at least half, giving logarithmic runtime.',
      },
      {
        id: 'q2',
        prompt: 'In a Sieve up to N = 120, what is the largest prime p whose multiples we need to cross out?',
        options: ['10', '11', '60', '120'],
        correctIndex: 0,
        explanation: 'Because 11² = 121 > 120, any composite ≤ 120 has a prime factor ≤ √120 (< 11), so checking up to 7 (or ≤ 10) suffices.',
      },
      {
        id: 'q3',
        prompt: 'Why compute LCM(a, b) as (a / gcd(a, b)) * b instead of (a * b) / gcd(a, b)?',
        options: ['It is faster', 'It avoids intermediate 64-bit integer overflow', 'It works for floats', 'No difference'],
        correctIndex: 1,
        explanation: 'Multiplying a * b first can overflow integer limits before division shrinks it back down.',
      },
    ],
  },
];
