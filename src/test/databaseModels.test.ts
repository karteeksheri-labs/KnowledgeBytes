import { describe, expect, it } from 'vitest';
import { deadlock, joins, mvcc, recover, scans, wal } from '@/simulators/database/frames';

import { btreeTrace } from '@/simulators/database/indexFrames';
import { bufferTrace } from '@/simulators/database/bufferFrames';
import { isolation } from '@/simulators/database/isolationFrames';

describe('Database Internals lab models', () => {
  it('distinguishes fresh snapshots, stable snapshots, and rollback', () => {
    expect(mvcc(0, 3).metrics['Reader sees']).toBe('100');
    expect(mvcc(0, 4).metrics['Reader sees']).toBe('120');
    expect(mvcc(1, 4).metrics['Reader sees']).toBe('100');
    expect(mvcc(2, 5).metrics['Reader sees']).toBe('100');
  });

  it('shows the lock cycle only while both transactions wait', () => {
    expect(deadlock(0, 4).metrics.Cycle).toBe('Yes');
    expect(deadlock(1, 4).metrics.Cycle).toBe('No');
    expect(deadlock(2, 5).metrics['Row Y']).toBe('A');
  });

  it('chooses access paths and joins using their costs', () => {
    expect(scans(0, 2).metrics.Choice).toBe('Index');
    expect(scans(1, 75).metrics.Choice).toBe('Sequential');
    expect(scans(2, 75).metrics.Choice).toBe('Index');
    expect(joins(0, 4).metrics.Choice).toBe('Nested loop');
    expect(joins(1, 45).metrics.Choice).toBe('Hash join');
    expect(joins(2, 45).metrics.Choice).toBe('Merge join');
  });

  it('requires durable commit and skips already-applied or aborted records', () => {
    expect(wal(1, 3).metrics['After restart']).toBe('100');
    expect(wal(0, 4).metrics['After restart']).toBe('120');
    expect(recover(0, 5).applied).toBe(2);
    expect(recover(1, 5).pages).toEqual(recover(0, 5).pages);
    expect(recover(1, 5).skipped).toBe(1);
    expect(recover(2, 5).pages.B.value).toBe(200);
  });
});

describe('Database page and transaction simulations', () => {
  it('descends to the correct leaf, scans across siblings, and promotes the split boundary', () => {
    expect(btreeTrace(0, 3).matches).toEqual([50]);
    expect(btreeTrace(1, 3).matches).toEqual([30]);
    expect(btreeTrace(1, 4).matches).toEqual([30, 40, 50]);
    expect(btreeTrace(2, 3).separators).toEqual([40]);
    const split = btreeTrace(2, 4);
    expect(split.leaves).toEqual([[10, 20], [30, 35], [40, 50, 60]]);
    expect(split.separators).toEqual([30, 40]);
  });

  it('distinguishes FIFO and LRU while waiting for WAL before dirty eviction', () => {
    expect(bufferTrace(0, 6).hits).toBe(2);
    expect(bufferTrace(1, 6).hits).toBe(1);
    const beforeSync = bufferTrace(2, 4);
    expect(beforeSync.writes).toBe(0);
    expect(beforeSync.history.at(-1)?.event).toBe('Wait');
    expect(beforeSync.history.at(-1)?.frames.map(page => page.id)).toEqual(['A', 'B', 'C']);
    const afterRetry = bufferTrace(2, 6);
    expect(afterRetry.writes).toBe(1);
    expect(afterRetry.history.at(-1)?.frames.map(page => page.id)).toEqual(['D', 'B', 'C']);
  });

  it('shows four isolation anomalies and the stronger outcome for each', () => {
    expect(isolation(0, 4).metrics['RU model']).toBe('120');
    expect(isolation(0, 4).metrics['Read commit.']).toBe('100');
    expect(isolation(1, 5).metrics['Read commit.']).toBe('120');
    expect(isolation(1, 5).metrics['Repeat. read']).toBe('100');
    expect(isolation(2, 5).metrics['Read commit.']).toBe('A, B, C');
    expect(isolation(2, 5).metrics['Repeat. read']).toBe('A, B');
    expect(isolation(3, 5).metrics['Repeat. read']).toBe('0 on');
    expect(isolation(3, 5).metrics.Serializable).toBe('1 on');
  });
});
