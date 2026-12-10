import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface HashBucket {
  index: number;
  chain: Array<{ key: string; hash: number }>;
}

export interface HashTableStep extends DsaTraceStep {
  buckets: HashBucket[];
  activeKey: string | null;
  computedHash: number | null;
  targetBucket: number | null;
  collisions: number;
  probes: number;
  strategy: 'chaining' | 'probing';
}

export function simpleStringHash(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) % 997;
  }
  return h;
}

export function generateHashTableSteps(
  keys: string[],
  bucketCount: number,
  strategy: 'chaining' | 'probing'
): HashTableStep[] {
  const buckets: HashBucket[] = Array.from({ length: bucketCount }, (_, index) => ({
    index,
    chain: [],
  }));

  const cloneBuckets = (): HashBucket[] =>
    buckets.map((b) => ({ index: b.index, chain: [...b.chain] }));

  let collisions = 0;
  let totalProbes = 0;

  const steps: HashTableStep[] = [
    {
      buckets: cloneBuckets(),
      activeKey: null,
      computedHash: null,
      targetBucket: null,
      collisions: 0,
      probes: 0,
      strategy,
      activeLine: 0,
      badge: `${bucketCount} BUCKETS`,
      variables: { buckets: bucketCount, strategy },
      narration: `Initialized ${bucketCount} hash buckets using ${
        strategy === 'chaining' ? 'Separate Chaining' : 'Linear Probing'
      }.`,
    },
  ];

  for (const key of keys) {
    const hash = simpleStringHash(key);
    const home = hash % bucketCount;

    if (strategy === 'chaining') {
      const hadCollision = buckets[home].chain.length > 0;
      if (hadCollision) collisions += 1;
      totalProbes += 1;
      buckets[home].chain.push({ key, hash });
      steps.push({
        buckets: cloneBuckets(),
        activeKey: key,
        computedHash: hash,
        targetBucket: home,
        collisions,
        probes: totalProbes,
        strategy,
        activeLine: hadCollision ? 3 : 2,
        badge: hadCollision ? `CHAIN @ [${home}]` : `STORE @ [${home}]`,
        variables: { key, hash, bucket: `${hash} % ${bucketCount} = ${home}`, collisions },
        narration: hadCollision
          ? `hash("${key}") = ${hash} → bucket [${home}] is occupied! Append "${key}" to the bucket's linked list.`
          : `hash("${key}") = ${hash} → store "${key}" directly in empty bucket [${home}].`,
      });
    } else {
      let slot = home;
      let stepProbes = 1;
      let collided = false;
      while (buckets[slot].chain.length > 0 && stepProbes <= bucketCount) {
        collided = true;
        collisions += 1;
        slot = (slot + 1) % bucketCount;
        stepProbes += 1;
      }
      totalProbes += stepProbes;
      if (buckets[slot].chain.length === 0) {
        buckets[slot].chain.push({ key, hash });
      }
      steps.push({
        buckets: cloneBuckets(),
        activeKey: key,
        computedHash: hash,
        targetBucket: slot,
        collisions,
        probes: totalProbes,
        strategy,
        activeLine: collided ? 4 : 2,
        badge: collided ? `PROBED → [${slot}]` : `STORE @ [${slot}]`,
        variables: { key, homeBucket: home, finalBucket: slot, probes: stepProbes },
        narration: collided
          ? `hash("${key}") = ${hash} → home [${home}] was full! Probed ${stepProbes} slot(s) forward and placed "${key}" in [${slot}].`
          : `hash("${key}") = ${hash} → placed "${key}" in empty slot [${slot}] in 1 probe.`,
      });
    }
  }

  return steps;
}

export interface BinarySearchStep extends DsaTraceStep {
  arr: number[];
  target: number;
  low: number;
  high: number;
  mid: number | null;
  foundIdx: number | null;
  eliminatedCount: number;
  comparisons: number;
}

export function generateBinarySearchSteps(sortedArr: number[], target: number): BinarySearchStep[] {
  let low = 0;
  let high = sortedArr.length - 1;
  let comparisons = 0;

  const steps: BinarySearchStep[] = [
    {
      arr: sortedArr,
      target,
      low,
      high,
      mid: null,
      foundIdx: null,
      eliminatedCount: 0,
      comparisons: 0,
      activeLine: 0,
      badge: `RANGE [0..${high}]`,
      variables: { low, high, target, activeItems: sortedArr.length },
      narration: `Search for ${target} across ${sortedArr.length} sorted items. Because it is sorted, checking the middle lets us discard HALF every step.`,
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    const midVal = sortedArr[mid];

    if (midVal === target) {
      steps.push({
        arr: sortedArr,
        target,
        low,
        high,
        mid,
        foundIdx: mid,
        eliminatedCount: sortedArr.length - 1,
        comparisons,
        activeLine: 3,
        badge: `FOUND @ [${mid}]`,
        variables: { low, mid, high, midVal, comparisons },
        narration: `arr[${mid}] = ${midVal} equals target ${target}! Found in just ${comparisons} comparison(s).`,
      });
      return steps;
    } else if (midVal < target) {
      const nextLow = mid + 1;
      steps.push({
        arr: sortedArr,
        target,
        low: nextLow,
        high,
        mid,
        foundIdx: null,
        eliminatedCount: sortedArr.length - Math.max(0, high - nextLow + 1),
        comparisons,
        activeLine: 5,
        badge: `${midVal} < ${target} → RIGHT`,
        variables: { mid, midVal, newLow: nextLow, high, comparisons },
        narration: `arr[${mid}] = ${midVal} < ${target}. Discard left half [0..${mid}] and set low = ${nextLow}.`,
      });
      low = nextLow;
    } else {
      const nextHigh = mid - 1;
      steps.push({
        arr: sortedArr,
        target,
        low,
        high: nextHigh,
        mid,
        foundIdx: null,
        eliminatedCount: sortedArr.length - Math.max(0, nextHigh - low + 1),
        comparisons,
        activeLine: 7,
        badge: `${midVal} > ${target} → LEFT`,
        variables: { low, mid, midVal, newHigh: nextHigh, comparisons },
        narration: `arr[${mid}] = ${midVal} > ${target}. Discard right half [${mid}..${high}] and set high = ${nextHigh}.`,
      });
      high = nextHigh;
    }
  }

  steps.push({
    arr: sortedArr,
    target,
    low,
    high,
    mid: null,
    foundIdx: -1,
    eliminatedCount: sortedArr.length,
    comparisons,
    activeLine: 8,
    badge: 'NOT FOUND',
    variables: { comparisons, target },
    narration: `Search range collapsed (low > high) after ${comparisons} comparisons — ${target} is not in the array.`,
  });
  return steps;
}

export type SortAlgo = 'bubble' | 'insertion' | 'merge' | 'quick' | 'heap';

export interface SortStep extends DsaTraceStep {
  arr: number[];
  comparing: number[];
  swapping: number[];
  pivotIdx: number | null;
  sortedIndices: number[];
  comparisons: number;
  writes: number;
}

export function generateComparisonSortSteps(input: number[], algo: SortAlgo): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0;
  let writes = 0;
  const sortedSet = new Set<number>();

  const steps: SortStep[] = [
    {
      arr: [...arr],
      comparing: [],
      swapping: [],
      pivotIdx: null,
      sortedIndices: [],
      comparisons: 0,
      writes: 0,
      activeLine: 0,
      badge: algo.toUpperCase(),
      variables: { n, comparisons: 0, writes: 0 },
      narration: `Starting ${algo.toUpperCase()} sort on ${n} elements: [${arr.join(', ')}].`,
    },
  ];

  const pushStep = (
    narration: string,
    activeLine: number,
    badge: string,
    comparing: number[] = [],
    swapping: number[] = [],
    pivotIdx: number | null = null
  ) => {
    steps.push({
      arr: [...arr],
      comparing,
      swapping,
      pivotIdx,
      sortedIndices: Array.from(sortedSet),
      comparisons,
      writes,
      activeLine,
      badge,
      variables: { comparisons, writes },
      narration,
    });
  };

  if (algo === 'bubble') {
    for (let i = 0; i < n; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons += 1;
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          writes += 2;
          swapped = true;
          pushStep(
            `${arr[j + 1]} > ${arr[j]} → swapped indices ${j} and ${j + 1}.`,
            3,
            'SWAP',
            [j, j + 1],
            [j, j + 1]
          );
        } else {
          pushStep(
            `Compared ${arr[j]} ≤ ${arr[j + 1]} — already in order.`,
            2,
            'COMPARE',
            [j, j + 1]
          );
        }
      }
      sortedSet.add(n - 1 - i);
      if (!swapped) {
        for (let k = 0; k < n; k++) sortedSet.add(k);
        break;
      }
    }
  } else if (algo === 'insertion') {
    sortedSet.add(0);
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      pushStep(`Pick ${key} at index ${i} and insert it into the sorted left prefix.`, 1, `KEY ${key}`, [i]);
      while (j >= 0 && arr[j] > key) {
        comparisons += 1;
        arr[j + 1] = arr[j];
        writes += 1;
        pushStep(`${arr[j]} > ${key} → shift ${arr[j]} right to index ${j + 1}.`, 3, 'SHIFT', [j, j + 1], [j + 1]);
        j -= 1;
      }
      if (j >= 0) comparisons += 1;
      arr[j + 1] = key;
      writes += 1;
      sortedSet.add(i);
      pushStep(`Placed ${key} at index ${j + 1}.`, 4, `INSERT @ ${j + 1}`, [], [j + 1]);
    }
  } else if (algo === 'merge') {
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      mergeSort(l, m);
      mergeSort(m + 1, r);

      const left = arr.slice(l, m + 1);
      const right = arr.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        comparisons += 1;
        if (left[i] <= right[j]) {
          arr[k] = left[i++];
        } else {
          arr[k] = right[j++];
        }
        writes += 1;
        pushStep(`Merging range [${l}..${r}]: wrote ${arr[k]} at index ${k}.`, 4, `MERGE [${l}..${r}]`, [k], [k]);
        k += 1;
      }
      while (i < left.length) {
        arr[k] = left[i++];
        writes += 1;
        k += 1;
      }
      while (j < right.length) {
        arr[k] = right[j++];
        writes += 1;
        k += 1;
      }
      if (l === 0 && r === n - 1) {
        for (let idx = 0; idx < n; idx++) sortedSet.add(idx);
      }
    };
    mergeSort(0, n - 1);
  } else if (algo === 'quick') {
    const quickSort = (l: number, r: number) => {
      if (l > r) return;
      if (l === r) {
        sortedSet.add(l);
        return;
      }
      const pivot = arr[r];
      let i = l;
      pushStep(`Partition [${l}..${r}] using pivot ${pivot} at index ${r}.`, 1, `PIVOT ${pivot}`, [r], [], r);
      for (let j = l; j < r; j++) {
        comparisons += 1;
        if (arr[j] < pivot) {
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            writes += 2;
            pushStep(`${arr[i]} < pivot ${pivot} → swapped into left partition [${i}].`, 3, 'PARTITION SWAP', [i, j], [i, j], r);
          }
          i += 1;
        }
      }
      [arr[i], arr[r]] = [arr[r], arr[i]];
      writes += 2;
      sortedSet.add(i);
      pushStep(`Pivot ${pivot} locked into its final sorted slot [${i}]!`, 4, `LOCKED @ ${i}`, [], [i], i);
      quickSort(l, i - 1);
      quickSort(i + 1, r);
    };
    quickSort(0, n - 1);
  } else {
    // Heap sort
    const heapify = (size: number, root: number) => {
      let largest = root;
      const l = 2 * root + 1;
      const r = 2 * root + 2;
      if (l < size) {
        comparisons += 1;
        if (arr[l] > arr[largest]) largest = l;
      }
      if (r < size) {
        comparisons += 1;
        if (arr[r] > arr[largest]) largest = r;
      }
      if (largest !== root) {
        [arr[root], arr[largest]] = [arr[largest], arr[root]];
        writes += 2;
        pushStep(`Max-Heapify: swapped ${arr[largest]} and ${arr[root]}.`, 3, 'SIFT DOWN', [root, largest], [root, largest]);
        heapify(size, largest);
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
    for (let i = n - 1; i > 0; i--) {
      [arr[0], arr[i]] = [arr[i], arr[0]];
      writes += 2;
      sortedSet.add(i);
      pushStep(`Extracted max ${arr[i]} to final slot [${i}].`, 5, `EXTRACT ${arr[i]}`, [0, i], [0, i]);
      heapify(i, 0);
    }
    sortedSet.add(0);
  }

  for (let k = 0; k < n; k++) sortedSet.add(k);
  pushStep(`Sorted complete: [${arr.join(', ')}] (${comparisons} comparisons, ${writes} writes).`, 6, 'SORTED ✓');
  return steps;
}

export interface LinearSortStep extends DsaTraceStep {
  arr: number[];
  counts: number[];
  phase: 'count' | 'place' | 'done';
  activeIdx: number | null;
}

export function generateCountingSortSteps(input: number[]): LinearSortStep[] {
  const arr = input.map((v) => Math.max(0, Math.min(9, v)));
  const counts = new Array<number>(10).fill(0);
  const steps: LinearSortStep[] = [
    {
      arr: [...arr],
      counts: [...counts],
      phase: 'count',
      activeIdx: null,
      activeLine: 0,
      badge: 'COUNT BUCKETS 0..9',
      variables: { n: arr.length },
      narration: `Sort [${arr.join(', ')}] in O(n + k) without ever comparing two elements! First, tally frequencies into buckets 0–9.`,
    },
  ];

  for (let i = 0; i < arr.length; i++) {
    counts[arr[i]] += 1;
    steps.push({
      arr: [...arr],
      counts: [...counts],
      phase: 'count',
      activeIdx: i,
      activeLine: 2,
      badge: `COUNT[${arr[i]}] = ${counts[arr[i]]}`,
      variables: { val: arr[i], bucketCount: counts[arr[i]] },
      narration: `Tally ${arr[i]} → bucket[${arr[i]}] is now ${counts[arr[i]]}.`,
    });
  }

  const out: number[] = [];
  for (let val = 0; val < counts.length; val++) {
    for (let c = 0; c < counts[val]; c++) {
      out.push(val);
    }
  }

  steps.push({
    arr: out,
    counts: [...counts],
    phase: 'done',
    activeIdx: null,
    activeLine: 4,
    badge: 'LINEAR SORT ✓',
    variables: { output: out.join(',') },
    narration: `Read buckets 0→9 in order to produce [${out.join(', ')}] in O(n + k) time!`,
  });

  return steps;
}
