// Deterministic simulation engines for the 14 new System Design interactive labs.

// 1. API Protocols (REST vs GraphQL vs gRPC vs SSE)
export type ApiProtocolMode = 'rest' | 'graphql' | 'grpc' | 'sse';

export interface ProtocolMetrics {
  mode: ApiProtocolMode;
  roundTrips: number;
  payloadBytes: number;
  serializationMs: number;
  totalLatencyMs: number;
  overfetchPercent: number;
}

export function computeProtocolMetrics(
  mode: ApiProtocolMode,
  entityCount: number,
  rttMs: number,
  neededFieldsRatio = 0.28
): ProtocolMetrics {
  const safeCount = Math.max(1, entityCount);
  const fullJsonPerEntity = 840; // bytes
  if (mode === 'rest') {
    // 1 initial profile fetch + N+1 waterfall capped into 2 sequential batches over HTTP/1.1
    const roundTrips = 2 + Math.min(4, Math.ceil(safeCount / 3));
    const payloadBytes = Math.round(safeCount * fullJsonPerEntity + 420);
    const serializationMs = Number((payloadBytes / 24000).toFixed(1));
    return {
      mode,
      roundTrips,
      payloadBytes,
      serializationMs,
      totalLatencyMs: Math.round(roundTrips * rttMs + serializationMs + safeCount * 1.4),
      overfetchPercent: Math.round((1 - neededFieldsRatio) * 100),
    };
  }
  if (mode === 'graphql') {
    const roundTrips = 1;
    const payloadBytes = Math.round(safeCount * fullJsonPerEntity * neededFieldsRatio + 280);
    const serializationMs = Number((payloadBytes / 22000 + 1.8).toFixed(1));
    return {
      mode,
      roundTrips,
      payloadBytes,
      serializationMs,
      totalLatencyMs: Math.round(rttMs + serializationMs + 2),
      overfetchPercent: 0,
    };
  }
  if (mode === 'grpc') {
    // HTTP/2 multiplexed + Protobuf binary (~38% size of JSON)
    const roundTrips = 1;
    const payloadBytes = Math.round((safeCount * fullJsonPerEntity * neededFieldsRatio + 180) * 0.38);
    const serializationMs = Number((payloadBytes / 95000 + 0.3).toFixed(1));
    return {
      mode,
      roundTrips,
      payloadBytes,
      serializationMs,
      totalLatencyMs: Math.round(rttMs + serializationMs),
      overfetchPercent: 0,
    };
  }
  // SSE / Stream push after initial handshake
  const payloadBytes = Math.round(safeCount * 180);
  const serializationMs = 0.4;
  return {
    mode: 'sse',
    roundTrips: 0, // persistent stream push
    payloadBytes,
    serializationMs,
    totalLatencyMs: Math.round(rttMs * 0.5 + serializationMs),
    overfetchPercent: 0,
  };
}

// 2. Auth, OAuth2, JWT & Zero-Trust mTLS
export type AuthMode = 'jwt-stateless' | 'session-redis' | 'short-jwt-refresh';

export interface AuthEvaluationResult {
  allowed: boolean;
  reason: string;
  dbOrRedisHits: number;
  revocationLagSeconds: number;
  replayAlertTriggered: boolean;
}

export function evaluateAuthFlow(params: {
  mode: AuthMode;
  tokenRevoked: boolean;
  secondsSinceIssue: number;
  refreshReused: boolean;
  mtlsEnabled: boolean;
  internalHopUnsigned: boolean;
}): AuthEvaluationResult {
  if (params.internalHopUnsigned && params.mtlsEnabled) {
    return {
      allowed: false,
      reason: 'Zero-Trust mTLS rejected internal service call: missing valid SPIFFE client certificate.',
      dbOrRedisHits: 0,
      revocationLagSeconds: 0,
      replayAlertTriggered: false,
    };
  }

  if (params.mode === 'jwt-stateless') {
    // Long-lived 60m stateless JWT ignores revocation until expiry!
    const expired = params.secondsSinceIssue >= 3600;
    if (expired) {
      return {
        allowed: false,
        reason: 'Stateless JWT expired after 3600s.',
        dbOrRedisHits: 0,
        revocationLagSeconds: 3600,
        replayAlertTriggered: false,
      };
    }
    return {
      allowed: true,
      reason: params.tokenRevoked
        ? 'SECURITY RISK: User logged out/revoked, but stateless JWT remains valid until 3600s expiry!'
        : 'JWT signature verified locally with 0 Redis hops.',
      dbOrRedisHits: 0,
      revocationLagSeconds: Math.max(0, 3600 - params.secondsSinceIssue),
      replayAlertTriggered: false,
    };
  }

  if (params.mode === 'session-redis') {
    if (params.tokenRevoked) {
      return {
        allowed: false,
        reason: 'Instant revocation: Redis session key deleted; gateway rejected token immediately.',
        dbOrRedisHits: 1,
        revocationLagSeconds: 0,
        replayAlertTriggered: false,
      };
    }
    return {
      allowed: true,
      reason: 'Opaque session validated via central Redis lookup (1 network hop).',
      dbOrRedisHits: 1,
      revocationLagSeconds: 0,
      replayAlertTriggered: false,
    };
  }

  // short-jwt-refresh (5 min access JWT + rotating refresh token family)
  if (params.refreshReused) {
    return {
      allowed: false,
      reason: 'BREACH CONTAINED: Stolen refresh token reuse detected! Entire token family invalidated.',
      dbOrRedisHits: 1,
      revocationLagSeconds: 0,
      replayAlertTriggered: true,
    };
  }
  const accessExpired = params.secondsSinceIssue >= 300;
  if (params.tokenRevoked && accessExpired) {
    return {
      allowed: false,
      reason: 'Access JWT expired (<300s) and refresh token was revoked cleanly.',
      dbOrRedisHits: 1,
      revocationLagSeconds: 0,
      replayAlertTriggered: false,
    };
  }
  return {
    allowed: true,
    reason: params.tokenRevoked
      ? 'Revocation bounded to <=300s short-lived access JWT window.'
      : 'Short-lived JWT verified locally; refresh rotation stays healthy.',
    dbOrRedisHits: accessExpired ? 1 : 0,
    revocationLagSeconds: Math.max(0, 300 - params.secondsSinceIssue),
    replayAlertTriggered: false,
  };
}

// 3. Full-Text Search (BM25) + Vector (HNSW) + Hybrid RRF
export interface SearchDoc {
  id: string;
  title: string;
  text: string;
  vector: [number, number, number]; // [distributed-systems, storage-io, ai-ml]
}

export const SAMPLE_SEARCH_DOCS: SearchDoc[] = [
  {
    id: 'd1',
    title: 'Raft Consensus & Leader Election',
    text: 'raft consensus leader election quorum log replication terms',
    vector: [0.95, 0.25, 0.05],
  },
  {
    id: 'd2',
    title: 'LSM-Tree Compaction & SSTables',
    text: 'lsm tree memtable sstable bloom filter sequential disk compaction',
    vector: [0.35, 0.96, 0.08],
  },
  {
    id: 'd3',
    title: 'Semantic Vector Search With HNSW',
    text: 'hnsw graph approximate nearest neighbor embeddings semantic retrieval',
    vector: [0.22, 0.45, 0.94],
  },
  {
    id: 'd4',
    title: 'Distributed KV Quorum Storage',
    text: 'distributed storage replication quorum consensus dynamo read repair',
    vector: [0.82, 0.85, 0.1],
  },
  {
    id: 'd5',
    title: 'RAG Gateway Token Caching',
    text: 'llm rag semantic cache embeddings cosine similarity gateway',
    vector: [0.4, 0.3, 0.96],
  },
];

function cosineSim(a: [number, number, number], b: [number, number, number]): number {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const magA = Math.hypot(a[0], a[1], a[2]);
  const magB = Math.hypot(b[0], b[1], b[2]);
  return magA === 0 || magB === 0 ? 0 : dot / (magA * magB);
}

export interface SearchRankRow {
  id: string;
  title: string;
  bm25Score: number;
  vectorScore: number;
  rrfScore: number;
}

export function runHybridSearchQuery(
  query: string,
  intentVector: [number, number, number],
  efSearch: number
): { rows: SearchRankRow[]; recallPercent: number; latencyMs: number } {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const raw = SAMPLE_SEARCH_DOCS.map((doc) => {
    const tokens = doc.text.toLowerCase().split(/\s+/);
    let bm25 = 0;
    for (const t of terms) {
      const freq = tokens.filter((tk) => tk === t || tk.includes(t)).length;
      if (freq > 0) {
        bm25 += (freq * 2.2) / (freq + 1.2);
      }
    }
    const vec = cosineSim(intentVector, doc.vector);
    return { id: doc.id, title: doc.title, bm25Score: Number(bm25.toFixed(3)), vectorScore: Number(vec.toFixed(3)) };
  });

  const bm25Sorted = [...raw].sort((a, b) => b.bm25Score - a.bm25Score);
  const vecSorted = [...raw].sort((a, b) => b.vectorScore - a.vectorScore);
  const k = 60;

  const rows: SearchRankRow[] = raw
    .map((item) => {
      const rBm25 = item.bm25Score > 0 ? bm25Sorted.findIndex((x) => x.id === item.id) + 1 : 99;
      const rVec = vecSorted.findIndex((x) => x.id === item.id) + 1;
      const rrf = (item.bm25Score > 0 ? 1 / (k + rBm25) : 0) + 1 / (k + rVec);
      return { ...item, rrfScore: Number((rrf * 100).toFixed(2)) };
    })
    .sort((a, b) => b.rrfScore - a.rrfScore);

  const clampedEf = Math.max(8, Math.min(256, efSearch));
  const recallPercent = Math.min(99.5, Number((74 + 25.5 * (1 - Math.exp(-clampedEf / 48))).toFixed(1)));
  const latencyMs = Number((2.2 + clampedEf * 0.14).toFixed(1));

  return { rows, recallPercent, latencyMs };
}

// 4. Object / Blob Storage & Erasure Coding
export interface ObjectStorageProfile {
  storageMultiplier: number;
  storedTbFor100TbRaw: number;
  maxFailedShardsTolerated: number;
  recoverable: boolean;
  apiGatewayMemoryMb: number;
}

export function calculateObjectStorageProfile(params: {
  redundancyMode: '3x-replication' | 'erasure-coding';
  dataShardsK: number;
  parityShardsM: number;
  failedShards: number;
  uploadViaPresignedUrl: boolean;
  concurrentUploads: number;
  fileSizeMb: number;
}): ObjectStorageProfile {
  const k = Math.max(2, params.dataShardsK);
  const m = Math.max(1, params.parityShardsM);

  const storageMultiplier =
    params.redundancyMode === '3x-replication' ? 3 : Number(((k + m) / k).toFixed(2));
  const maxFailedShardsTolerated = params.redundancyMode === '3x-replication' ? 2 : m;
  const recoverable = params.failedShards <= maxFailedShardsTolerated;
  const apiGatewayMemoryMb = params.uploadViaPresignedUrl
    ? Math.max(4, Math.round(params.concurrentUploads * 0.25)) // metadata JSON only
    : Math.round(params.concurrentUploads * params.fileSizeMb);

  return {
    storageMultiplier,
    storedTbFor100TbRaw: Math.round(100 * storageMultiplier),
    maxFailedShardsTolerated,
    recoverable,
    apiGatewayMemoryMb,
  };
}

// 5. OLTP vs OLAP, CDC & Columnar Lakehouse
export interface OltpOlapComparison {
  oltpPagesScanned: number;
  olapPagesScanned: number;
  oltpP99ImpactMs: number;
  cdcLagMs: number;
  scanReductionFactor: number;
}

export function simulateOltpVsColumnarOlap(params: {
  totalRowsMillions: number;
  totalColumns: number;
  queriedColumns: number;
  runAnalyticsOnOltp: boolean;
  cdcBatchMs: number;
}): OltpOlapComparison {
  const rowsM = Math.max(1, params.totalRowsMillions);
  const cols = Math.max(4, params.totalColumns);
  const qCols = Math.max(1, Math.min(cols, params.queriedColumns));

  // Row store reads all columns on every 8KB page; columnar reads only qCols with ~4x RLE/Zstd compression
  const oltpPagesScanned = Math.round(rowsM * cols * 120);
  const olapPagesScanned = Math.max(1, Math.round((rowsM * qCols * 120) / 4));
  const scanReductionFactor = Number((oltpPagesScanned / olapPagesScanned).toFixed(1));
  const oltpP99ImpactMs = params.runAnalyticsOnOltp
    ? Math.round(18 + rowsM * 14) // buffer pool eviction storm
    : 6;

  return {
    oltpPagesScanned,
    olapPagesScanned,
    oltpP99ImpactMs,
    cdcLagMs: params.runAnalyticsOnOltp ? 0 : params.cdcBatchMs + 45,
    scanReductionFactor,
  };
}

// 6. Logical Clocks, Snowflake IDs & Distributed Locks w/ Fencing Tokens
export interface SnowflakeDecoded {
  idString: string;
  timestampMs: number;
  workerId: number;
  sequence: number;
}

export function mintSnowflakeId(timestampOffsetMs: number, workerId: number, sequence: number): SnowflakeDecoded {
  const t = BigInt(Math.max(0, Math.floor(timestampOffsetMs))) & ((1n << 41n) - 1n);
  const w = BigInt(Math.max(0, Math.min(1023, workerId))) & 0x3ffn;
  const s = BigInt(Math.max(0, Math.min(4095, sequence))) & 0xfffn;
  const raw = (t << 22n) | (w << 12n) | s;
  return {
    idString: raw.toString(),
    timestampMs: Number(t),
    workerId: Number(w),
    sequence: Number(s),
  };
}

export interface FencingLockOutcome {
  accepted: boolean;
  dataCorruptionRisk: boolean;
  maxSeenToken: number;
  reason: string;
}

export function evaluateFencingLockWrite(params: {
  useFencingTokens: boolean;
  clientToken: number;
  currentMaxSeenToken: number;
  clientPausedInGc: boolean;
}): FencingLockOutcome {
  if (!params.useFencingTokens) {
    // Naive lease without fencing allows stale paused client to overwrite newer lock holder!
    return {
      accepted: true,
      dataCorruptionRisk: params.clientPausedInGc,
      maxSeenToken: Math.max(params.currentMaxSeenToken, params.clientToken),
      reason: params.clientPausedInGc
        ? 'SPLIT-BRAIN CORRUPTION: Zombie client woke from GC pause after lease expired and overwrote Client B’s data!'
        : 'Write accepted without fencing validation.',
    };
  }

  if (params.clientToken < params.currentMaxSeenToken) {
    return {
      accepted: false,
      dataCorruptionRisk: false,
      maxSeenToken: params.currentMaxSeenToken,
      reason: `FENCING REJECTED: Storage saw token #${params.clientToken} < current max #${params.currentMaxSeenToken}. Zombie write blocked safely!`,
    };
  }

  return {
    accepted: true,
    dataCorruptionRisk: false,
    maxSeenToken: params.clientToken,
    reason: `Fenced write committed cleanly with monotonic token #${params.clientToken}.`,
  };
}

// 7. SLOs, Error Budgets & Tail-Latency Hedging
export interface SloAndHedgingMetrics {
  compositeAvailabilityPct: number;
  monthlyErrorBudgetMinutes: number;
  burnRateMultiplier: number;
  fanoutTailExceedPct: number;
  effectiveP99Ms: number;
  extraTrafficPct: number;
}

export function calculateSloAndTailHedging(params: {
  targetSloPct: number;
  serialDeps: number;
  perServiceAvailPct: number;
  currentOutageMinutes: number;
  fanoutCalls: number;
  hedgedRequestsEnabled: boolean;
}): SloAndHedgingMetrics {
  const pAvail = Math.min(0.99999, Math.max(0.9, params.perServiceAvailPct / 100));
  const composite = Math.pow(pAvail, Math.max(1, params.serialDeps)) * 100;
  const totalMinutes30d = 30 * 24 * 60; // 43,200 mins
  const monthlyErrorBudgetMinutes = Number(
    ((1 - params.targetSloPct / 100) * totalMinutes30d).toFixed(2)
  );
  const burnRateMultiplier =
    monthlyErrorBudgetMinutes > 0
      ? Number((params.currentOutageMinutes / monthlyErrorBudgetMinutes).toFixed(2))
      : 0;

  // Fanout across N parallel RPCs each with 1% slow tail (p99 = 240ms vs p50 = 18ms)
  const slowProbSingle = params.hedgedRequestsEnabled ? 0.0012 : 0.01;
  const fanoutTailExceedPct = Number(
    ((1 - Math.pow(1 - slowProbSingle, Math.max(1, params.fanoutCalls))) * 100).toFixed(1)
  );
  const effectiveP99Ms = params.hedgedRequestsEnabled
    ? Math.round(48 + params.fanoutCalls * 0.4) // hedged at p95 ~45ms cuts p99 dramatically
    : Math.round(210 + params.fanoutCalls * 1.8);

  return {
    compositeAvailabilityPct: Number(composite.toFixed(3)),
    monthlyErrorBudgetMinutes,
    burnRateMultiplier,
    fanoutTailExceedPct,
    effectiveP99Ms,
    extraTrafficPct: params.hedgedRequestsEnabled ? 5 : 0,
  };
}

// 8. Distributed Tracing & Observability
export interface TraceSpan {
  id: string;
  service: string;
  operation: string;
  startMs: number;
  durationMs: number;
  status: 'ok' | 'error';
}

export interface TraceAnalysis {
  spans: TraceSpan[];
  totalDurationMs: number;
  criticalService: string;
  criticalSharePct: number;
  errorsCapturedPct: number;
}

export function analyzeDistributedTrace(params: {
  nPlusOneBug: boolean;
  samplingMode: 'head-1pct' | 'tail-based';
  hasErrorSpan: boolean;
}): TraceAnalysis {
  const spans: TraceSpan[] = [
    { id: 's1', service: 'api-gateway', operation: 'GET /checkout', startMs: 0, durationMs: 6, status: 'ok' },
    { id: 's2', service: 'auth-svc', operation: 'Verify JWT', startMs: 6, durationMs: 8, status: 'ok' },
  ];

  let cursor = 14;
  if (params.nPlusOneBug) {
    for (let i = 1; i <= 5; i++) {
      spans.push({
        id: `db-${i}`,
        service: 'inventory-db',
        operation: `SELECT item #${i}`,
        startMs: cursor,
        durationMs: 28,
        status: i === 5 && params.hasErrorSpan ? 'error' : 'ok',
      });
      cursor += 28;
    }
  } else {
    spans.push({
      id: 'db-batch',
      service: 'inventory-db',
      operation: 'SELECT WHERE id IN (1..5)',
      startMs: cursor,
      durationMs: 22,
      status: params.hasErrorSpan ? 'error' : 'ok',
    });
    cursor += 22;
  }

  spans.push({
    id: 'pay',
    service: 'payment-svc',
    operation: 'Authorize Card',
    startMs: cursor,
    durationMs: 42,
    status: 'ok',
  });
  const totalDurationMs = cursor + 42;
  const invTime = params.nPlusOneBug ? 140 : 22;
  const criticalService = params.nPlusOneBug ? 'inventory-db (N+1)' : 'payment-svc';
  const criticalSharePct = Math.round(((params.nPlusOneBug ? invTime : 42) / totalDurationMs) * 100);

  return {
    spans,
    totalDurationMs,
    criticalService,
    criticalSharePct,
    errorsCapturedPct: params.samplingMode === 'tail-based' ? 100 : 1,
  };
}

// 9. Multi-Region Active-Active & Cell-Based Architecture
export interface CellRegionOutcome {
  tenantsAffectedPct: number;
  rpoSeconds: number;
  rtoSeconds: number;
  safeZeroDowntimeMigration: boolean;
  statusMessage: string;
}

export function simulateCellAndMultiRegion(params: {
  architecture: 'monolith-shared' | 'cellular';
  cellCount: number;
  replicationMode: 'active-passive' | 'active-active';
  regionDown: boolean;
  schemaStep: 'destructive-drop' | 'expand-contract';
}): CellRegionOutcome {
  const cells = Math.max(2, params.cellCount);
  const tenantsAffectedPct =
    params.architecture === 'monolith-shared'
      ? 100
      : Number((100 / cells).toFixed(1));

  const rpoSeconds = !params.regionDown
    ? 0
    : params.replicationMode === 'active-active'
    ? 0
    : 15;
  const rtoSeconds = !params.regionDown
    ? 0
    : params.replicationMode === 'active-active'
    ? 2
    : 45;

  const safeZeroDowntimeMigration = params.schemaStep === 'expand-contract';
  const statusMessage =
    params.architecture === 'monolith-shared'
      ? 'Poison-pill tenant saturated shared DB pool: 100% of customers degraded!'
      : `Cell isolation contained poison-pill impact to Cell #1 (${tenantsAffectedPct}% of tenants); other ${cells - 1} cells stayed 100% green.`;

  return {
    tenantsAffectedPct,
    rpoSeconds,
    rtoSeconds,
    safeZeroDowntimeMigration,
    statusMessage,
  };
}

// 10. Video Streaming & Transcoding Pipeline (ABR)
export interface VideoAbrMetrics {
  selectedRendition: '360p' | '720p' | '1080p' | '4K';
  requiredMbps: number;
  rebufferingRisk: boolean;
  transcodeWallTimeSec: number;
}

export function simulateVideoStreamingPipeline(params: {
  bandwidthMbps: number;
  videoDurationMin: number;
  parallelDagWorkers: number;
  adaptiveBitrateEnabled: boolean;
}): VideoAbrMetrics {
  const workers = Math.max(1, params.parallelDagWorkers);
  // Splitting video into 5s GOP segments allows parallel DAG workers
  const baseComputeSec = params.videoDurationMin * 24;
  const transcodeWallTimeSec = Math.max(4, Math.round(baseComputeSec / workers));

  let selectedRendition: VideoAbrMetrics['selectedRendition'] = '4K';
  let requiredMbps = 18;
  if (params.adaptiveBitrateEnabled) {
    if (params.bandwidthMbps < 3) {
      selectedRendition = '360p';
      requiredMbps = 1.2;
    } else if (params.bandwidthMbps < 8) {
      selectedRendition = '720p';
      requiredMbps = 3.5;
    } else if (params.bandwidthMbps < 18) {
      selectedRendition = '1080p';
      requiredMbps = 7.5;
    } else {
      selectedRendition = '4K';
      requiredMbps = 18;
    }
  }

  return {
    selectedRendition,
    requiredMbps,
    rebufferingRisk: params.bandwidthMbps < requiredMbps,
    transcodeWallTimeSec,
  };
}

// 11. Payments & Double-Entry Ledger (Idempotency)
export interface LedgerEntry {
  id: string;
  account: string;
  debitCents: number;
  creditCents: number;
}

export interface PaymentSystemState {
  processedKeys: Record<string, string>;
  chargeCount: number;
  ledger: LedgerEntry[];
  netImbalanceCents: number;
}

export function createInitialPaymentState(): PaymentSystemState {
  return {
    processedKeys: {},
    chargeCount: 0,
    ledger: [],
    netImbalanceCents: 0,
  };
}

export function processPaymentLedgerTx(
  state: PaymentSystemState,
  params: {
    idempotencyKey: string;
    enforceIdempotency: boolean;
    amountCents: number;
    feeCents: number;
  }
): { state: PaymentSystemState; deduplicated: boolean; note: string } {
  if (params.enforceIdempotency && state.processedKeys[params.idempotencyKey]) {
    return {
      state,
      deduplicated: true,
      note: `Idempotency-Key "${params.idempotencyKey}" matched cached response — zero duplicate charge!`,
    };
  }

  const txNum = state.chargeCount + 1;
  const merchantNet = params.amountCents - params.feeCents;
  const newEntries: LedgerEntry[] = [
    { id: `le-${txNum}-1`, account: 'customer_card_clearing', debitCents: params.amountCents, creditCents: 0 },
    { id: `le-${txNum}-2`, account: 'merchant_payable', debitCents: 0, creditCents: merchantNet },
    { id: `le-${txNum}-3`, account: 'platform_fee_revenue', debitCents: 0, creditCents: params.feeCents },
  ];

  const ledger = [...state.ledger, ...newEntries];
  const netImbalanceCents = ledger.reduce((acc, e) => acc + e.debitCents - e.creditCents, 0);

  return {
    state: {
      processedKeys: {
        ...state.processedKeys,
        [params.idempotencyKey]: `ch_${txNum}_captured`,
      },
      chargeCount: txNum,
      ledger,
      netImbalanceCents,
    },
    deduplicated: false,
    note: `Captured $${(params.amountCents / 100).toFixed(2)} across 3 balanced double-entry ledger rows (Σ imbalance = ${netImbalanceCents}).`,
  };
}

// 12. Uber/Lyft Geospatial Proximity & Dispatch
export interface GeoDriver {
  id: string;
  x: number; // 0..5
  y: number; // 0..5
  available: boolean;
}

export interface GeoDispatchResult {
  matchedDriverId: string | null;
  cellsSearched: number;
  manhattanDistance: number;
  etaMinutes: number;
  doubleDispatched: boolean;
}

export function matchGeospatialDispatch(params: {
  riderX: number;
  riderY: number;
  drivers: GeoDriver[];
  atomicDriverLock: boolean;
  simultaneousRiderRequests: number;
}): GeoDispatchResult {
  const available = params.drivers.filter((d) => d.available);
  if (available.length === 0) {
    return {
      matchedDriverId: null,
      cellsSearched: 9,
      manhattanDistance: 0,
      etaMinutes: 0,
      doubleDispatched: false,
    };
  }

  let best = available[0];
  let bestDist = Math.abs(best.x - params.riderX) + Math.abs(best.y - params.riderY);
  for (const d of available) {
    const dist = Math.abs(d.x - params.riderX) + Math.abs(d.y - params.riderY);
    if (dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }

  // Ring 0 = 1 cell, Ring 1 = 9 cells, Ring 2 = 25 cells
  const ring = Math.min(2, Math.max(0, Math.ceil(bestDist / 2)));
  const cellsSearched = (2 * ring + 1) * (2 * ring + 1);
  const doubleDispatched = !params.atomicDriverLock && params.simultaneousRiderRequests > 1;

  return {
    matchedDriverId: best.id,
    cellsSearched,
    manhattanDistance: bestDist,
    etaMinutes: Math.max(2, bestDist * 2 + 1),
    doubleDispatched,
  };
}

// 13. Ticketmaster Flash-Sale Seat Booking
export type SeatStatus = 'available' | 'held' | 'sold' | 'double-booked';

export interface SeatRecord {
  id: string;
  status: SeatStatus;
  owner: string | null;
  expiresAtTick: number | null;
  version: number;
}

export function processTicketBookingAttempt(params: {
  seats: SeatRecord[];
  seatId: string;
  buyer: string;
  mode: 'naive' | 'cas-lease';
  currentTick: number;
  leaseTicks?: number;
}): { seats: SeatRecord[]; ok: boolean; reason: string } {
  const target = params.seats.find((s) => s.id === params.seatId);
  if (!target) return { seats: params.seats, ok: false, reason: 'Seat not found.' };

  const lease = params.leaseTicks ?? 5;
  const expiredHold = target.status === 'held' && target.expiresAtTick !== null && params.currentTick >= target.expiresAtTick;

  if (params.mode === 'naive') {
    // Naive read-then-write under concurrent flash sale can double-sell an in-flight seat
    if (target.status === 'sold' || target.status === 'double-booked') {
      return {
        seats: params.seats.map((s) =>
          s.id === params.seatId ? { ...s, status: 'double-booked', owner: `${s.owner}+${params.buyer}` } : s
        ),
        ok: false,
        reason: `RACE CONDITION! Naive read-then-write double-booked ${params.seatId} between ${target.owner} and ${params.buyer}!`,
      };
    }
    return {
      seats: params.seats.map((s) =>
        s.id === params.seatId ? { ...s, status: 'sold', owner: params.buyer, version: s.version + 1 } : s
      ),
      ok: true,
      reason: `Naive write sold ${params.seatId} to ${params.buyer}.`,
    };
  }

  // CAS + TTL Lease mode
  if (target.status === 'sold') {
    return {
      seats: params.seats,
      ok: false,
      reason: `CAS rejected: ${params.seatId} already sold to ${target.owner}. Zero double-booking!`,
    };
  }
  if (target.status === 'held' && !expiredHold && target.owner !== params.buyer) {
    return {
      seats: params.seats,
      ok: false,
      reason: `Seat ${params.seatId} held by ${target.owner} until tick ${target.expiresAtTick}.`,
    };
  }

  return {
    seats: params.seats.map((s) =>
      s.id === params.seatId
        ? {
            ...s,
            status: 'held',
            owner: params.buyer,
            expiresAtTick: params.currentTick + lease,
            version: s.version + 1,
          }
        : s
    ),
    ok: true,
    reason: `Atomic CAS granted ${lease}-tick TTL lease on ${params.seatId} to ${params.buyer}.`,
  };
}

// 14. Production LLM & RAG Gateway
export interface LlmGatewayOutcome {
  status: '200-cache' | '200-rag-stream' | '200-fallback' | '429-tpm-limit';
  ttftMs: number;
  totalLatencyMs: number;
  estimatedCostUsd: number;
  remainingTpm: number;
  providerUsed: string;
}

export function simulateLlmRagGateway(params: {
  similarityScore: number;
  cacheThreshold: number;
  semanticCacheEnabled: boolean;
  promptTokens: number;
  remainingTpmBudget: number;
  primaryModelDown: boolean;
}): LlmGatewayOutcome {
  if (params.semanticCacheEnabled && params.similarityScore >= params.cacheThreshold) {
    return {
      status: '200-cache',
      ttftMs: 14,
      totalLatencyMs: 18,
      estimatedCostUsd: 0,
      remainingTpm: params.remainingTpmBudget,
      providerUsed: 'Redis Vector Semantic Cache',
    };
  }

  if (params.promptTokens > params.remainingTpmBudget) {
    return {
      status: '429-tpm-limit',
      ttftMs: 4,
      totalLatencyMs: 4,
      estimatedCostUsd: 0,
      remainingTpm: params.remainingTpmBudget,
      providerUsed: 'Token-Bucket Gateway Limiter',
    };
  }

  const nextRemaining = params.remainingTpmBudget - params.promptTokens;
  if (params.primaryModelDown) {
    return {
      status: '200-fallback',
      ttftMs: 260,
      totalLatencyMs: 920,
      estimatedCostUsd: Number(((params.promptTokens / 1000) * 0.004).toFixed(4)),
      remainingTpm: nextRemaining,
      providerUsed: 'Fallback Model (Circuit Breaker Active)',
    };
  }

  return {
    status: '200-rag-stream',
    ttftMs: 185,
    totalLatencyMs: 740,
    estimatedCostUsd: Number(((params.promptTokens / 1000) * 0.012).toFixed(4)),
    remainingTpm: nextRemaining,
    providerUsed: 'Hybrid RAG + Primary LLM (SSE)',
  };
}
