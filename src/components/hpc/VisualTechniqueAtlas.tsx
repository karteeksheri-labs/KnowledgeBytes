import React, { useState } from 'react';
import { ArrowRight, Flame, Gauge, Layers, Sparkles } from 'lucide-react';
import type { VisualSchematicKind, VisualTechniqueCard } from '@/types/course';
import { InlineCodeText } from '@/components/lesson/InlineCodeText';

const C = {
  bg: '#0d1926',
  panel: '#142638',
  grid: '#284158',
  bad: '#f43f5e',
  badSoft: 'rgba(244, 63, 94, 0.2)',
  warn: '#fbbf72',
  warnSoft: 'rgba(251, 191, 114, 0.2)',
  good: '#5eead4',
  goodSoft: 'rgba(94, 234, 212, 0.22)',
  cyan: '#67e8f9',
  cyanSoft: 'rgba(103, 232, 249, 0.2)',
  violet: '#c4b5fd',
  muted: '#94a3b8',
  white: '#f8fafc',
};

function renderBeforeAfterSvg(kind: VisualSchematicKind): React.ReactNode {
  // Side-by-side blueprint: Left (x: 8..168) = BEFORE (Bottleneck), Right (x: 192..352) = AFTER (Optimized)
  const Divider = () => (
    <g>
      <line x1="180" y1="8" x2="180" y2="104" stroke={C.grid} strokeDasharray="3 3" />
      <circle cx="180" cy="56" r="10" fill={C.panel} stroke={C.cyan} strokeWidth="1.2" />
      <path d="M176 56h8m-3-3l3 3-3 3" stroke={C.cyan} strokeWidth="1.4" fill="none" />
    </g>
  );

  switch (kind) {
    case 'aos-soa':
      return (
        <>
          <Divider />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              {[0, 1, 2, 3].map((f) => (
                <rect
                  key={f}
                  x={14 + f * 38}
                  y={22 + r * 26}
                  width="34"
                  height="18"
                  rx="2.5"
                  fill={f === 0 ? C.warnSoft : C.badSoft}
                  stroke={f === 0 ? C.warn : C.bad}
                  strokeWidth="0.9"
                />
              ))}
              <text x="31" y={34 + r * 26} textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">x{r}</text>
              <text x="69" y={34 + r * 26} textAnchor="middle" fill={C.muted} fontSize="7" className="font-mono">y{r}</text>
              <text x="107" y={34 + r * 26} textAnchor="middle" fill={C.muted} fontSize="7" className="font-mono">z{r}</text>
              <text x="145" y={34 + r * 26} textAnchor="middle" fill={C.muted} fontSize="7" className="font-mono">m{r}</text>
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={198 + i * 38} y="22" width="35" height="22" rx="2.5" fill={C.cyanSoft} stroke={C.cyan} />
              <text x={215.5 + i * 38} y="36" textAnchor="middle" fill={C.cyan} fontSize="8.5" className="font-mono">x{i}</text>
              <rect x={198 + i * 38} y="54" width="35" height="18" rx="2.5" fill={C.panel} stroke={C.grid} />
              <text x={215.5 + i * 38} y="66" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">y{i}</text>
              <rect x={198 + i * 38} y="78" width="35" height="18" rx="2.5" fill={C.panel} stroke={C.grid} />
              <text x={215.5 + i * 38} y="90" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">z{i}</text>
            </g>
          ))}
        </>
      );

    case 'aosoa-tile':
      return (
        <>
          <Divider />
          {[0, 1, 2].map((arr) => (
            <g key={arr}>
              <rect x="14" y={20 + arr * 27} width="150" height="18" rx="3" fill={C.badSoft} stroke={C.bad} />
              <text x="89" y={32 + arr * 27} textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">
                {['x[0..N] far apart', 'y[0..N] +80 MB offset', 'z[0..N] TLB miss!'][arr]}
              </text>
            </g>
          ))}
          {[0, 1].map((tile) => (
            <g key={tile}>
              <rect x="196" y={20 + tile * 42} width="154" height="34" rx="4" fill={C.panel} stroke={C.good} />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={202 + k * 36} y={26 + tile * 42} width="32" height="10" rx="1.5" fill={C.cyanSoft} stroke={C.cyan} strokeWidth="0.7" />
              ))}
              <text x="273" y={49 + tile * 42} textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">
                Tile {tile}: x0..x3 | y0..y3 in 1 line
              </text>
            </g>
          ))}
        </>
      );

    case 'hot-cold-split':
      return (
        <>
          <Divider />
          <rect x="14" y="20" width="150" height="76" rx="4" fill={C.panel} stroke={C.bad} />
          <rect x="20" y="26" width="138" height="16" rx="2" fill={C.cyanSoft} stroke={C.cyan} />
          <text x="89" y="37" textAnchor="middle" fill={C.cyan} fontSize="8" className="font-mono">HOT: id, score (12 B)</text>
          <rect x="20" y="46" width="138" height="44" rx="2" fill={C.badSoft} stroke={C.bad} strokeDasharray="3 2" />
          <text x="89" y="71" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">COLD: debug[128] wastes line</text>

          <rect x="196" y="20" width="154" height="34" rx="4" fill={C.goodSoft} stroke={C.good} />
          <text x="273" y="40" textAnchor="middle" fill={C.good} fontSize="8.5" className="font-mono">Hot[]: 5× more items/line</text>
          <rect x="196" y="64" width="154" height="32" rx="4" fill={C.panel} stroke={C.grid} />
          <text x="273" y="83" textAnchor="middle" fill={C.muted} fontSize="8" className="font-mono">Cold[]: touched on rare error</text>
        </>
      );

    case 'cache-align':
    case 'false-sharing-pad': {
      const isFalse = kind === 'false-sharing-pad';
      return (
        <>
          <Divider />
          <rect x="14" y="24" width="74" height="34" rx="3" fill={C.badSoft} stroke={C.bad} />
          <rect x="90" y="24" width="74" height="34" rx="3" fill={C.badSoft} stroke={C.bad} />
          <text x="51" y="44" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">Line 0</text>
          <text x="127" y="44" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">Line 1</text>
          <rect x="66" y="64" width="46" height="22" rx="3" fill={C.bad} />
          <text x="89" y="78" textAnchor="middle" fill={C.white} fontSize="7.5" className="font-mono">
            {isFalse ? 'c0|c1 PING' : 'SPLIT! 2x'}
          </text>

          <rect x="196" y="24" width="72" height="62" rx="4" fill={C.goodSoft} stroke={C.good} />
          <rect x="278" y="24" width="72" height="62" rx="4" fill={C.cyanSoft} stroke={C.cyan} />
          <text x="232" y="52" textAnchor="middle" fill={C.good} fontSize="8.5" className="font-mono">
            {isFalse ? 'Core 0' : '64B Aligned'}
          </text>
          <text x="314" y="52" textAnchor="middle" fill={C.cyan} fontSize="8.5" className="font-mono">
            {isFalse ? 'Core 1' : '1 Fetch'}
          </text>
          <text x="232" y="72" textAnchor="middle" fill={C.muted} fontSize="7" className="font-mono">alignas(64)</text>
          <text x="314" y="72" textAnchor="middle" fill={C.muted} fontSize="7" className="font-mono">0 bounce</text>
        </>
      );
    }

    case 'loop-interchange':
    case 'cache-blocking':
    case 'morton-reordering':
      return (
        <>
          <Divider />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`b-${r}-${c}`}
                x={24 + c * 32}
                y={20 + r * 19}
                width="28"
                height="15"
                rx="2"
                fill={c === 1 ? C.badSoft : C.panel}
                stroke={c === 1 ? C.bad : C.grid}
              />
            ))
          )}
          <path d="M70 25V92" stroke={C.bad} strokeWidth="2" markerEnd="none" />
          <text x="88" y="102" textAnchor="middle" fill={C.warn} fontSize="7.5" className="font-mono">
            {kind === 'loop-interchange' ? 'Column jump: N-stride miss' : 'Evicts before reuse'}
          </text>

          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const inTile = r < 2 && c < 2;
              return (
                <rect
                  key={`a-${r}-${c}`}
                  x={208 + c * 32}
                  y={20 + r * 19}
                  width="28"
                  height="15"
                  rx="2"
                  fill={inTile ? C.goodSoft : C.panel}
                  stroke={inTile ? C.good : C.grid}
                />
              );
            })
          )}
          <rect x="205" y="17" width="66" height="39" rx="3" fill="none" stroke={C.cyan} strokeWidth="1.8" />
          <text x="272" y="102" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">
            {kind === 'loop-interchange' ? 'Row stride-1 sweep' : kind === 'morton-reordering' ? 'Z-curve 2D L1 block' : 'L1 Tile 4× reuse'}
          </text>
        </>
      );

    case 'loop-fusion':
    case 'gpu-kernel-fusion':
      return (
        <>
          <Divider />
          <rect x="16" y="22" width="44" height="30" rx="3" fill={C.panel} stroke={C.warn} />
          <text x="38" y="40" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">Op 1</text>
          <path d="M60 37H78" stroke={C.bad} strokeWidth="1.5" />
          <rect x="78" y="22" width="44" height="30" rx="3" fill={C.badSoft} stroke={C.bad} />
          <text x="100" y="36" textAnchor="middle" fill={C.bad} fontSize="7" className="font-mono">DRAM</text>
          <text x="100" y="46" textAnchor="middle" fill={C.bad} fontSize="7" className="font-mono">Spill</text>
          <path d="M122 37H134" stroke={C.bad} strokeWidth="1.5" />
          <rect x="134" y="22" width="32" height="30" rx="3" fill={C.panel} stroke={C.warn} />
          <text x="150" y="40" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">Op2</text>
          <text x="90" y="76" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">2× DRAM/HBM round-trips</text>

          <rect x="200" y="24" width="144" height="44" rx="5" fill={C.goodSoft} stroke={C.good} />
          <text x="272" y="43" textAnchor="middle" fill={C.white} fontSize="9" className="font-mono">Fused Op1 → Reg → Op2</text>
          <text x="272" y="57" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">0 intermediate memory traffic</text>
        </>
      );

    case 'streaming-store':
      return (
        <>
          <Divider />
          <rect x="16" y="22" width="60" height="36" rx="3" fill={C.badSoft} stroke={C.bad} />
          <text x="46" y="44" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">L1/L3 Pollute</text>
          <path d="M76 40H108" stroke={C.bad} strokeWidth="1.5" />
          <rect x="108" y="22" width="56" height="36" rx="3" fill={C.panel} stroke={C.grid} />
          <text x="136" y="38" textAnchor="middle" fill={C.bad} fontSize="7.5" className="font-mono">RFO Read</text>
          <text x="136" y="49" textAnchor="middle" fill={C.muted} fontSize="7" className="font-mono">+ Write</text>
          <text x="90" y="80" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">2× bus traffic on write-only</text>

          <rect x="198" y="24" width="50" height="34" rx="3" fill={C.cyanSoft} stroke={C.cyan} />
          <text x="223" y="44" textAnchor="middle" fill={C.cyan} fontSize="8" className="font-mono">SIMD</text>
          <path d="M248 41H292" stroke={C.good} strokeWidth="2" strokeDasharray="4 2" />
          <rect x="292" y="24" width="54" height="34" rx="3" fill={C.goodSoft} stroke={C.good} />
          <text x="319" y="44" textAnchor="middle" fill={C.good} fontSize="8" className="font-mono">DRAM</text>
          <text x="273" y="80" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">Bypass cache · 0 RFO read</text>
        </>
      );

    case 'ilp-accumulators':
    case 'fma-strength':
    case 'restrict-aliasing':
      return (
        <>
          <Divider />
          {[0, 1, 2, 3, 4, 5].map((cyc) => (
            <rect
              key={cyc}
              x={16 + cyc * 25}
              y="32"
              width="22"
              height="26"
              rx="2.5"
              fill={cyc % 3 === 0 ? C.warnSoft : C.badSoft}
              stroke={cyc % 3 === 0 ? C.warn : C.bad}
            />
          ))}
          <text x="90" y="76" textAnchor="middle" fill={C.warn} fontSize="7.5" className="font-mono">
            {kind === 'ilp-accumulators' ? 'Stall bubbles waiting on s0' : kind === 'fma-strength' ? 'MUL then ADD + DIV slow' : 'Alias check blocks SIMD'}
          </text>

          {[0, 1, 2, 3, 4, 5].map((cyc) => (
            <g key={cyc}>
              <rect x={198 + cyc * 25} y="22" width="22" height="18" rx="2" fill={C.cyanSoft} stroke={C.cyan} />
              <rect x={198 + cyc * 25} y="44" width="22" height="18" rx="2" fill={C.goodSoft} stroke={C.good} />
            </g>
          ))}
          <text x="273" y="78" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">
            {kind === 'ilp-accumulators' ? 's0..s7 fill both FMA ports' : kind === 'fma-strength' ? '1-inst FMA + * inv_d' : '__restrict__ → full AVX2/512'}
          </text>
        </>
      );

    case 'branchless-mask':
      return (
        <>
          <Divider />
          <rect x="20" y="24" width="140" height="24" rx="3" fill={C.badSoft} stroke={C.bad} />
          <text x="90" y="39" textAnchor="middle" fill={C.bad} fontSize="8" className="font-mono">Mispredict → 18-cycle flush</text>
          <rect x="20" y="56" width="140" height="24" rx="3" fill={C.panel} stroke={C.grid} />
          <text x="90" y="71" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">if (x &gt; t) blocks SIMD</text>

          <rect x="198" y="24" width="150" height="56" rx="4" fill={C.goodSoft} stroke={C.good} />
          <text x="273" y="45" textAnchor="middle" fill={C.white} fontSize="8.5" className="font-mono">cmov / _mm_blendv</text>
          <text x="273" y="62" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">0 branches · constant cycles</text>
        </>
      );

    case 'numa-first-touch':
    case 'thread-affinity':
      return (
        <>
          <Divider />
          <rect x="14" y="20" width="66" height="32" rx="3" fill={C.warnSoft} stroke={C.warn} />
          <text x="47" y="39" textAnchor="middle" fill={C.warn} fontSize="7.5" className="font-mono">Socket 0</text>
          <rect x="98" y="20" width="66" height="32" rx="3" fill={C.panel} stroke={C.grid} />
          <text x="131" y="39" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">Socket 1</text>
          <path d="M80 36H98" stroke={C.bad} strokeWidth="2.5" />
          <text x="90" y="72" textAnchor="middle" fill={C.bad} fontSize="7.5" className="font-mono">Remote UPI bottleneck</text>

          <rect x="196" y="20" width="70" height="54" rx="3" fill={C.cyanSoft} stroke={C.cyan} />
          <text x="231" y="45" textAnchor="middle" fill={C.cyan} fontSize="8" className="font-mono">S0 ↔ IMC0</text>
          <rect x="278" y="20" width="70" height="54" rx="3" fill={C.goodSoft} stroke={C.good} />
          <text x="313" y="45" textAnchor="middle" fill={C.good} fontSize="8" className="font-mono">S1 ↔ IMC1</text>
          <text x="273" y="90" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">2× local memory bandwidth</text>
        </>
      );

    case 'thread-privatization':
      return (
        <>
          <Divider />
          {[0, 1, 2].map((t) => (
            <line key={t} x1="24" y1={24 + t * 24} x2="108" y2="48" stroke={C.bad} strokeWidth="1.5" />
          ))}
          <rect x="108" y="34" width="54" height="28" rx="3" fill={C.badSoft} stroke={C.bad} />
          <text x="135" y="51" textAnchor="middle" fill={C.bad} fontSize="8" className="font-mono">atomicAdd</text>
          <text x="90" y="90" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">All threads serialize</text>

          {[0, 1, 2].map((t) => (
            <g key={t}>
              <rect x="198" y={20 + t * 22} width="84" height="16" rx="2" fill={C.cyanSoft} stroke={C.cyan} />
              <text x="240" y={31 + t * 22} textAnchor="middle" fill={C.cyan} fontSize="7.5" className="font-mono">local_sum[{t}]</text>
            </g>
          ))}
          <rect x="296" y="32" width="52" height="36" rx="3" fill={C.goodSoft} stroke={C.good} />
          <text x="322" y="53" textAnchor="middle" fill={C.good} fontSize="8" className="font-mono">1 Merge</text>
        </>
      );

    case 'gpu-coalescing':
    case 'bank-conflict-pad':
      return (
        <>
          <Divider />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={20 + i * 36} y="18" width="24" height="14" rx="2" fill={C.warnSoft} stroke={C.warn} />
              <line x1={32 + i * 36} y1="32" x2={kind === 'bank-conflict-pad' ? 88 : 26 + i * 40} y2="66" stroke={C.bad} strokeWidth="1.4" />
              <rect x={16 + i * 38} y="66" width="32" height="18" rx="2" fill={C.badSoft} stroke={C.bad} />
            </g>
          ))}
          <text x="90" y="98" textAnchor="middle" fill={C.bad} fontSize="7.5" className="font-mono">
            {kind === 'bank-conflict-pad' ? '32-way Bank 0 collision' : 'Scattered 128B sectors'}
          </text>

          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={204 + i * 36} y="18" width="24" height="14" rx="2" fill={C.cyanSoft} stroke={C.cyan} />
              <line x1={216 + i * 36} y1="32" x2={216 + i * 36} y2="66" stroke={C.good} strokeWidth="1.6" />
              <rect x={200 + i * 36} y="66" width="32" height="18" rx="2" fill={C.goodSoft} stroke={C.good} />
            </g>
          ))}
          <text x="273" y="98" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">
            {kind === 'bank-conflict-pad' ? '[32][33] → 1-cycle parallel' : '1 coalesced HBM burst'}
          </text>
        </>
      );

    case 'cp-async-pipeline':
      return (
        <>
          <Divider />
          <rect x="16" y="26" width="44" height="24" rx="2" fill={C.badSoft} stroke={C.bad} />
          <rect x="64" y="26" width="44" height="24" rx="2" fill={C.warnSoft} stroke={C.warn} />
          <rect x="112" y="26" width="44" height="24" rx="2" fill={C.badSoft} stroke={C.bad} />
          <text x="90" y="68" textAnchor="middle" fill={C.warn} fontSize="7.5" className="font-mono">Load → Wait → Math → Wait</text>

          <rect x="198" y="22" width="148" height="20" rx="2" fill={C.cyanSoft} stroke={C.cyan} />
          <text x="272" y="35" textAnchor="middle" fill={C.cyan} fontSize="7.5" className="font-mono">cp.async Load Tile K+1</text>
          <rect x="198" y="48" width="148" height="20" rx="2" fill={C.goodSoft} stroke={C.good} />
          <text x="272" y="61" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">Compute Tile K (overlapped)</text>
        </>
      );

    case 'tensor-core-mma':
    case 'iterative-refinement':
    case 'register-occupancy':
    case 'warp-shuffle':
      return (
        <>
          <Divider />
          <rect x="18" y="22" width="140" height="46" rx="4" fill={C.badSoft} stroke={C.bad} />
          <text x="88" y="48" textAnchor="middle" fill={C.warn} fontSize="8" className="font-mono">
            {kind === 'tensor-core-mma'
              ? '1×1 SIMT FMA (slow FP64)'
              : kind === 'iterative-refinement'
              ? 'Full FP64 solver (high cost)'
              : kind === 'register-occupancy'
              ? '128 regs → 25% warps + spill'
              : 'Shared mem + __syncthreads'}
          </text>
          <rect x="198" y="22" width="150" height="46" rx="4" fill={C.goodSoft} stroke={C.good} />
          <text x="273" y="48" textAnchor="middle" fill={C.good} fontSize="8" className="font-mono">
            {kind === 'tensor-core-mma'
              ? '16×16×16 Tensor MMA (8×)'
              : kind === 'iterative-refinement'
              ? 'BF16 solve + FP64 residual'
              : kind === 'register-occupancy'
              ? '__launch_bounds__ → 0 spills'
              : '__shfl_down_sync in regs'}
          </text>
        </>
      );

    case 'sparse-sell-c':
    case 'temporal-blocking':
    case 'fmm-fft-cut':
      return (
        <>
          <Divider />
          {[140, 32, 96, 24].map((w, r) => (
            <rect key={r} x="16" y={20 + r * 18} width={w} height="12" rx="2" fill={r === 0 ? C.warnSoft : C.badSoft} stroke={r === 0 ? C.warn : C.bad} />
          ))}
          <text x="90" y="99" textAnchor="middle" fill={C.warn} fontSize="7.5" className="font-mono">
            {kind === 'temporal-blocking' ? 'Reload DRAM every time step' : kind === 'fmm-fft-cut' ? 'O(N²) all-to-all forces' : 'Ragged CSR starves SIMD'}
          </text>

          {[126, 120, 62, 58].map((w, r) => (
            <rect key={r} x="200" y={20 + r * 18} width={w} height="12" rx="2" fill={C.goodSoft} stroke={C.good} />
          ))}
          <text x="273" y="99" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">
            {kind === 'temporal-blocking' ? 'Advance 4 steps in SRAM' : kind === 'fmm-fft-cut' ? 'O(N log N) Tree / FFT' : 'Sorted SELL-C-σ slices'}
          </text>
        </>
      );

    case 'mpi-async-overlap':
    case 'gpudirect-rdma':
    case 'message-aggregation':
    case 'collective-io-striping':
      return (
        <>
          <Divider />
          <rect x="16" y="24" width="66" height="22" rx="2" fill={C.panel} stroke={C.warn} />
          <text x="49" y="38" textAnchor="middle" fill={C.warn} fontSize="7.5" className="font-mono">Compute</text>
          <rect x="86" y="24" width="76" height="22" rx="2" fill={C.badSoft} stroke={C.bad} />
          <text x="124" y="38" textAnchor="middle" fill={C.bad} fontSize="7.5" className="font-mono">
            {kind === 'gpudirect-rdma' ? 'Host Bounce' : kind === 'message-aggregation' ? 'α-Wait ×100' : kind === 'collective-io-striping' ? 'N-to-1 Lock' : 'MPI Wait'}
          </text>
          <text x="90" y="72" textAnchor="middle" fill={C.muted} fontSize="7.5" className="font-mono">Serialized wall time</text>

          <rect x="198" y="20" width="146" height="20" rx="2" fill={C.cyanSoft} stroke={C.cyan} />
          <text x="271" y="33" textAnchor="middle" fill={C.cyan} fontSize="7.5" className="font-mono">
            {kind === 'gpudirect-rdma' ? 'GPU HBM → NIC RDMA' : kind === 'message-aggregation' ? 'Coalesced Bulk Msg' : kind === 'collective-io-striping' ? 'MPI-IO Lustre OSTs' : 'Interior Compute'}
          </text>
          <rect x="198" y="46" width="110" height="20" rx="2" fill={C.goodSoft} stroke={C.good} />
          <text x="253" y="59" textAnchor="middle" fill={C.good} fontSize="7.5" className="font-mono">
            {kind === 'gpudirect-rdma' ? '0 CPU / PCIe bounce' : kind === 'collective-io-striping' ? 'Striped parallel I/O' : 'Overlapped Isend'}
          </text>
        </>
      );
  }
}

export const VisualTechniqueAtlas: React.FC<{ techniques: VisualTechniqueCard[] }> = ({ techniques }) => {
  const [selectedId, setSelectedId] = useState<string>('all');
  const visible = selectedId === 'all' ? techniques : techniques.filter((t) => t.id === selectedId);

  return (
    <section
      id="optimization-atlas"
      className="my-8 rounded-2xl border border-cyan-500/30 bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            <Layers className="h-3.5 w-3.5" />
            Visual Optimization Technique Atlas ({techniques.length} Industry Patterns)
          </div>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Before → After Hardware Execution Schematics
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Compare the bottlenecked baseline against each production transformation at cache-line, pipeline, SRAM bank, and fabric level.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedId('all')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              selectedId === 'all'
                ? 'bg-cyan-700 text-white'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)]'
            }`}
          >
            All ({techniques.length})
          </button>
          {techniques.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                selectedId === t.id
                  ? 'bg-cyan-700 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)]'
              }`}
            >
              {idx + 1}. {t.name.split('(')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visible.map((vt, idx) => (
          <article
            key={vt.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 p-4 space-y-3"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-600 dark:text-rose-300">
                  <Flame className="h-3 w-3" /> {vt.bottleneck}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Gauge className="h-3 w-3" /> {vt.speedup}
                </span>
              </div>

              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                {selectedId === 'all' ? `${idx + 1}. ` : ''}
                {vt.name}
              </h3>

              {/* Visual Before -> After Diagram */}
              <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#0d1926] p-2">
                <div className="mb-1 flex items-center justify-between px-1 font-mono text-[10px] font-bold">
                  <span className="text-rose-400">BEFORE · {vt.beforeLabel}</span>
                  <ArrowRight className="h-3 w-3 text-cyan-400" />
                  <span className="text-teal-300">AFTER · {vt.afterLabel}</span>
                </div>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 108"
                  className="block w-full h-auto"
                >
                  {renderBeforeAfterSvg(vt.schematic)}
                </svg>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <InlineCodeText text={vt.visualExplanation} />
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-start gap-1.5 rounded-lg border border-cyan-500/25 bg-cyan-500/[0.06] px-2.5 py-2 text-[11px] text-[var(--text-secondary)]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
                <span>
                  <strong className="text-[var(--text-primary)]">When to apply: </strong>
                  <InlineCodeText text={vt.whenToUse} />
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-700 bg-[#0d1117] px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-200">
                <div className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  {vt.codeLanguage}
                </div>
                <pre className="whitespace-pre">{vt.codeSnippet}</pre>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
