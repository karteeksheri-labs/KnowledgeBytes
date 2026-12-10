import { describe, expect, it } from 'vitest';
import { deadlock, joins, mvcc, recover, scans, wal } from '@/simulators/database/frames';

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
