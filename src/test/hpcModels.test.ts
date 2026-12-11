import { describe, expect, it } from 'vitest';
import {
  collectiveRound,
  modelAsyncMpiAndRdma,
  modelDataLayoutPacking,
  modelGpuSharedBanks,
  modelIlpPipeline,
  modelLoopTilingReuse,
  modelNumaBandwidth,
  modelPrecisionAndOccupancy,
  modelSparseAndTemporal,
  scheduleIterations,
  solvePlate,
} from '@/simulators/hpc/models';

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

  it('models all 8 HPC performance optimization labs deterministically', () => {
    const aos = modelDataLayoutPacking(0, 1);
    const soa = modelDataLayoutPacking(1, 2);
    expect(aos.usefulBytesPct).toBe(12.5);
    expect(soa.usefulBytesPct).toBe(100);
    expect(soa.vectorGatherNeeded).toBe(false);

    const unblocked = modelLoopTilingReuse(0, 4);
    const tiled = modelLoopTilingReuse(1, 8);
    expect(tiled.fitsL1).toBe(true);
    expect(tiled.arithmeticIntensity).toBeGreaterThan(unblocked.arithmeticIntensity);

    const ilp1 = modelIlpPipeline(0, 1);
    const ilp8 = modelIlpPipeline(2, 8);
    expect(ilp1.activeSlots).toBe(1);
    expect(ilp8.utilizationPct).toBe(100);
    expect(ilp8.flopsPerCycle).toBeGreaterThan(ilp1.flopsPerCycle);

    const numaSerial = modelNumaBandwidth(0, 16);
    const numaFirstTouch = modelNumaBandwidth(1, 16);
    const falseSharing = modelNumaBandwidth(2, 8);
    expect(numaFirstTouch.sustainedGbPerSec).toBeGreaterThan(numaSerial.sustainedGbPerSec);
    expect(falseSharing.sustainedGbPerSec).toBeLessThan(numaSerial.sustainedGbPerSec);

    const conflict32 = modelGpuSharedBanks(0, 32);
    const padded33 = modelGpuSharedBanks(1, 32);
    const fused = modelGpuSharedBanks(2, 1);
    expect(conflict32.conflictWays).toBe(32);
    expect(padded33.conflictWays).toBe(1);
    expect(fused.hbmPasses).toBe(1);

    const fp64 = modelPrecisionAndOccupancy(0, 32);
    const tensor = modelPrecisionAndOccupancy(1, 64);
    const spill = modelPrecisionAndOccupancy(0, 120);
    expect(fp64.occupancyPct).toBe(100);
    expect(tensor.achievedTflops).toBeGreaterThan(fp64.achievedTflops);
    expect(spill.spilling).toBe(true);

    const csr = modelSparseAndTemporal(0, 1);
    const temporal = modelSparseAndTemporal(2, 4);
    expect(csr.simdLanePct).toBeLessThan(50);
    expect(temporal.dramReductionFactor).toBe(4);
    expect(temporal.attainableSpeedup).toBeGreaterThan(5);

    const blocking = modelAsyncMpiAndRdma(0, 6);
    const gpudirect = modelAsyncMpiAndRdma(2, 6);
    expect(gpudirect.exposedCommTicks).toBe(0);
    expect(gpudirect.wallTicks).toBeLessThan(blocking.wallTicks);
  });
});
