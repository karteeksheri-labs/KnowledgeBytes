import { describe, expect, it } from 'vitest';
import {
  computeBigOComparison,
  evaluateBitOp,
  generateGcdSteps,
  generateSieveSteps,
  generateXorSingleNumberSteps,
} from '@/simulators/dsa/engines/module1Engines';
import {
  generateArrayShiftSteps,
  generateBalancedBracketsSteps,
  generateLinkedListReverseSteps,
  generateSlidingWindowUniqueSteps,
  generateTwoPointersPairSteps,
} from '@/simulators/dsa/engines/module2Engines';
import {
  generateBinarySearchSteps,
  generateComparisonSortSteps,
  generateCountingSortSteps,
  generateHashTableSteps,
} from '@/simulators/dsa/engines/module3Engines';
import {
  buildTrie,
  computeKmpLps,
  generateBinaryTreeTraversalSteps,
  generateKmpSearchSteps,
  generateMinHeapExtractSteps,
  generateMinHeapInsertSteps,
  getBstHeight,
  insertBstNode,
  queryTriePrefix,
  type BstNode,
} from '@/simulators/dsa/engines/module4Engines';
import {
  generateFenwickPrefixSteps,
  generateSegmentQuerySteps,
  simulateBloomFilter,
} from '@/simulators/dsa/engines/module5Engines';
import {
  computeMst,
  generateGraphTraversalSteps,
  generateKahnTopoSteps,
  solveGridPathfinding,
  UnionFind,
} from '@/simulators/dsa/engines/module6Engines';
import {
  buildHuffmanCodes,
  generateNQueensSteps,
  selectMaxActivitiesGreedy,
} from '@/simulators/dsa/engines/module7Engines';
import {
  analyzeStairsDp,
  generateCoinChangeSteps,
  solveEditDistance,
  solveKnapsack,
  solveLcs,
} from '@/simulators/dsa/engines/module8Engines';

describe('DSA Deterministic Algorithm Engines', () => {
  it('Module 1: Big-O, Bitwise XOR, Sieve & GCD produce accurate outputs', () => {
    const bigO = computeBigOComparison(100);
    expect(bigO[0].ops).toBe(1);
    expect(bigO[4].ops).toBe(10000);
    expect(evaluateBitOp(12, 10, 'XOR')).toBe(6);

    const xorSteps = generateXorSingleNumberSteps([4, 1, 2, 1, 2]);
    expect(xorSteps[xorSteps.length - 1].acc).toBe(4);

    const sieveSteps = generateSieveSteps(20);
    expect(sieveSteps[sieveSteps.length - 1].primes).toEqual([2, 3, 5, 7, 11, 13, 17, 19]);

    const gcdSteps = generateGcdSteps(48, 18);
    expect(gcdSteps[gcdSteps.length - 1].a).toBe(6);
  });

  it('Module 2: Arrays, Two Pointers, Sliding Window, Linked List & Brackets', () => {
    const shiftSteps = generateArrayShiftSteps([10, 20, 30], 1, 99);
    expect(shiftSteps[shiftSteps.length - 1].arr).toEqual([10, 99, 20, 30]);

    const tp = generateTwoPointersPairSteps([2, 5, 8, 12, 16, 21], 28);
    expect(tp[tp.length - 1].found).toBe(true);

    const sw = generateSlidingWindowUniqueSteps('ABCABCBB');
    expect(sw[sw.length - 1].bestLen).toBe(3);

    const ll = generateLinkedListReverseSteps([10, 20, 30]);
    expect(ll[ll.length - 1].reversedLinks).toEqual([0, 1, 2]);

    const brValid = generateBalancedBracketsSteps('{[()]}');
    expect(brValid[brValid.length - 1].validSoFar).toBe(true);
    const brInvalid = generateBalancedBracketsSteps('({[)]}');
    expect(brInvalid[brInvalid.length - 1].validSoFar).toBe(false);
  });

  it('Module 3: Hash Table, Binary Search & All Sorting Algorithms', () => {
    const ht = generateHashTableSteps(['alice', 'bob', 'carol', 'dave'], 5, 'probing');
    const placed = ht[ht.length - 1].buckets.reduce((acc, b) => acc + b.chain.length, 0);
    expect(placed).toBe(4);

    const arr = [3, 7, 11, 15, 19, 23, 28, 34, 41, 47, 52, 58, 64, 71, 80, 92];
    const bs = generateBinarySearchSteps(arr, 58);
    const lastBs = bs[bs.length - 1];
    expect(lastBs.foundIdx).toBe(11);
    expect(lastBs.comparisons).toBeLessThanOrEqual(5);

    const unsorted = [46, 18, 72, 29, 61, 12, 54, 37];
    for (const algo of ['bubble', 'insertion', 'merge', 'quick', 'heap'] as const) {
      const sortSteps = generateComparisonSortSteps(unsorted, algo);
      expect(sortSteps[sortSteps.length - 1].arr).toEqual([12, 18, 29, 37, 46, 54, 61, 72]);
    }

    const cs = generateCountingSortSteps([4, 2, 2, 8, 3, 1]);
    expect(cs[cs.length - 1].arr).toEqual([1, 2, 2, 3, 4, 8]);
  });

  it('Module 4: Binary Trees, AVL Balancing, Min-Heap, Trie & KMP', () => {
    const inorder = generateBinaryTreeTraversalSteps([40, 20, 60, 10, 30, 50, 70], 'inorder');
    expect(inorder[inorder.length - 1].output).toEqual([10, 20, 30, 40, 50, 60, 70]);

    let skewed: BstNode | null = null;
    let avl: BstNode | null = null;
    for (const v of [10, 20, 30, 40, 50, 60, 70]) {
      skewed = insertBstNode(skewed, v, false).root;
      avl = insertBstNode(avl, v, true).root;
    }
    expect(getBstHeight(skewed)).toBe(7);
    expect(getBstHeight(avl)).toBe(3);

    const heapIns = generateMinHeapInsertSteps([5, 12, 18, 25], 3);
    expect(heapIns[heapIns.length - 1].heap[0]).toBe(3);
    const heapExt = generateMinHeapExtractSteps([3, 5, 18, 25, 12]);
    expect(heapExt[heapExt.length - 1].heap[0]).toBe(5);

    const trie = buildTrie(['app', 'apple', 'apply', 'bat']);
    expect(queryTriePrefix(trie, 'app').completions).toEqual(['app', 'apple', 'apply']);

    expect(computeKmpLps('ABABAC')).toEqual([0, 0, 1, 2, 3, 0]);
    const kmp = generateKmpSearchSteps('ABABDABACDABABCABAB', 'ABABCABAB');
    expect(kmp[kmp.length - 1].matches).toEqual([10]);
  });

  it('Module 5: Segment Tree, Fenwick Tree & Bloom Filter', () => {
    const arr = [2, 5, 1, 4, 9, 3, 6, 8];
    const seg = generateSegmentQuerySteps(arr, 1, 5);
    expect(seg[seg.length - 1].runningSum).toBe(5 + 1 + 4 + 9 + 3);

    const bit = generateFenwickPrefixSteps([3, 2, -1, 6, 5, 4, -3, 3], 6);
    expect(bit[bit.length - 1].sum).toBe(3 + 2 - 1 + 6 + 5 + 4);

    const bloom = simulateBloomFilter(['github.com', 'stripe.com'], 32, 'github.com');
    expect(bloom.mightExist).toBe(true);
  });

  it('Module 6: Graph BFS, A*, Kahn Topo Sort, DSU & Kruskal/Prim MST', () => {
    const bfs = generateGraphTraversalSteps(
      [
        { id: 'A', x: 0, y: 0 },
        { id: 'B', x: 1, y: 0 },
        { id: 'C', x: 2, y: 0 },
      ],
      [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
      ],
      'A',
      'bfs'
    );
    expect(bfs[bfs.length - 1].distances['C']).toBe(2);

    const pathRes = solveGridPathfinding(4, 4, new Set(['1,1', '2,1']), {}, [0, 0], [0, 3], 'astar');
    expect(pathRes.path[0]).toBe('0,0');
    expect(pathRes.path[pathRes.path.length - 1]).toBe('0,3');

    const topoOk = generateKahnTopoSteps(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]);
    expect(topoOk[topoOk.length - 1].hasCycle).toBe(false);
    expect(topoOk[topoOk.length - 1].order).toEqual(['A', 'B', 'C']);

    const topoCycle = generateKahnTopoSteps(['A', 'B'], [['A', 'B'], ['B', 'A']]);
    expect(topoCycle[topoCycle.length - 1].hasCycle).toBe(true);

    const dsu = new UnionFind(4);
    expect(dsu.union(0, 1)).toBe(true);
    expect(dsu.union(0, 1)).toBe(false);
    expect(dsu.components).toBe(3);

    const edges = [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'C', weight: 1 },
    ];
    expect(computeMst(['A', 'B', 'C'], edges, 'kruskal').totalWeight).toBe(3);
    expect(computeMst(['A', 'B', 'C'], edges, 'prim').totalWeight).toBe(3);
  });

  it('Module 7 & 8: N-Queens, Greedy, Huffman & DP', () => {
    const nq = generateNQueensSteps(4);
    const finalQueens = nq[nq.length - 1].queens;
    expect(nq[nq.length - 1].solved).toBe(true);
    expect(finalQueens.every((c) => c >= 0)).toBe(true);

    const acts = selectMaxActivitiesGreedy([
      { id: '1', start: 0, end: 10 },
      { id: '2', start: 1, end: 3 },
      { id: '3', start: 4, end: 6 },
    ]);
    expect(acts.map((a) => a.id)).toEqual(['2', '3']);

    const huf = buildHuffmanCodes('AAAAABBC');
    expect(huf.huffmanBits).toBeLessThan(huf.fixedBits);

    const stairs = analyzeStairsDp(7);
    expect(stairs.ways).toBe(21);
    expect(stairs.memoCalls).toBe(8);
    expect(stairs.naiveCalls).toBeGreaterThan(stairs.memoCalls);

    const cc = generateCoinChangeSteps([1, 2, 5], 11);
    expect(cc[cc.length - 1].dp[11]).toBe(3);

    const ks = solveKnapsack(
      [
        { name: 'A', weight: 3, value: 40 },
        { name: 'B', weight: 2, value: 30 },
        { name: 'C', weight: 4, value: 55 },
      ],
      5
    );
    expect(ks.maxValue).toBe(70);

    expect(solveLcs('ABCDE', 'ACE').subsequence).toBe('ACE');
    expect(solveEditDistance('HORSE', 'ROS').distance).toBe(3);
  });
});
