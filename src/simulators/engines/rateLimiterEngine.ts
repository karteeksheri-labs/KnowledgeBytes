export type RateLimiterAlgorithm = 'token-bucket' | 'leaky-bucket' | 'fixed-window' | 'sliding-window';

export interface RateLimiterState {
  algorithm: RateLimiterAlgorithm;
  capacity: number;
  refillRatePerSec: number;
  windowSeconds: number;
  tokens: number;
  queueLevel: number;
  currentWindowStart: number;
  currentWindowCount: number;
  previousWindowCount: number;
  accepted: number;
  rejected: number;
}

export function createInitialRateLimiter(
  algorithm: RateLimiterAlgorithm,
  capacity = 8,
  refillRatePerSec = 2,
  windowSeconds = 5
): RateLimiterState {
  return {
    algorithm,
    capacity,
    refillRatePerSec,
    windowSeconds,
    tokens: capacity,
    queueLevel: 0,
    currentWindowStart: 0,
    currentWindowCount: 0,
    previousWindowCount: 0,
    accepted: 0,
    rejected: 0,
  };
}

export function advanceRateLimiterTick(state: RateLimiterState, elapsedSec: number, nowSec: number): RateLimiterState {
  const next = { ...state };
  if (next.algorithm === 'token-bucket') {
    next.tokens = Math.min(next.capacity, next.tokens + elapsedSec * next.refillRatePerSec);
  } else if (next.algorithm === 'leaky-bucket') {
    next.queueLevel = Math.max(0, next.queueLevel - elapsedSec * next.refillRatePerSec);
  } else {
    const windowIdx = Math.floor(nowSec / next.windowSeconds);
    const currentIdx = Math.floor(next.currentWindowStart / next.windowSeconds);
    if (windowIdx > currentIdx) {
      next.previousWindowCount = windowIdx - currentIdx === 1 ? next.currentWindowCount : 0;
      next.currentWindowCount = 0;
      next.currentWindowStart = windowIdx * next.windowSeconds;
    }
  }
  return next;
}

export function processRateLimiterRequest(
  state: RateLimiterState,
  nowSec: number
): { state: RateLimiterState; allowed: boolean } {
  const next = advanceRateLimiterTick(state, 0, nowSec);
  let allowed = false;

  if (next.algorithm === 'token-bucket') {
    if (next.tokens >= 1) {
      next.tokens -= 1;
      allowed = true;
    }
  } else if (next.algorithm === 'leaky-bucket') {
    if (next.queueLevel + 1 <= next.capacity) {
      next.queueLevel += 1;
      allowed = true;
    }
  } else if (next.algorithm === 'fixed-window') {
    if (next.currentWindowCount < next.capacity) {
      next.currentWindowCount += 1;
      allowed = true;
    }
  } else if (next.algorithm === 'sliding-window') {
    const elapsedInWindow = nowSec - next.currentWindowStart;
    const prevWeight = Math.max(0, 1 - elapsedInWindow / next.windowSeconds);
    const estimatedCount = next.previousWindowCount * prevWeight + next.currentWindowCount;
    if (estimatedCount < next.capacity) {
      next.currentWindowCount += 1;
      allowed = true;
    }
  }

  if (allowed) next.accepted += 1;
  else next.rejected += 1;

  return { state: next, allowed };
}
