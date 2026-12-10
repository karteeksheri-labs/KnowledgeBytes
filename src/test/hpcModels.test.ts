import { describe, expect, it } from 'vitest';
import { collectiveRound, scheduleIterations, solvePlate } from '@/simulators/hpc/models';

describe('HPC teaching models', () => {
  it('delivers the right values to the participants in each collective', () => {
    expect(collectiveRound(0, 3).values).toEqual(Array(8).fill(1));
    expect(collectiveRound(1, 3).values).toEqual([36, ...Array(7).fill(null)]);
    expect(collectiveRound(2, 6).values).toEqual(Array(8).fill(36));
  });

  it('preserves every iteration and its cost when balancing workers', () => {
    for (const policy of [0, 1, 2]) {
      const { threads, totals } = scheduleIterations(policy, 6);
      expect(threads.flat().map(t => t.iteration).sort((a,b) => a-b)).toEqual(Array.from({length: 12}, (_,i) => i));
      expect(totals.reduce((a,b) => a+b)).toBe(32);
      expect(Math.max(...totals)).toBe(policy === 0 ? 18 : 8);
    }
  });

  it('exchanges old-time halos so partitioned solutions match the serial plate', () => {
    expect(solvePlate(1, 1)[5][0]).toBe(20);
    for (const step of [0, 1, 10, 20]) {
      const serial = solvePlate(1, step);
      for (const ranks of [2, 4]) expect(solvePlate(ranks, step)).toEqual(serial);
    }
    expect(solvePlate(4, 20)[5][8]).toBeGreaterThan(0);
  });
});
