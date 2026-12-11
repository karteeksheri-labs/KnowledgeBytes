import { Diagram, ink, Label, range, type FrameBuilder } from './diagram';
import {
  modelAsyncMpiAndRdma,
  modelDataLayoutPacking,
  modelGpuSharedBanks,
  modelIlpPipeline,
  modelLoopTilingReuse,
  modelNumaBandwidth,
  modelPrecisionAndOccupancy,
  modelSparseAndTemporal,
} from './models';

export const optLayout: FrameBuilder = (preset, fieldsUsed) => {
  const m = modelDataLayoutPacking(preset, fieldsUsed);
  const fields = Math.max(1, Math.min(8, fieldsUsed));
  return {
    picture: (
      <Diagram title={`${m.layoutName} reading ${fields} field(s): ${m.usefulBytesPct}% cache-line utilization`} height={192}>
        <Label x={18} y={20} color={ink.cyan}>
          {m.layoutName.toUpperCase()} · 64B CACHE LINE PACKING
        </Label>
        <Label x={382} y={20} align="end" color={m.vectorGatherNeeded ? ink.amber : ink.teal}>
          {m.vectorGatherNeeded ? 'GATHER REQUIRED' : 'UNIT-STRIDE SIMD'}
        </Label>
        {range(4).map((row) => (
          <g key={row}>
            <Label x={18} y={50 + row * 28}>
              {preset === 0 ? `Struct ${row}` : preset === 1 ? `Field ${row}` : `Tile ${row}`}
            </Label>
            {range(8).map((slot) => {
              const active =
                preset === 0
                  ? slot < fields
                  : preset === 1
                  ? row < fields
                  : row < 2 || slot < fields * 2;
              const fill = active
                ? preset === 0
                  ? ink.amber
                  : ink.cyan
                : ink.dim;
              return (
                <rect
                  key={slot}
                  x={92 + slot * 35}
                  y={36 + row * 28}
                  width="30"
                  height="20"
                  rx="2.5"
                  fill={fill}
                  stroke={ink.line}
                  strokeWidth="0.7"
                />
              );
            })}
          </g>
        ))}
        <Label x={18} y={172}>
          Useful bytes/line: {m.usefulBytesPct}% · Lines touched (8 particles): {m.linesTouchedFor8Particles}
        </Label>
      </Diagram>
    ),
    metrics: {
      Layout: m.layoutName,
      'Useful bytes': `${m.usefulBytesPct}%`,
      'Cache lines': String(m.linesTouchedFor8Particles),
      'SIMD load': m.vectorGatherNeeded ? 'Gather' : 'Unit-stride',
    },
    caption:
      preset === 0
        ? `AoS loads full 64-byte structs even when reading only ${fields} field(s), wasting ${100 - m.usefulBytesPct}% of fetched DRAM bytes.`
        : preset === 1
        ? `SoA packs ${fields} contiguous arrays so every byte crossing the memory bus feeds consecutive SIMD vector lanes.`
        : `AoSoA-4 groups 4-lane tiles together so multi-field access stays unit-stride while keeping spatial locality across fields.`,
  };
};

export const optTiling: FrameBuilder = (preset, tileEdge) => {
  const m = modelLoopTilingReuse(preset, tileEdge);
  const grid = Math.min(8, Math.max(2, Math.round(tileEdge / 2)));
  return {
    picture: (
      <Diagram title={`Tile ${tileEdge}x${tileEdge}: ${m.workingSetKiB} KiB working set, ${m.arithmeticIntensity} FLOP/B`} height={192}>
        <Label x={18} y={20} color={ink.cyan}>
          2D L1 TILE REUSE · B = {tileEdge}
        </Label>
        <Label x={382} y={20} align="end" color={m.fitsL1 ? ink.teal : ink.amber}>
          {preset === 0 ? 'UNBLOCKED STREAM' : m.fitsL1 ? 'FITS L1 SLICE' : 'CAPACITY SPILL'}
        </Label>
        <rect x="24" y="34" width="128" height="128" rx="4" fill="#172d40" stroke={ink.line} />
        {range(8).map((r) =>
          range(8).map((c) => {
            const inside = preset > 0 && r < grid && c < grid;
            return (
              <rect
                key={`${r}-${c}`}
                x={28 + c * 15}
                y={38 + r * 15}
                width="12"
                height="12"
                rx="1.5"
                fill={inside ? (m.fitsL1 ? ink.cyan : ink.amber) : ink.dim}
              />
            );
          })
        )}
        <Label x={176} y={54} color={ink.muted}>
          3-PANEL FOOTPRINT
        </Label>
        <Label x={176} y={76} size={14} color={ink.white}>
          {m.workingSetKiB} KiB
        </Label>
        <Label x={176} y={108} color={ink.muted}>
          ARITHMETIC INTENSITY
        </Label>
        <Label x={176} y={130} size={14} color={m.fitsL1 ? ink.teal : ink.amber}>
          {m.arithmeticIntensity} FLOP/B
        </Label>
        <Label x={176} y={156}>
          DRAM sweeps cut: {m.dramReductionFactor}×
        </Label>
      </Diagram>
    ),
    metrics: {
      'Tile edge': `${tileEdge} × ${tileEdge}`,
      'Tile RAM': `${m.workingSetKiB} KiB`,
      'L1 fit': m.fitsL1 ? 'Yes' : 'Spills',
      Intensity: `${m.arithmeticIntensity} FLOP/B`,
    },
    caption:
      preset === 0
        ? 'Without loop tiling, row sweeps evict elements before reuse, capping intensity near 0.25 FLOP/byte.'
        : m.fitsL1
        ? `Tile B=${tileEdge} keeps A, B, and C panels resident in L1 cache, multiplying data reuse ${m.dramReductionFactor}×.`
        : `Tile B=${tileEdge} (${m.workingSetKiB} KiB) exceeds the active L1 slice and spills back down to L2/DRAM.`,
  };
};

export const optIlp: FrameBuilder = (preset, accumulators) => {
  const m = modelIlpPipeline(preset, accumulators);
  return {
    picture: (
      <Diagram title={`${m.activeSlots} of 8 FMA pipeline slots active (${m.utilizationPct}% utilization)`} height={184}>
        <Label x={18} y={20} color={ink.violet}>
          SUPERSCALAR FMA EXECUTION PORTS (4-CYCLE LATENCY)
        </Label>
        {['PORT 0 (FMA)', 'PORT 1 (FMA)'].map((portName, pIdx) => (
          <g key={portName}>
            <Label x={18} y={58 + pIdx * 48}>{portName}</Label>
            {range(4).map((slot) => {
              const globalSlot = pIdx * 4 + slot;
              const filled = globalSlot < m.activeSlots;
              return (
                <g key={slot}>
                  <rect
                    x={124 + slot * 62}
                    y={40 + pIdx * 48}
                    width="54"
                    height="28"
                    rx="4"
                    fill={filled ? (preset === 2 ? ink.teal : ink.cyan) : ink.dim}
                    stroke={filled ? ink.white : ink.line}
                    strokeWidth="0.8"
                  />
                  <Label
                    x={151 + slot * 62}
                    y={57 + pIdx * 48}
                    align="middle"
                    color={filled ? '#0f1e2c' : ink.muted}
                  >
                    {filled ? `s${globalSlot}` : 'stall'}
                  </Label>
                </g>
              );
            })}
          </g>
        ))}
        <Label x={18} y={160}>
          In-flight accumulators: {m.activeSlots}/8 · Throughput: {m.flopsPerCycle} FLOP/cycle
        </Label>
      </Diagram>
    ),
    metrics: {
      Accumulators: String(accumulators),
      'Active slots': `${m.activeSlots} / 8`,
      'Port use': `${m.utilizationPct}%`,
      'FLOP / cycle': String(m.flopsPerCycle),
    },
    caption:
      m.activeSlots < 8
        ? `${m.stallBubbles} pipeline slot(s) sit idle waiting on loop-carried FMA dependency chains.`
        : 'Eight independent accumulators completely hide the 4-cycle FMA latency across both superscalar execution ports.',
  };
};

export const optNuma: FrameBuilder = (preset, threads) => {
  const m = modelNumaBandwidth(preset, threads);
  const s0Threads = Math.min(8, threads);
  const s1Threads = Math.max(0, threads - 8);
  return {
    picture: (
      <Diagram title={`${threads} threads: ${m.sustainedGbPerSec} GB/s sustained, ${m.localPct}% local NUMA`} height={192}>
        <Label x={18} y={20} color={ink.cyan}>
          DUAL-SOCKET NUMA & COHERENCE TOPOLOGY
        </Label>
        <rect x="20" y="34" width="146" height="92" rx="6" fill="#172c3e" stroke={ink.cyan} />
        <Label x={93} y={50} align="middle" color={ink.cyan}>SOCKET 0 · IMC 0</Label>
        {range(8).map((i) => (
          <rect key={i} x={30 + (i % 4) * 33} y={60 + Math.floor(i / 4) * 24} width="26" height="16" rx="2" fill={i < s0Threads ? ink.cyan : ink.dim} />
        ))}

        <path
          d="M166 80H234"
          stroke={preset === 1 ? ink.teal : ink.amber}
          strokeWidth={preset === 1 ? 1.5 : 3.5}
          strokeDasharray={preset === 1 ? '3 3' : undefined}
        />
        <Label x={200} y={71} align="middle" size={8} color={preset === 1 ? ink.teal : ink.amber}>
          {preset === 1 ? 'IDLE UPI' : preset === 2 ? 'MESI PING' : 'REMOTE UPI'}
        </Label>

        <rect x="234" y="34" width="146" height="92" rx="6" fill="#172c3e" stroke={preset === 1 ? ink.teal : ink.line} />
        <Label x={307} y={50} align="middle" color={preset === 1 ? ink.teal : ink.muted}>SOCKET 1 · IMC 1</Label>
        {range(8).map((i) => (
          <rect key={i} x={244 + (i % 4) * 33} y={60 + Math.floor(i / 4) * 24} width="26" height="16" rx="2" fill={i < s1Threads ? (preset === 1 ? ink.teal : ink.amber) : ink.dim} />
        ))}

        <Label x={18} y={152} color={ink.white}>
          Sustained BW: {m.sustainedGbPerSec} GB/s · Traffic: {m.coherenceTraffic}
        </Label>
        <Label x={18} y={172}>
          {preset === 0 ? 'Serial init pinned all pages to Socket 0' : preset === 1 ? 'Parallel First-Touch split pages across both IMCs' : 'Unpadded shared line triggers invalidations'}
        </Label>
      </Diagram>
    ),
    metrics: {
      Threads: String(threads),
      'Local NUMA': `${m.localPct}%`,
      'Sustained BW': `${m.sustainedGbPerSec} GB/s`,
      Coherence: m.coherenceTraffic,
    },
    caption:
      preset === 1
        ? `Parallel First-Touch maps pages locally on both sockets, scaling bandwidth cleanly to ${m.sustainedGbPerSec} GB/s.`
        : preset === 0
        ? 'Thread-0 initialization leaves all memory pages on Socket 0, saturating one memory controller and the UPI link.'
        : 'False sharing bounces a single 64-byte cache line across cores on every write, collapsing multi-core throughput.',
  };
};

export const optGpuMem: FrameBuilder = (preset, stride) => {
  const m = modelGpuSharedBanks(preset, stride);
  const bankHits = Array(32).fill(0);
  m.threadBanks.forEach((b) => {
    bankHits[b] += 1;
  });
  return {
    picture: (
      <Diagram title={`Stride ${m.effectiveStride}: ${m.conflictWays}-way bank conflict, ${m.sramEfficiencyPct}% SRAM efficiency`} height={192}>
        <Label x={18} y={20} color={ink.cyan}>
          32-BANK SHARED SRAM CROSSBAR (EFF. STRIDE {m.effectiveStride})
        </Label>
        {range(32).map((b) => {
          const hits = bankHits[b];
          const h = Math.min(72, hits * 14);
          return (
            <g key={b}>
              <rect x={18 + b * 11.4} y="44" width="9" height="72" rx="1.5" fill={ink.dim} />
              {hits > 0 && (
                <rect
                  x={18 + b * 11.4}
                  y={116 - h}
                  width="9"
                  height={h}
                  rx="1.5"
                  fill={hits > 1 ? ink.amber : ink.teal}
                />
              )}
            </g>
          );
        })}
        <Label x={18} y={136}>Bank 0</Label>
        <Label x={382} y={136} align="end">Bank 31</Label>
        <Label x={18} y={162} color={m.conflictWays > 1 ? ink.amber : ink.teal}>
          Max contention: {m.conflictWays}-way ({m.sramEfficiencyPct}% SRAM BW) · HBM passes: {m.hbmPasses}
        </Label>
      </Diagram>
    ),
    metrics: {
      'Eff. stride': String(m.effectiveStride),
      'Bank conflict': `${m.conflictWays}-way`,
      'SRAM eff.': `${m.sramEfficiencyPct}%`,
      'HBM passes': String(m.hbmPasses),
    },
    caption:
      m.conflictWays > 1
        ? `${m.conflictWays} warp threads hit the same SRAM bank simultaneously, serializing shared-memory access ${m.conflictWays}×.`
        : preset === 2
        ? 'Coalesced unit-stride loads plus kernel fusion cut intermediate HBM round-trips from 3 passes down to 1.'
        : 'Padding shared tile columns ([32][33]) shifts consecutive rows by +1 bank so all 32 lanes serve in 1 cycle.',
  };
};

export const optPrecision: FrameBuilder = (preset, regsPerThread) => {
  const m = modelPrecisionAndOccupancy(preset, regsPerThread);
  return {
    picture: (
      <Diagram title={`${regsPerThread} regs/thread: ${m.activeWarps}/64 resident warps (${m.occupancyPct}% occupancy)`} height={188}>
        <Label x={18} y={20} color={ink.violet}>
          SM REGISTER FILE (65,536 REGS) & OCCUPANCY
        </Label>
        <Label x={382} y={20} align="end" color={m.spilling ? ink.amber : ink.teal}>
          {m.spilling ? 'SPILLING TO HBM!' : `${m.achievedTflops} TFLOP/s`}
        </Label>
        {range(64).map((w) => {
          const active = w < m.activeWarps;
          const x = 18 + (w % 16) * 23;
          const y = 38 + Math.floor(w / 16) * 22;
          return (
            <rect
              key={w}
              x={x}
              y={y}
              width="19"
              height="16"
              rx="2"
              fill={active ? (preset === 1 ? ink.teal : ink.cyan) : ink.dim}
            />
          );
        })}
        <Label x={18} y={148} color={ink.white}>
          Active Warps: {m.activeWarps} / 64 ({m.occupancyPct}% occupancy) · Blocks/SM: {m.activeBlocks}
        </Label>
        <Label x={18} y={168}>
          {preset === 0 ? 'FP64 SIMT precision' : preset === 1 ? 'BF16 Tensor Core MMA matrix tiles' : 'Mixed BF16 + FP64 iterative refinement'}
        </Label>
      </Diagram>
    ),
    metrics: {
      'Regs/thread': String(regsPerThread),
      Occupancy: `${m.occupancyPct}%`,
      Spilling: m.spilling ? 'Yes (HBM)' : 'None',
      Throughput: `${m.achievedTflops} TFLOP/s`,
    },
    caption:
      m.spilling
        ? 'Exceeding register budgets forces spills to slow local HBM memory and drops resident warp occupancy.'
        : `Fitting ${regsPerThread} registers/thread keeps ${m.activeWarps} warps resident without local-memory spills.`,
  };
};

export const optSparse: FrameBuilder = (preset, fusedSteps) => {
  const m = modelSparseAndTemporal(preset, fusedSteps);
  const rowLengths = preset === 0 ? [12, 3, 10, 2, 11, 3] : [12, 11, 10, 3, 3, 2];
  return {
    picture: (
      <Diagram title={`${m.simdLanePct}% SIMD lane efficiency, ${m.dramReductionFactor}x DRAM sweep reduction`} height={188}>
        <Label x={18} y={20} color={ink.cyan}>
          {preset === 0 ? 'RAGGED CSR ROWS' : preset === 1 ? 'SORTED SELL-C-σ SLICES' : `TEMPORAL BLOCKING (${fusedSteps} STEPS)`}
        </Label>
        {rowLengths.map((len, r) => (
          <g key={r}>
            <Label x={18} y={50 + r * 19}>R{r}</Label>
            <rect x="44" y={39 + r * 19} width="180" height="12" rx="2" fill={ink.dim} />
            <rect x="44" y={39 + r * 19} width={len * 14} height="12" rx="2" fill={preset === 0 ? ink.amber : ink.cyan} />
          </g>
        ))}
        <rect x="242" y="39" width="140" height="108" rx="5" fill="#172d40" stroke={ink.teal} />
        <Label x={312} y={64} align="middle" color={ink.muted}>SIMD LANE USE</Label>
        <Label x={312} y={88} align="middle" size={16} color={ink.white}>{m.simdLanePct}%</Label>
        <Label x={312} y={114} align="middle" color={ink.muted}>DRAM REDUCTION</Label>
        <Label x={312} y={134} align="middle" size={13} color={ink.teal}>{m.dramReductionFactor}×</Label>
      </Diagram>
    ),
    metrics: {
      'SIMD eff.': `${m.simdLanePct}%`,
      'DRAM cut': `${m.dramReductionFactor}×`,
      'Halo radius': `${m.haloRadius} layer`,
      Speedup: `${m.attainableSpeedup}×`,
    },
    caption:
      preset === 0
        ? 'Uneven CSR row lengths waste SIMD/warp lanes waiting on the longest row in each group.'
        : preset === 1
        ? 'SELL-C-σ sorts rows into local C-row slices, packing nonzeros cleanly to 91% lane efficiency.'
        : `Advancing ${fusedSteps} stencil time steps inside fast SRAM cuts global DRAM sweeps ${fusedSteps}×.`,
  };
};

export const optComm: FrameBuilder = (preset, transferTicks) => {
  const m = modelAsyncMpiAndRdma(preset, transferTicks);
  const scale = 250 / Math.max(16, m.wallTicks);
  return {
    picture: (
      <Diagram title={`Wall time ${m.wallTicks} ticks (${m.exposedCommTicks} exposed comm ticks)`} height={184}>
        <Label x={18} y={20} color={ink.cyan}>
          COMPUTE / COMMUNICATION OVERLAP TIMELINE
        </Label>
        <Label x={18} y={56}>COMPUTE</Label>
        {preset === 0 ? (
          <>
            <rect x="96" y="42" width={10 * scale} height="22" rx="3" fill={ink.cyan} />
            <Label x={96 + 5 * scale} y={56} align="middle" color="#0f1f2d">10t Compute</Label>
          </>
        ) : (
          <>
            <rect x="96" y="42" width={m.boundaryTicks * scale} height="22" rx="3" fill={ink.violet} />
            <rect x={96 + m.boundaryTicks * scale} y="42" width={m.interiorTicks * scale} height="22" rx="3" fill={ink.cyan} />
          </>
        )}

        <Label x={18} y={102}>NETWORK</Label>
        <rect
          x={preset === 0 ? 96 + 10 * scale : 96 + m.boundaryTicks * scale}
          y="88"
          width={m.wireTicks * scale}
          height="22"
          rx="3"
          fill={preset === 2 ? ink.teal : preset === 1 ? ink.amber : '#f43f5e'}
        />
        <Label
          x={(preset === 0 ? 96 + 10 * scale : 96 + m.boundaryTicks * scale) + (m.wireTicks * scale) / 2}
          y={102}
          align="middle"
          color="#0f1f2d"
        >
          {m.wireTicks}t
        </Label>

        <path d={`M${96 + m.wallTicks * scale} 34V126`} stroke={ink.white} strokeDasharray="3 2" />
        <Label x={18} y={148} color={ink.white}>
          Total wall time: {m.wallTicks} ticks · Exposed comm: {m.exposedCommTicks} ticks
        </Label>
        <Label x={18} y={168}>
          {preset === 0 ? 'Blocking MPI + host bounce serializes transfer' : preset === 1 ? 'MPI_Isend overlaps behind interior work' : 'GPUDirect RDMA halves wire time & hides behind compute'}
        </Label>
      </Diagram>
    ),
    metrics: {
      'Wire ticks': String(m.wireTicks),
      'Wall ticks': String(m.wallTicks),
      'Exposed comm': `${m.exposedCommTicks} ticks`,
      Path: preset === 2 ? 'GPUDirect RDMA' : preset === 1 ? 'Async Overlap' : 'Host Bounce',
    },
    caption:
      preset === 0
        ? 'Host staging copies and blocking MPI_Send expose the entire transfer on the critical path.'
        : m.exposedCommTicks === 0
        ? 'The entire halo transfer completes behind interior subdomain work with zero exposed communication delay!'
        : `Asynchronous overlap hides ${m.interiorTicks} ticks of communication behind interior work.`,
  };
};
