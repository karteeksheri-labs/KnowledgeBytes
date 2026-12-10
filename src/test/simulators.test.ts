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
import {
  analyzeDistributedTrace,
  calculateObjectStorageProfile,
  calculateSloAndTailHedging,
  computeProtocolMetrics,
  createInitialPaymentState,
  evaluateAuthFlow,
  evaluateFencingLockWrite,
  matchGeospatialDispatch,
  mintSnowflakeId,
  processPaymentLedgerTx,
  processTicketBookingAttempt,
  runHybridSearchQuery,
  simulateCellAndMultiRegion,
  simulateLlmRagGateway,
  simulateOltpVsColumnarOlap,
  simulateVideoStreamingPipeline,
} from '@/simulators/engines/systemDesignEngines';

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

  it('systemDesignEngines model all 14 new System Design labs deterministically', () => {
    const rest = computeProtocolMetrics('rest', 12, 65);
    const grpc = computeProtocolMetrics('grpc', 12, 65);
    expect(rest.roundTrips).toBeGreaterThan(grpc.roundTrips);
    expect(grpc.payloadBytes).toBeLessThan(rest.payloadBytes);

    const jwtRevoked = evaluateAuthFlow({
      mode: 'jwt-stateless',
      tokenRevoked: true,
      secondsSinceIssue: 100,
      refreshReused: false,
      mtlsEnabled: true,
      internalHopUnsigned: false,
    });
    expect(jwtRevoked.allowed).toBe(true);
    const replay = evaluateAuthFlow({
      mode: 'short-jwt-refresh',
      tokenRevoked: false,
      secondsSinceIssue: 10,
      refreshReused: true,
      mtlsEnabled: true,
      internalHopUnsigned: false,
    });
    expect(replay.allowed).toBe(false);
    expect(replay.replayAlertTriggered).toBe(true);

    const searchRes = runHybridSearchQuery('raft quorum', [0.9, 0.2, 0.1], 96);
    expect(searchRes.rows[0].id).toBe('d1');
    expect(searchRes.recallPercent).toBeGreaterThan(90);

    const ec = calculateObjectStorageProfile({
      redundancyMode: 'erasure-coding',
      dataShardsK: 6,
      parityShardsM: 3,
      failedShards: 3,
      uploadViaPresignedUrl: true,
      concurrentUploads: 40,
      fileSizeMb: 48,
    });
    expect(ec.storageMultiplier).toBe(1.5);
    expect(ec.recoverable).toBe(true);

    const cdc = simulateOltpVsColumnarOlap({
      totalRowsMillions: 10,
      totalColumns: 24,
      queriedColumns: 2,
      runAnalyticsOnOltp: false,
      cdcBatchMs: 300,
    });
    expect(cdc.scanReductionFactor).toBeGreaterThan(10);

    const sf = mintSnowflakeId(1_733_850_000_000, 42, 7);
    expect(sf.workerId).toBe(42);
    expect(sf.sequence).toBe(7);
    const fenced = evaluateFencingLockWrite({
      useFencingTokens: true,
      clientToken: 33,
      currentMaxSeenToken: 34,
      clientPausedInGc: true,
    });
    expect(fenced.accepted).toBe(false);

    const slo = calculateSloAndTailHedging({
      targetSloPct: 99.9,
      serialDeps: 5,
      perServiceAvailPct: 99.9,
      currentOutageMinutes: 50,
      fanoutCalls: 25,
      hedgedRequestsEnabled: true,
    });
    expect(slo.burnRateMultiplier).toBeGreaterThan(1);
    expect(slo.effectiveP99Ms).toBeLessThan(100);

    const trace = analyzeDistributedTrace({
      nPlusOneBug: false,
      samplingMode: 'tail-based',
      hasErrorSpan: true,
    });
    expect(trace.errorsCapturedPct).toBe(100);

    const cell = simulateCellAndMultiRegion({
      architecture: 'cellular',
      cellCount: 10,
      replicationMode: 'active-active',
      regionDown: true,
      schemaStep: 'expand-contract',
    });
    expect(cell.tenantsAffectedPct).toBe(10);
    expect(cell.safeZeroDowntimeMigration).toBe(true);

    const abr = simulateVideoStreamingPipeline({
      bandwidthMbps: 4,
      videoDurationMin: 20,
      parallelDagWorkers: 12,
      adaptiveBitrateEnabled: true,
    });
    expect(abr.selectedRendition).toBe('720p');
    expect(abr.rebufferingRisk).toBe(false);

    let pay = createInitialPaymentState();
    const p1 = processPaymentLedgerTx(pay, {
      idempotencyKey: 'k1',
      enforceIdempotency: true,
      amountCents: 5000,
      feeCents: 175,
    });
    pay = p1.state;
    const p2 = processPaymentLedgerTx(pay, {
      idempotencyKey: 'k1',
      enforceIdempotency: true,
      amountCents: 5000,
      feeCents: 175,
    });
    expect(p2.deduplicated).toBe(true);
    expect(p2.state.chargeCount).toBe(1);
    expect(p2.state.netImbalanceCents).toBe(0);

    const geo = matchGeospatialDispatch({
      riderX: 2,
      riderY: 2,
      drivers: [{ id: 'D1', x: 2, y: 3, available: true }],
      atomicDriverLock: true,
      simultaneousRiderRequests: 2,
    });
    expect(geo.matchedDriverId).toBe('D1');
    expect(geo.doubleDispatched).toBe(false);

    const seat1 = processTicketBookingAttempt({
      seats: [{ id: 'A1', status: 'available', owner: null, expiresAtTick: null, version: 1 }],
      seatId: 'A1',
      buyer: 'Alice',
      mode: 'cas-lease',
      currentTick: 1,
    });
    expect(seat1.ok).toBe(true);
    const seat2 = processTicketBookingAttempt({
      seats: seat1.seats,
      seatId: 'A1',
      buyer: 'Bob',
      mode: 'cas-lease',
      currentTick: 2,
    });
    expect(seat2.ok).toBe(false);

    const llm = simulateLlmRagGateway({
      similarityScore: 0.95,
      cacheThreshold: 0.92,
      semanticCacheEnabled: true,
      promptTokens: 1200,
      remainingTpmBudget: 4000,
      primaryModelDown: false,
    });
    expect(llm.status).toBe('200-cache');
    expect(llm.estimatedCostUsd).toBe(0);
  });
});
