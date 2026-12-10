import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface SegmentNodeInfo {
  nodeIdx: number;
  start: number;
  end: number;
  sum: number;
  depth: number;
}

export function buildSegmentTree(arr: number[]): {
  tree: number[];
  nodes: SegmentNodeInfo[];
} {
  const n = arr.length;
  const tree = new Array<number>(4 * n).fill(0);
  const nodes: SegmentNodeInfo[] = [];

  const build = (idx: number, l: number, r: number, depth: number) => {
    if (l === r) {
      tree[idx] = arr[l];
      nodes.push({ nodeIdx: idx, start: l, end: r, sum: tree[idx], depth });
      return;
    }
    const mid = Math.floor((l + r) / 2);
    build(2 * idx, l, mid, depth + 1);
    build(2 * idx + 1, mid + 1, r, depth + 1);
    tree[idx] = tree[2 * idx] + tree[2 * idx + 1];
    nodes.push({ nodeIdx: idx, start: l, end: r, sum: tree[idx], depth });
  };

  if (n > 0) build(1, 0, n - 1, 0);
  nodes.sort((a, b) => a.depth - b.depth || a.start - b.start);
  return { tree, nodes };
}

export interface SegmentQueryStep extends DsaTraceStep {
  nodes: SegmentNodeInfo[];
  activeNodeIdx: number | null;
  acceptedNodeIndices: number[];
  partialNodeIndices: number[];
  runningSum: number;
  queryL: number;
  queryR: number;
}

export function generateSegmentQuerySteps(
  arr: number[],
  ql: number,
  qr: number
): SegmentQueryStep[] {
  const { tree, nodes } = buildSegmentTree(arr);
  const n = arr.length;
  const accepted: number[] = [];
  const partial: number[] = [];
  let runningSum = 0;

  const steps: SegmentQueryStep[] = [
    {
      nodes,
      activeNodeIdx: 1,
      acceptedNodeIndices: [],
      partialNodeIndices: [],
      runningSum: 0,
      queryL: ql,
      queryR: qr,
      activeLine: 0,
      badge: `QUERY [${ql}..${qr}]`,
      variables: { L: ql, R: qr, sum: 0 },
      narration: `Query sum over [${ql}..${qr}]. Instead of scanning every element, we grab whole precomputed ranges whenever a node fits completely inside [${ql}..${qr}].`,
    },
  ];

  const query = (idx: number, l: number, r: number) => {
    if (qr < l || ql > r) {
      steps.push({
        nodes,
        activeNodeIdx: idx,
        acceptedNodeIndices: [...accepted],
        partialNodeIndices: [...partial],
        runningSum,
        queryL: ql,
        queryR: qr,
        activeLine: 1,
        badge: `SKIP [${l}..${r}]`,
        variables: { nodeRange: `[${l}..${r}]`, runningSum },
        narration: `Node [${l}..${r}] is completely outside [${ql}..${qr}] → return 0 immediately.`,
      });
      return;
    }
    if (ql <= l && r <= qr) {
      accepted.push(idx);
      runningSum += tree[idx];
      steps.push({
        nodes,
        activeNodeIdx: idx,
        acceptedNodeIndices: [...accepted],
        partialNodeIndices: [...partial],
        runningSum,
        queryL: ql,
        queryR: qr,
        activeLine: 2,
        badge: `TAKE [${l}..${r}] = ${tree[idx]}`,
        variables: { nodeRange: `[${l}..${r}]`, added: tree[idx], runningSum },
        narration: `Node [${l}..${r}] fits completely inside [${ql}..${qr}]! Add cached sum ${tree[idx]} (running total = ${runningSum}).`,
      });
      return;
    }
    partial.push(idx);
    const mid = Math.floor((l + r) / 2);
    steps.push({
      nodes,
      activeNodeIdx: idx,
      acceptedNodeIndices: [...accepted],
      partialNodeIndices: [...partial],
      runningSum,
      queryL: ql,
      queryR: qr,
      activeLine: 4,
      badge: `SPLIT [${l}..${r}]`,
      variables: { nodeRange: `[${l}..${r}]`, mid, runningSum },
      narration: `Node [${l}..${r}] overlaps partially → split into [${l}..${mid}] and [${mid + 1}..${r}].`,
    });
    query(2 * idx, l, mid);
    query(2 * idx + 1, mid + 1, r);
  };

  if (n > 0) query(1, 0, n - 1);
  return steps;
}

export function buildFenwickTree(arr: number[]): number[] {
  const n = arr.length;
  const bit = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    let idx = i + 1;
    while (idx <= n) {
      bit[idx] += arr[i];
      idx += idx & -idx;
    }
  }
  return bit;
}

export interface FenwickStep extends DsaTraceStep {
  bit: number[];
  visitedBitIndices: number[];
  currentIdx: number;
  sum: number;
}

export function generateFenwickPrefixSteps(arr: number[], oneBasedTarget: number): FenwickStep[] {
  const bit = buildFenwickTree(arr);
  let idx = Math.max(1, Math.min(arr.length, oneBasedTarget));
  let sum = 0;
  const visited: number[] = [];

  const steps: FenwickStep[] = [
    {
      bit,
      visitedBitIndices: [],
      currentIdx: idx,
      sum: 0,
      activeLine: 0,
      badge: `PREFIX(1..${idx})`,
      variables: { idx, binary: idx.toString(2), sum: 0 },
      narration: `Compute prefix sum 1..${idx}. Each jump strips the lowest set bit via idx -= (idx & -idx).`,
    },
  ];

  while (idx > 0) {
    const lsb = idx & -idx;
    sum += bit[idx];
    visited.push(idx);
    const nextIdx = idx - lsb;
    steps.push({
      bit,
      visitedBitIndices: [...visited],
      currentIdx: idx,
      sum,
      activeLine: 2,
      badge: `+BIT[${idx}]=${bit[idx]}`,
      variables: { idx, lsb, added: bit[idx], nextIdx, sum },
      narration: `Add BIT[${idx}] = ${bit[idx]} (covers ${lsb} item(s)). Next index: ${idx} - ${lsb} = ${nextIdx}.`,
    });
    idx = nextIdx;
  }

  return steps;
}

export function simulateBloomFilter(
  insertedItems: string[],
  bitSize: number,
  query: string
): {
  bits: boolean[];
  itemHashes: Array<{ item: string; positions: number[] }>;
  queryPositions: number[];
  mightExist: boolean;
  falsePositiveRatePct: number;
} {
  const m = Math.max(8, bitSize);
  const bits = new Array<boolean>(m).fill(false);

  const hashPair = (str: string): [number, number] => {
    let h1 = 5381;
    let h2 = 0;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = (h1 * 33 + c) % 1000003;
      h2 = (h2 * 131 + c) % 1000003;
    }
    return [h1 % m, (h1 + h2 + 7) % m];
  };

  const itemHashes: Array<{ item: string; positions: number[] }> = [];
  for (const raw of insertedItems) {
    const item = raw.trim().toLowerCase();
    if (!item) continue;
    const [p1, p2] = hashPair(item);
    bits[p1] = true;
    bits[p2] = true;
    itemHashes.push({ item, positions: [p1, p2] });
  }

  const q = query.trim().toLowerCase();
  const queryPositions = q ? hashPair(q) : [];
  const mightExist = queryPositions.length > 0 && queryPositions.every((p) => bits[p]);
  const k = 2;
  const n = itemHashes.length;
  const fp = Math.pow(1 - Math.exp((-k * n) / m), k);

  return {
    bits,
    itemHashes,
    queryPositions,
    mightExist,
    falsePositiveRatePct: Number((fp * 100).toFixed(1)),
  };
}
