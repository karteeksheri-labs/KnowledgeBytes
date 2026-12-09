import { describe, expect, it } from 'vitest';
import { calculateCapacity } from '@/simulators/engines/estimationEngine';
import {
  assignKeysToRing,
  buildVirtualRing,
  computeLoadDistribution,
} from '@/simulators/engines/consistentHashEngine';
import {
  advanceRateLimiterTick,
  createInitialRateLimiter,
  processRateLimiterRequest,
} from '@/simulators/engines/rateLimiterEngine';
import {
  createInitialLsmState,
  insertIntoBTree,
  insertIntoLsm,
  type BTreeNode,
} from '@/simulators/engines/storageEngine';
import {
  isStrongQuorum,
  performQuorumRead,
  performQuorumWrite,
  type ReplicaNodeState,
} from '@/simulators/engines/quorumEngine';
import {
  appendRaftEntry,
  createInitialRaftCluster,
  triggerRaftElection,
} from '@/simulators/engines/raftEngine';

describe('Simulation Engines', () => {
  it('estimationEngine computes accurate QPS and origin offload', () => {
    const res = calculateCapacity({
      dau: 8_640_000,
      requestsPerUserPerDay: 10,
      readRatioPercent: 80,
      avgPayloadKb: 10,
      cacheHitRatePercent: 90,
      retentionYears: 5,
    });
    expect(res.avgQps).toBeCloseTo(1000, 1);
    expect(res.peakQps).toBeCloseTo(2500, 1);
    // Read QPS = 2000, 10% miss = 200; Write QPS = 500 -> origin = 700
    expect(res.originQps).toBeCloseTo(700, 1);
  });

  it('consistentHashEngine reduces skew with more virtual nodes and limits key movement on scaling', () => {
    const nodes3 = [
      { id: 'a', label: 'A', color: '#000' },
      { id: 'b', label: 'B', color: '#111' },
      { id: 'c', label: 'C', color: '#222' },
    ];
    const nodes4 = [...nodes3, { id: 'd', label: 'D', color: '#333' }];
    const keys = Array.from({ length: 40 }, (_, i) => `k-${i}`);

    const ring3 = buildVirtualRing(nodes3, 16);
    const ring4 = buildVirtualRing(nodes4, 16);
    const a3 = assignKeysToRing(keys, ring3);
    const a4 = assignKeysToRing(keys, ring4);

    let moved = 0;
    for (let i = 0; i < keys.length; i++) {
      if (a3[i].assignedNodeId !== a4[i].assignedNodeId) moved++;
    }
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThan(keys.length * 0.5);

    const dist = computeLoadDistribution(nodes3, a3);
    expect(Object.values(dist.counts).reduce((a, b) => a + b, 0)).toBe(40);
  });

  it('rateLimiterEngine prevents fixed-window boundary doubling in sliding-window mode', () => {
    // Fixed window allows 4 per 5s window
    let fw = createInitialRateLimiter('fixed-window', 4, 1, 5);
    for (let i = 0; i < 4; i++) fw = processRateLimiterRequest(fw, 4.9).state;
    // Flip to t=5.0s -> fixed window resets and lets 4 more pass immediately (8 in 0.1s)
    fw = advanceRateLimiterTick(fw, 0.1, 5.0);
    const fwAfter = processRateLimiterRequest(fw, 5.0);
    expect(fwAfter.allowed).toBe(true);

    // Sliding window blocks burst across boundary
    let sw = createInitialRateLimiter('sliding-window', 4, 1, 5);
    for (let i = 0; i < 4; i++) sw = processRateLimiterRequest(sw, 4.9).state;
    sw = advanceRateLimiterTick(sw, 0.1, 5.0);
    const swAfter = processRateLimiterRequest(sw, 5.0);
    expect(swAfter.allowed).toBe(false);
  });

  it('storageEngine splits B-Tree nodes and compacts LSM SSTables', () => {
    let tree: BTreeNode = { id: 'r', keys: [10, 20, 30], children: [] };
    tree = insertIntoBTree(tree, 40, 3);
    expect(tree.children.length).toBe(2);

    let lsm = createInitialLsmState(4);
    for (let i = 1; i <= 16; i++) {
      lsm = insertIntoLsm(lsm, i);
    }
    expect(lsm.compactions).toBeGreaterThanOrEqual(1);
    expect(lsm.sstables.length).toBe(1);
  });

  it('quorumEngine enforces W + R > N strong freshness invariant', () => {
    const nodes: ReplicaNodeState[] = [
      { id: '1', label: 'R1', version: 1, value: 'old', lagMs: 10, healthy: true },
      { id: '2', label: 'R2', version: 1, value: 'old', lagMs: 10, healthy: true },
      { id: '3', label: 'R3', version: 1, value: 'old', lagMs: 600, healthy: true },
    ];
    expect(isStrongQuorum(3, 2, 2)).toBe(true);
    expect(isStrongQuorum(3, 1, 1)).toBe(false);

    const wRes = performQuorumWrite(nodes, 2, 'new', 1);
    expect(wRes.success).toBe(true);
    const rRes = performQuorumRead(wRes.nodes, 2, 2, true);
    expect(rRes.isStale).toBe(false);
    expect(rRes.value).toBe('new');
  });

  it('raftEngine blocks minority elections and permits majority commits', () => {
    let cluster = createInitialRaftCluster();
    // Split n1,n2 to B (2 nodes) and n3,n4,n5 to A (3 nodes)
    cluster = cluster.map((n, idx) => ({ ...n, partitionGroup: idx < 2 ? 'B' : 'A' }));

    const minorityElection = triggerRaftElection(cluster, 'n2');
    expect(minorityElection.elected).toBe(false);

    const majorityElection = triggerRaftElection(cluster, 'n3');
    expect(majorityElection.elected).toBe(true);

    const commitRes = appendRaftEntry(majorityElection.nodes);
    expect(commitRes.committed).toBe(true);
  });
});
