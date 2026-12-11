export function scheduleIterations(policy: number, heavyCost: number) {
  const threads: { iteration: number; cost: number; start: number }[][] = [[], [], [], []];
  const totals = [0, 0, 0, 0];
  for (let i = 0; i < 12; i++) {
    let owner = Math.floor(i / 3);
    if (policy === 1) owner = i % 4;
    if (policy === 2) owner = totals.indexOf(Math.min(...totals));
    const cost = i < 4 ? heavyCost : 1;
    threads[owner].push({ iteration: i, cost, start: totals[owner] });
    totals[owner] += cost;
  }
  return { threads, totals };
}

export function collectiveRound(preset: number, round: number) {
  const values: (number | null)[] = Array.from({ length: 8 }, (_, i) => preset === 0 ? (i === 0 ? 1 : null) : i + 1);
  let transfers: [number, number][] = [];
  for (let r = 1; r <= round; r++) {
    const reducing = preset !== 0 && r <= 3;
    const stride = reducing ? 2 ** (3 - r) : 2 ** ((r - 1) % 3);
    transfers = [];
    for (let low = 0; low < stride; low++) {
      const high = low + stride;
      if (reducing) {
        values[low] = values[low]! + values[high]!;
        values[high] = null;
        transfers.push([high, low]);
      } else {
        values[high] = values[low];
        transfers.push([low, high]);
      }
    }
  }
  return { values, transfers };
}

export const plateWidth = 16;
export const plateHeight = 12;

export function solvePlate(ranks: number, steps: number) {
  const width = plateWidth / ranks;
  // The padding column on each side belongs to a neighbor or a fixed wall.
  const pitch = width + 2;
  let strips = Array.from({ length: ranks }, () => new Float64Array(plateHeight * pitch));
  for (let t = 0; t < steps; t++) {
    for (let r = 0; r < ranks; r++) {
      for (let y = 0; y < plateHeight; y++) {
        const row = y * pitch;
        strips[r][row] = r === 0 ? 100 : strips[r - 1][row + width];
        strips[r][row + width + 1] = r === ranks - 1 ? 0 : strips[r + 1][row + 1];
      }
    }
    strips = strips.map(old => {
      const next = new Float64Array(old.length);
      for (let y = 0; y < plateHeight; y++) {
        for (let x = 1; x <= width; x++) {
          const i = y * pitch + x;
          const north = y === 0 ? 0 : old[i - pitch];
          const south = y === plateHeight - 1 ? 0 : old[i + pitch];
          next[i] = old[i] + 0.2 * (old[i-1] + old[i+1] + north + south - 4 * old[i]);
        }
      }
      return next;
    });
  }
  return Array.from({ length: plateHeight }, (_, y) =>
    Array.from({ length: plateWidth }, (_, x) => strips[Math.floor(x / width)][y * pitch + x % width + 1])
  );
}

// Module 5: Performance Optimization Models

export function modelDataLayoutPacking(preset: number, fieldsUsed: number) {
  const fields = Math.max(1, Math.min(8, fieldsUsed));
  if (preset === 0) {
    // AoS: 8 FP64 fields per struct (64B each); touching `fields` uses fields/8 of each line
    return {
      layoutName: 'AoS',
      usefulBytesPct: Number(((fields / 8) * 100).toFixed(1)),
      vectorGatherNeeded: true,
      linesTouchedFor8Particles: 8,
      effectiveBwPct: Number(((fields / 8) * 100).toFixed(1)),
    };
  }
  if (preset === 1) {
    // SoA: unit-stride contiguous arrays for each field
    return {
      layoutName: 'SoA',
      usefulBytesPct: 100,
      vectorGatherNeeded: false,
      linesTouchedFor8Particles: fields,
      effectiveBwPct: 100,
    };
  }
  // AoSoA (4-wide SIMD tiles)
  return {
    layoutName: 'AoSoA-4',
    usefulBytesPct: 100,
    vectorGatherNeeded: false,
    linesTouchedFor8Particles: fields * 2,
    effectiveBwPct: 96,
  };
}

export function modelLoopTilingReuse(preset: number, tileEdge: number) {
  const b = Math.max(2, Math.min(16, tileEdge));
  const workingSetBytes = 3 * b * b * 8;
  const workingSetKiB = Number((workingSetBytes / 1024).toFixed(2));

  if (preset === 0) {
    return {
      workingSetKiB,
      fitsL1: false,
      arithmeticIntensity: 0.25,
      dramReductionFactor: 1,
    };
  }
  // Note: for 16x16x3x8 = 6,144 B fits 32 KiB if 32KiB; to illustrate capacity cliff cleanly in lab,
  // use a 4 KiB L1 working-slice budget (4096 B) representing a per-way active L1 slice where B=8 (1.5 KiB) fits and B=16 (6.0 KiB) spills!
  const fitsSlice = workingSetBytes <= 4096;
  const baseIntensity = fitsSlice ? Number((b / 2).toFixed(2)) : 1.0;
  const streamBoost = preset === 2 ? 1.25 : 1.0;
  return {
    workingSetKiB,
    fitsL1: fitsSlice,
    arithmeticIntensity: Number((baseIntensity * streamBoost).toFixed(2)),
    dramReductionFactor: fitsSlice ? Math.round(b / 2) : 2,
  };
}

export function modelIlpPipeline(preset: number, accumulators: number) {
  const acc = Math.max(1, Math.min(8, accumulators));
  const maxInFlight = preset === 0 ? 4 : 8;
  const activeSlots = Math.min(maxInFlight, acc);
  const utilizationPct = Number(((activeSlots / 8) * 100).toFixed(1));
  const flopsPerInst = preset === 2 ? 4 : 2;
  const flopsPerCycle = Number(((activeSlots / 4) * flopsPerInst).toFixed(1));
  return {
    activeSlots,
    maxSlots: 8,
    utilizationPct,
    flopsPerCycle,
    stallBubbles: 8 - activeSlots,
  };
}

export function modelNumaBandwidth(preset: number, threads: number) {
  const t = Math.max(2, Math.min(16, threads));
  if (preset === 0) {
    // Thread 0 init: all pages on Socket 0 (single IMC 80 GB/s max + remote hop overhead)
    const sustained = Math.min(80, 14 * Math.min(8, t)) * (t > 8 ? 0.85 : 1);
    return {
      localPct: t <= 8 ? 100 : 50,
      sustainedGbPerSec: Number(sustained.toFixed(1)),
      coherenceTraffic: 'High remote UPI',
    };
  }
  if (preset === 1) {
    // Parallel first-touch: balanced across both IMCs (160 GB/s peak)
    const sustained = Math.min(160, 13.5 * t);
    return {
      localPct: 100,
      sustainedGbPerSec: Number(sustained.toFixed(1)),
      coherenceTraffic: 'Minimal (local)',
    };
  }
  // False sharing: 64B cache-line ping-pong worsens as threads contend
  const sustained = Math.max(4.5, 22 - t * 1.1);
  return {
    localPct: 50,
    sustainedGbPerSec: Number(sustained.toFixed(1)),
    coherenceTraffic: 'Severe MESI bounce',
  };
}

export function modelGpuSharedBanks(preset: number, stride: number) {
  const s = Math.max(1, Math.min(32, stride));
  const effectiveStride = preset === 1 && s % 2 === 0 ? s + 1 : s;
  const bankCounts = Array(32).fill(0);
  const threadBanks: number[] = [];
  for (let t = 0; t < 32; t++) {
    const bank = (t * effectiveStride) % 32;
    threadBanks.push(bank);
    bankCounts[bank] += 1;
  }
  const conflictWays = Math.max(...bankCounts);
  const hbmPasses = preset === 2 ? 1 : 3;
  return {
    effectiveStride,
    threadBanks,
    conflictWays,
    sramEfficiencyPct: Number((100 / conflictWays).toFixed(1)),
    hbmPasses,
  };
}

export function modelPrecisionAndOccupancy(preset: number, regsPerThread: number) {
  const regs = Math.max(24, Math.min(128, regsPerThread));
  const regsPerBlock = regs * 256;
  const activeBlocks = regs > 104 ? 1 : Math.min(8, Math.max(1, Math.floor(65536 / regsPerBlock)));
  const activeWarps = activeBlocks * 8;
  const occupancyPct = Number(((activeWarps / 64) * 100).toFixed(1));
  const spilling = regs > 96;
  const basePeak = preset === 0 ? 20 : preset === 1 ? 320 : 180;
  const effFactor = spilling ? 0.35 : Math.min(1, 0.45 + occupancyPct / 120);
  const achievedTflops = Number((basePeak * effFactor).toFixed(1));
  return {
    activeBlocks,
    activeWarps,
    occupancyPct,
    spilling,
    achievedTflops,
  };
}

export function modelSparseAndTemporal(preset: number, fusedSteps: number) {
  const steps = Math.max(1, Math.min(6, fusedSteps));
  const simdLanePct = preset === 0 ? 42 : 91;
  const dramReductionFactor = preset === 2 ? steps : 1;
  const haloRadius = preset === 2 ? steps : 1;
  const attainableSpeedup = Number(((simdLanePct / 42) * dramReductionFactor).toFixed(2));
  return {
    simdLanePct,
    dramReductionFactor,
    haloRadius,
    attainableSpeedup,
  };
}

export function modelAsyncMpiAndRdma(preset: number, transferTicks: number) {
  const t = Math.max(2, Math.min(12, transferTicks));
  const interiorTicks = 8;
  const boundaryTicks = 2;
  const wireTicks = preset === 2 ? Math.ceil(t * 0.5) : preset === 0 ? t + 4 : t;
  const wallTicks = preset === 0 ? interiorTicks + boundaryTicks + wireTicks : Math.max(interiorTicks, wireTicks) + boundaryTicks;
  const exposedCommTicks = Math.max(0, wallTicks - (interiorTicks + boundaryTicks));
  return {
    interiorTicks,
    boundaryTicks,
    wireTicks,
    wallTicks,
    exposedCommTicks,
  };
}
