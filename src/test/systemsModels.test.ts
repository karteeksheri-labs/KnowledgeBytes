import { describe, it, expect } from 'vitest';
import { replacementTrace, workloadTrace, lock, journal, cow, deadlock } from '@/simulators/systems/osFrames';
import { batchTrace, probeIndex, replicaSchedule, tensor, gradient, trainState } from '@/simulators/systems/inferenceFrames';

describe('Operating Systems lab models', () => {
  it('distinguishes recency from arrival time after a hit', () => {
    expect(replacementTrace(0)[4].frames).toEqual([4, 2, 3]);
    expect(replacementTrace(1)[4].frames).toEqual([1, 4, 3]);
    expect(replacementTrace(2).filter(r => !r.hit).length).toBeLessThan(replacementTrace(1).filter(r => !r.hit).length);
  });
  it('preserves private copies, atomic increments and recovery boundaries', () => {
    expect(cow(0, 4).metrics['Physical frames']).toBe('4');
    expect(cow(1, 2).metrics['Physical frames']).toBe('6');
    expect(lock(0, 6).metrics.Counter).toBe('1');
    expect(lock(2, 6).metrics.Counter).toBe('2');
    expect(deadlock(0, 4).metrics['Wait cycle']).toBe('Yes');
    expect(deadlock(1, 4).metrics['Wait cycle']).toBe('No');
    expect(journal(0, 1).metrics['Name after boot']).toBe('Absent');
    expect(journal(0, 2).metrics['Name after boot']).toBe('Present');
  });
  it('uses the CPU during the device wait when compute work is ready', () => {
    expect(workloadTrace(1).filter(t => t.device && t.cpu !== 'Idle')).toHaveLength(0);
    expect(workloadTrace(2).filter(t => t.device && t.cpu !== 'Idle')).toHaveLength(4);
  });
});
describe('Distributed AI lab models', () => {
  it('preserves the unsharded output and sample-weighted gradient', () => {
    for (const s of [0, 1, 2]) expect(tensor(s, 4).metrics.Output).toBe('23');
    expect(gradient(1, 6).metrics['Reduced value']).toBe('3');
    expect(gradient(2, 6).metrics['Reduced value']).toBe('4');
    expect(trainState(2, 4).metrics['Total / GPU']).toBe('3.00 GB');
  });
  it('reuses finished batch slots and searches across an index boundary', () => {
    expect(batchTrace(1)[1].active).toEqual([0, -1]);
    expect(batchTrace(2)[1].active).toEqual([0, 2]);
    for (const p of [0, 1, 2]) expect(batchTrace(p).at(-1)?.finished).toBe(6);
    expect(probeIndex(1, 1).found).not.toEqual(probeIndex(1, 1).exact);
    expect(probeIndex(1, 2).found).toEqual(probeIndex(1, 2).exact);
  });
  it('routes independent requests without overlapping work on one replica', () => {
    for (const r of [1, 2, 3]) {
      const jobs = replicaSchedule(r);
      expect(Math.max(...jobs.map(j => j.end))).toBeLessThanOrEqual(20);
      for (const [i, j] of jobs.entries()) {
        expect(j.start).toBeGreaterThanOrEqual(j.arrival);
        expect(jobs.slice(0, i).every(k => k.replica !== j.replica || k.end <= j.start)).toBe(true);
      }
    }
  });
});
