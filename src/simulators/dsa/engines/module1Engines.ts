import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface BigOMetric {
  label: string;
  notation: string;
  ops: number;
  timeHuman: string;
  color: string;
}

export function formatOpsTime(ops: number): string {
  // Assume 100,000,000 simple ops/sec (10 ns per op)
  const seconds = ops / 1e8;
  if (seconds < 1e-6) return `${Math.max(1, Math.round(seconds * 1e9))} ns`;
  if (seconds < 1e-3) return `${(seconds * 1e6).toFixed(1)} µs`;
  if (seconds < 1) return `${(seconds * 1e3).toFixed(2)} ms`;
  if (seconds < 60) return `${seconds.toFixed(2)} s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hr`;
  if (seconds < 31536000) return `${(seconds / 86400).toFixed(1)} days`;
  return `${(seconds / 31536000).toExponential(1)} yrs`;
}

export function computeBigOComparison(n: number): BigOMetric[] {
  const safeN = Math.max(1, n);
  const logN = Math.max(1, Math.round(Math.log2(safeN)));
  const nLogN = Math.round(safeN * Math.log2(safeN));
  const nSq = safeN * safeN;
  const expN = safeN <= 50 ? Math.pow(2, safeN) : Number.MAX_SAFE_INTEGER;

  return [
    { label: 'Constant', notation: 'O(1)', ops: 1, timeHuman: formatOpsTime(1), color: '#10b981' },
    { label: 'Logarithmic', notation: 'O(log n)', ops: logN, timeHuman: formatOpsTime(logN), color: '#06b6d4' },
    { label: 'Linear', notation: 'O(n)', ops: safeN, timeHuman: formatOpsTime(safeN), color: '#3b82f6' },
    { label: 'Linearithmic', notation: 'O(n log n)', ops: nLogN, timeHuman: formatOpsTime(nLogN), color: '#8b5cf6' },
    { label: 'Quadratic', notation: 'O(n²)', ops: nSq, timeHuman: formatOpsTime(nSq), color: '#f59e0b' },
    {
      label: 'Exponential',
      notation: 'O(2^n)',
      ops: expN,
      timeHuman: safeN > 50 ? 'Age of Universe+' : formatOpsTime(expN),
      color: '#ef4444',
    },
  ];
}

export type BitOp = 'AND' | 'OR' | 'XOR' | 'LSHIFT' | 'RSHIFT';

export function evaluateBitOp(a: number, b: number, op: BitOp): number {
  const ua = a & 0xff;
  const ub = b & 0xff;
  switch (op) {
    case 'AND':
      return ua & ub;
    case 'OR':
      return ua | ub;
    case 'XOR':
      return ua ^ ub;
    case 'LSHIFT':
      return (ua << (ub % 8)) & 0xff;
    case 'RSHIFT':
      return ua >> (ub % 8);
  }
}

export interface XorStep extends DsaTraceStep {
  nums: number[];
  index: number;
  acc: number;
  currentVal: number | null;
}

export function generateXorSingleNumberSteps(nums: number[]): XorStep[] {
  const steps: XorStep[] = [
    {
      nums,
      index: -1,
      acc: 0,
      currentVal: null,
      activeLine: 0,
      badge: 'INIT',
      variables: { acc: 0 },
      narration: 'Start with acc = 0. Because x ^ x = 0 and x ^ 0 = x, pairs will cancel out!',
    },
  ];

  let acc = 0;
  for (let i = 0; i < nums.length; i++) {
    const prev = acc;
    acc = acc ^ nums[i];
    steps.push({
      nums,
      index: i,
      acc,
      currentVal: nums[i],
      activeLine: 2,
      badge: `^ ${nums[i]}`,
      variables: { i, num: nums[i], prevAcc: prev, acc },
      narration: `XOR acc (${prev} = ${prev.toString(2).padStart(4, '0')}) with ${nums[i]} (${nums[i]
        .toString(2)
        .padStart(4, '0')}) → acc becomes ${acc} (${acc.toString(2).padStart(4, '0')}).`,
    });
  }

  steps.push({
    nums,
    index: nums.length,
    acc,
    currentVal: null,
    activeLine: 3,
    badge: `UNIQUE = ${acc}`,
    variables: { unique: acc },
    narration: `All duplicate numbers canceled themselves out! The lone surviving number is ${acc}.`,
  });

  return steps;
}

export interface SieveStep extends DsaTraceStep {
  limit: number;
  eliminated: number[];
  primes: number[];
  currentPrime: number | null;
  currentMultiple: number | null;
}

export function generateSieveSteps(limit: number): SieveStep[] {
  const safeLimit = Math.max(10, Math.min(60, limit));
  const isComposite = new Array<boolean>(safeLimit + 1).fill(false);
  isComposite[0] = true;
  isComposite[1] = true;

  const getPrimes = () => {
    const res: number[] = [];
    for (let i = 2; i <= safeLimit; i++) if (!isComposite[i]) res.push(i);
    return res;
  };
  const getEliminated = () => {
    const res: number[] = [];
    for (let i = 2; i <= safeLimit; i++) if (isComposite[i]) res.push(i);
    return res;
  };

  const steps: SieveStep[] = [
    {
      limit: safeLimit,
      eliminated: [],
      primes: [],
      currentPrime: null,
      currentMultiple: null,
      activeLine: 0,
      badge: 'GRID READY',
      variables: { N: safeLimit },
      narration: `Mark 0 and 1 as non-prime. We will sweep from p = 2 up to √${safeLimit} (≈ ${Math.floor(
        Math.sqrt(safeLimit)
      )}) and cross out multiples.`,
    },
  ];

  for (let p = 2; p * p <= safeLimit; p++) {
    if (isComposite[p]) continue;
    steps.push({
      limit: safeLimit,
      eliminated: getEliminated(),
      primes: getPrimes().filter((x) => x <= p),
      currentPrime: p,
      currentMultiple: null,
      activeLine: 2,
      badge: `PRIME ${p}`,
      variables: { p, startAt: p * p },
      narration: `${p} is unmarked, so it's prime! Start crossing out multiples from p² = ${
        p * p
      } (smaller multiples were already crossed out).`,
    });

    const newlyCrossed: number[] = [];
    for (let m = p * p; m <= safeLimit; m += p) {
      if (!isComposite[m]) {
        isComposite[m] = true;
        newlyCrossed.push(m);
      }
    }
    if (newlyCrossed.length > 0) {
      steps.push({
        limit: safeLimit,
        eliminated: getEliminated(),
        primes: getPrimes().filter((x) => x <= p),
        currentPrime: p,
        currentMultiple: newlyCrossed[newlyCrossed.length - 1],
        activeLine: 4,
        badge: `CROSSED ${newlyCrossed.length}`,
        variables: { p, crossed: newlyCrossed.join(', ') },
        narration: `Crossed out multiples of ${p}: ${newlyCrossed.join(', ')}.`,
      });
    }
  }

  const finalPrimes = getPrimes();
  steps.push({
    limit: safeLimit,
    eliminated: getEliminated(),
    primes: finalPrimes,
    currentPrime: null,
    currentMultiple: null,
    activeLine: 5,
    badge: `${finalPrimes.length} PRIMES`,
    variables: { count: finalPrimes.length },
    narration: `Done! Found ${finalPrimes.length} primes up to ${safeLimit} in O(n log log n) time.`,
  });

  return steps;
}

export interface GcdStep extends DsaTraceStep {
  a: number;
  b: number;
  remainder: number | null;
}

export function generateGcdSteps(aInit: number, bInit: number): GcdStep[] {
  let a = Math.max(1, Math.abs(Math.round(aInit)));
  let b = Math.max(1, Math.abs(Math.round(bInit)));
  if (a < b) [a, b] = [b, a];

  const steps: GcdStep[] = [
    {
      a,
      b,
      remainder: null,
      activeLine: 0,
      badge: `gcd(${a}, ${b})`,
      variables: { a, b },
      narration: `Find the largest square tile that evenly fills a ${a} × ${b} rectangle.`,
    },
  ];

  while (b !== 0) {
    const r = a % b;
    steps.push({
      a,
      b,
      remainder: r,
      activeLine: 2,
      badge: `${a} % ${b} = ${r}`,
      variables: { a, b, 'a % b': r },
      narration: `Fit ${Math.floor(a / b)} square(s) of side ${b} into ${a}; leftover strip is ${r}. Now solve gcd(${b}, ${r}).`,
    });
    a = b;
    b = r;
  }

  steps.push({
    a,
    b: 0,
    remainder: 0,
    activeLine: 3,
    badge: `GCD = ${a}`,
    variables: { gcd: a },
    narration: `Remainder is 0! The greatest common divisor is ${a}.`,
  });
  return steps;
}
