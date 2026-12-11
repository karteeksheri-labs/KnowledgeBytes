import { lesson } from './lesson';

export const optimizationLessons = [
  lesson('hpc-optimization', 13, 'Advanced', {
    id: 'hpc-opt-layout',
    title: 'Data layout & cache-line alignment (AoS → SoA → AoSoA)',
    subtitle: 'Pack hot fields tightly into unit-stride SIMD arrays and eliminate wasted cache-line bytes and gather instructions.',
    intuition: 'Imagine checking only the expiration dates on 8 crates of groceries. Carrying 8 full crates to the counter wastes 7/8 of your trip; putting all 8 date labels on one sheet lets one glance read all 8.',
    model: 'CPUs and GPUs transfer memory in 64-byte or 128-byte lines, not single fields. Struct-of-Arrays (SoA) and tiled Array-of-Struct-of-Arrays (AoSoA) align active fields to SIMD vector widths for 100% cache-line utilization.',
    analogy: {
      title: 'Grocery Crates vs. Price Sheet',
      story: 'An Array of Structs (AoS) packs every particle’s position, velocity, mass, charge, and debug metadata into one heavy crate. If your gravity kernel only updates x, 87.5% of every fetched 64-byte cache line is dead weight.',
      mapping: [
        { realWorld: '8 full mixed crates for 8 dates', concept: 'AoS (12.5% cache-line use)' },
        { realWorld: 'One sheet listing all 8 dates', concept: 'SoA (100% unit-stride SIMD)' },
        { realWorld: 'Small 4-item multi-column trays', concept: 'AoSoA (SIMD + multi-field TLB fit)' },
        { realWorld: 'Archiving rarely used receipts separately', concept: 'Hot / Cold Struct Splitting' },
      ],
    },
    prediction: [
      'A particle struct holds eight 8-byte doubles (64 B). A loop reads only `x[i]`. What fraction of each fetched 64-byte cache line is useful?',
      ['12.5% (1 of 8 doubles)', '50% (4 of 8 doubles)', '100% (all 8 doubles)'],
      0,
      'Only 8 bytes of the 64-byte struct are used—wasting 87.5% of DRAM bandwidth and forcing slow SIMD gather loads.',
    ],
    feynmanPrompt: 'Explain when pure SoA hits TLB pressure across dozens of fields and why AoSoA solves it.',
    terms: {
      'AoS (Array of Structs)': 'Interleaving all fields of entity 0 before entity 1 (`struct P { double x,y,z; } p[N]`).',
      'SoA (Struct of Arrays)': 'Storing each field in its own contiguous array (`double x[N], y[N], z[N]`) for unit-stride SIMD.',
      'AoSoA': 'Array of Structs of Arrays—tiling small SIMD-width chunks (`x[8], y[8], z[8]`) to combine unit-stride vector loads with TLB locality.',
      'Hot/Cold Splitting': 'Separating frequently scanned fields into a compact struct while moving rare flags/logs to a cold array.',
      'Struct Padding': 'Silent compiler alignment bytes inserted between mismatched field types; eliminated by ordering fields largest-to-smallest.',
      'VGATHER': 'Expensive SIMD gather instruction needed to pack strided AoS fields into one vector register.',
    },
    takeaways: [
      'Switching memory-bound kernels from AoS to SoA eliminates SIMD gather instructions and raises useful cache-line bytes toward 100%.',
      'When accessing 10+ fields simultaneously, AoSoA (`tile = SIMD width`) avoids multi-stream TLB thrashing.',
      'Reorder struct fields descending by size (`double → int → bool`) and apply `alignas(64)` on hot array bases.',
    ],
    visualTechniques: [
      {
        id: 'vt-aos-soa',
        name: 'AoS → SoA Unit-Stride Transformation',
        bottleneck: 'Strided Memory & SIMD Gather',
        speedup: '2× – 6× speedup',
        beforeLabel: 'AoS Strided Structs (12.5% used)',
        afterLabel: 'SoA Contiguous Arrays (100% SIMD)',
        schematic: 'aos-soa',
        visualExplanation: 'In AoS, `x0, x1, x2, x3` sit 64 bytes apart, forcing 4 separate cache lines and a slow `VGATHER`. SoA packs `x0..x7` consecutively into a single 64-byte line for one full AVX-512 load.',
        whenToUse: 'Any streaming physics, ML feature, or simulation loop touching a subset of entity fields.',
        codeLanguage: 'cpp',
        codeSnippet: `// Before (AoS): struct Particle { double x, y, z, vx, vy, vz, m, q; };
// After (SoA): unit-stride AVX vectorization
struct ParticlesSoA { double *__restrict__ x, *__restrict__ y, *__restrict__ m; };`,
      },
      {
        id: 'vt-aosoa',
        name: 'Hybrid Tiled AoSoA (Width = SIMD Lanes)',
        bottleneck: 'SoA Multi-Stream TLB Misses',
        speedup: '1.5× – 3× speedup',
        beforeLabel: '16 Far-Apart Field Arrays',
        afterLabel: 'SIMD-Wide Contiguous Tiles',
        schematic: 'aosoa-tile',
        visualExplanation: 'When a kernel touches 12+ fields of particle `i`, separate SoA arrays span 12 distant virtual pages and pressure hardware prefetchers and TLB entries. AoSoA packs 8-element mini-arrays per field inside each tile.',
        whenToUse: 'Multi-field kernels (N-body, CFD, financial Monte Carlo) on CPUs with limited TLB/prefetch streams.',
        codeLanguage: 'cpp',
        codeSnippet: `struct ParticleTile8 {
  alignas(64) double x[8], y[8], z[8], vx[8], vy[8], vz[8], m[8];
}; // Matches AVX-512 (8 × FP64) in contiguous adjacent cache lines`,
      },
      {
        id: 'vt-hot-cold',
        name: 'Hot / Cold Struct Splitting & Field Ordering',
        bottleneck: 'Cache Pollution From Cold Fields',
        speedup: '1.3× – 2.5× speedup',
        beforeLabel: 'Cold Debug Bytes Inside Hot Struct',
        afterLabel: 'Compact Hot Array + Cold Side Array',
        schematic: 'hot-cold-split',
        visualExplanation: 'Putting error strings, IDs, or creation timestamps inside a hot inner-loop struct halves the number of active items per 64-byte cache line. Splitting cold fields out packs 2×–5× more hot items per line.',
        whenToUse: 'Graphs, ECS game/sim engines, and hash tables where hot scans ignore metadata.',
        codeLanguage: 'cpp',
        codeSnippet: `struct HotNode  { float weight; uint32_t first_edge, degree; }; // 12 B
struct ColdNode { std::string label; uint64_t debug_flags; };`,
      },
      {
        id: 'vt-cache-align',
        name: '64-Byte Cache-Line Alignment (alignas(64))',
        bottleneck: 'Split-Line Boundary Penalties',
        speedup: '1.15× – 1.4× speedup',
        beforeLabel: 'Unaligned Array Splits 2 Lines',
        afterLabel: 'Aligned 64B Base Hits 1 Line',
        schematic: 'cache-align',
        visualExplanation: 'An unaligned 64-byte SIMD load starting at offset +32 spans two physical cache lines, doubling L1 tag checks and load-port cycles. Aligning buffers to 64 bytes ensures every vector load maps cleanly to one line.',
        whenToUse: 'All AVX2/AVX-512 buffers, DMA/RDMA staging rings, and small fixed lookup tables.',
        codeLanguage: 'cpp',
        codeSnippet: `alignas(64) double vec[1024];
// Or dynamic C++17 aligned allocation:
auto* buf = static_cast<double*>(std::aligned_alloc(64, n * sizeof(double)));`,
      },
    ],
    deepDive: [
      'Why Data Layout Beats Micro-Tuning',
      'On modern CPUs and GPUs, moving 64 bytes from DRAM takes roughly 200+ cycles—long enough for an out-of-order core to execute over 800 floating-point operations. Whenever a kernel sits on the sloped memory wall of the Roofline model, improving arithmetic instructions yields near-zero speedup.',
      'Reorganizing AoS structs into SoA or AoSoA transforms strided gather accesses into sequential unit-stride bursts, triggering hardware spatial prefetchers and raising effective memory bandwidth utilization from ~12% to nearly 100%.',
    ],
    extraSections: [
      {
        id: 'layout-selection-checklist',
        title: 'Choosing Between SoA, AoSoA & Hot/Cold Split',
        paragraphs: [
          'Pure SoA excels when kernels scan 1–4 arrays per loop and hardware prefetchers track every stream cleanly. Once an inner loop reads 12–24 arrays simultaneously, TLB thrashing and stream-prefetcher limits make SIMD-wide AoSoA tiles faster.',
          'For pointer-heavy structures such as graph vertices or entity registries, extract infrequently accessed strings and metadata into a side cold array and keep the hot array dense and `alignas(64)` aligned.',
        ],
        callout: {
          kind: 'insight',
          title: 'Memory-Bound Roofline Rule',
          body: 'Measure arithmetic intensity (`FLOPs / Byte`) first: if your kernel sits under the DRAM bandwidth slope, switching AoS → SoA routinely yields larger speedups than hand-tuning assembly.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'AoS vs SoA Unit-Stride Kernel',
        language: 'cpp',
        caption: 'Unit-stride SoA allows GCC/Clang/LLVM to emit packed AVX-512 FMA instructions automatically.',
        code: `void advance_x_soa(int n, double dt, double* __restrict__ x, const double* __restrict__ vx) {
  #pragma omp simd aligned(x, vx : 64)
  for (int i = 0; i < n; ++i) {
    x[i] += dt * vx[i];
  }
}`,
      },
      {
        title: 'AoSoA-8 Tile Traversal',
        language: 'cpp',
        caption: 'Process tiles of 8 elements with full SIMD packing and bounded TLB footprint.',
        code: `struct Tile8 { alignas(64) double x[8], y[8], vx[8], vy[8]; };
void step_aosoa(int n_tiles, double dt, Tile8* __restrict__ tiles) {
  for (int t = 0; t < n_tiles; ++t) {
    #pragma omp simd
    for (int k = 0; k < 8; ++k) {
      tiles[t].x[k] += dt * tiles[t].vx[k];
      tiles[t].y[k] += dt * tiles[t].vy[k];
    }
  }
}`,
      },
    ],
    approaches: [
      ['SoA (Struct of Arrays)', 'Maximum unit-stride SIMD efficiency per field', 'Multi-field kernels use multiple pointer streams', 'Streaming SIMD & GPU kernels'],
      ['AoSoA (Tiled Hybrid)', 'Keeps fields close per tile while preserving unit-stride SIMD', 'Slightly more complex indexing `[i/W][i%W]`', 'Multi-field physics & CFD solvers'],
    ],
    cases: [
      ['CERN / LHC Reconstruction', 'Track Fitting (SoA)', 'Migrated particle track structures from AoS to SoA/AoSoA, unlocking 3×–4× AVX-512 SIMD throughput across calorimeter loops.'],
      ['Cabana / Kokkos (DOE ECP)', 'AoSoA Particle Containers', 'Standardized `Cabana::AoSoA` on Frontier & Summit so particle codes run fast on both CPU vector units and GPU coalesced warps.'],
    ],
    questions: [
      ['Why does SoA eliminate SIMD `VGATHER` instructions?', 'Fields for consecutive indices sit adjacently in memory', 'SoA increases clock speed', 'SoA skips L1 cache', 'Adjacent values load in a single packed vector load.'],
      ['When does pure SoA struggle compared to AoSoA?', 'When a kernel touches 16+ fields simultaneously across large arrays', 'When reading only 1 field', 'When arrays fit in 1 KiB', 'Many parallel arrays stress TLB entries and hardware prefetch streams.'],
      ['How do you prevent an unaligned AVX-512 vector load from crossing two 64-byte cache lines?', 'Align allocations to 64 bytes (`alignas(64)`)', 'Use linked lists', 'Disable OpenMP', '64-byte alignment places every 8-double vector cleanly inside one cache line.'],
    ],
  }),

  lesson('hpc-optimization', 14, 'Advanced', {
    id: 'hpc-opt-tiling',
    title: 'Loop interchange, cache blocking & streaming stores',
    subtitle: 'Restructure loop nests to stay inside L1/L2 SRAM, fuse multi-pass sweeps, and bypass write-allocate traffic.',
    intuition: 'Instead of carrying one brick at a time from a distant quarry across a giant construction site, haul a wheelbarrow full of bricks next to the wall and build an entire square section before walking back.',
    model: 'Loop interchange restores unit-stride inner accesses; 2D/3D tiling shrinks the active working set below L1/L2 capacity to multiply arithmetic intensity; loop fusion and non-temporal stores cut unnecessary DRAM round-trips.',
    analogy: {
      title: 'Wheelbarrow Staging vs. Brick-by-Brick Trips',
      story: 'Multiplying two 2048×2048 matrices row-by-row evicts column B values from L1 cache long before the next row needs them. Blocking into `B × B` tiles keeps A, B, and C panels hot in L1 SRAM so each loaded byte fuels `B` arithmetic ops instead of one.',
      mapping: [
        { realWorld: 'Walking along rows instead of jumping columns', concept: 'Loop Interchange (i-k-j)' },
        { realWorld: 'Staging a 8×8 tray next to the mason', concept: '2D Cache Blocking (Tiling)' },
        { realWorld: 'Painting & sealing in one scaffold climb', concept: 'Loop Fusion' },
        { realWorld: 'Dropping finished crates straight onto truck', concept: 'Non-Temporal Streaming Store' },
      ],
    },
    prediction: [
      'In row-major C/C++, changing a naive `i-j-k` matrix multiply to `i-k-j` makes every inner-loop array read stride-1. How does `i-k-j` speed up large matrices even before tiling?',
      ['It eliminates `B[k][j]` column jumps across N-element strides', 'It reduces FLOP count from N³ to N²', 'It disables floating-point rounding'],
      0,
      'Reading `B[k][j]` along contiguous `j` hits sequential 64B cache lines instead of triggering an L1/TLB miss on every element!',
    ],
    feynmanPrompt: 'Explain how 2D cache blocking raises a kernel’s arithmetic intensity on the Roofline model without changing its FLOP count.',
    terms: {
      'Loop Interchange': 'Reordering nested loops (`i-j-k → i-k-j`) so the innermost index matches contiguous memory stride-1.',
      'Loop Tiling (Blocking)': 'Partitioning iteration spaces into `B × B` blocks sized so active tiles fit inside L1/L2 SRAM.',
      'Loop Fusion': 'Combining two consecutive loops over the same array into one loop so values stay in registers/L1.',
      'RFO (Read-For-Ownership)': 'Cache write-allocate miss where storing to a write-only array first reads the old 64B line from DRAM.',
      'Streaming Store': 'Non-temporal instruction (`_mm512_stream_pd`) writing straight to DRAM buffers without polluting cache or paying RFO.',
      'Hardware Prefetcher': 'CPU logic detecting sequential strides and fetching upcoming cache lines before demand loads stall.',
    },
    takeaways: [
      'Always order the innermost loop over the contiguous stride-1 dimension (`j` in C row-major, `i` in Fortran column-major).',
      'Choose tile edge `B` so active panels (`3 × B² × sizeof(T)`) fit comfortably inside L1 (32–48 KiB) or L2 cache.',
      'Use non-temporal streaming stores (`#pragma vector nontemporal`) on giant write-only arrays larger than L3 to eliminate RFO reads.',
    ],
    visualTechniques: [
      {
        id: 'vt-loop-interchange',
        name: 'Loop Interchange (Row-Major Stride-1)',
        bottleneck: 'Column-Strided Cache & TLB Thrashing',
        speedup: '4× – 15× speedup',
        beforeLabel: 'j-inner: B[k][j] column jumps',
        afterLabel: 'i-k-j: unit-stride SIMD sweep',
        schematic: 'loop-interchange',
        visualExplanation: 'In `i-j-k`, `B[k][j]` jumps by `N × 8` bytes every iteration—missing L1 and prefetchers on every step. Swapping `k` and `j` puts `j` innermost so `C[i][j]` and `B[k][j]` stream contiguously.',
        whenToUse: 'Any multi-dimensional array nest where inner index is not the trailing C/C++ dimension.',
        codeLanguage: 'cpp',
        codeSnippet: `for (int i = 0; i < N; ++i)
  for (int k = 0; k < N; ++k) {
    double a_ik = A[i*N + k]; // hoisted into scalar register
    for (int j = 0; j < N; ++j)
      C[i*N + j] += a_ik * B[k*N + j]; // unit-stride SIMD!
  }`,
      },
      {
        id: 'vt-cache-blocking',
        name: '2D / 3D Cache Blocking (Loop Tiling)',
        bottleneck: 'Capacity Evictions Before Reuse',
        speedup: '3× – 10× speedup',
        beforeLabel: 'Row evicted before reuse',
        afterLabel: 'B×B Tile fits in L1 SRAM',
        schematic: 'cache-blocking',
        visualExplanation: 'Tiling divides `N × N` matrices into `B × B` sub-blocks sized so `3 × B² × 8B <= L1`. Each loaded element contributes `B` multiply-adds while pinned in SRAM, shifting the kernel rightward on the Roofline.',
        whenToUse: 'GEMM, 2D/3D convolutions, image blurs, and multi-pass stencil sweeps.',
        codeLanguage: 'cpp',
        codeSnippet: `for (int ii = 0; ii < N; ii += B)
  for (int kk = 0; kk < N; kk += B)
    for (int jj = 0; jj < N; jj += B)
      micro_kernel_BxB(&A[ii*N+kk], &Bmat[kk*N+jj], &C[ii*N+jj], N);`,
      },
      {
        id: 'vt-loop-fusion',
        name: 'Multi-Pass Loop Fusion',
        bottleneck: 'Redundant DRAM Round-Trips',
        speedup: '1.5× – 3× speedup',
        beforeLabel: 'Pass 1 → DRAM → Pass 2',
        afterLabel: 'Fused Single Register Pass',
        schematic: 'loop-fusion',
        visualExplanation: 'Running `scale(x)` then `norm(x)` in two separate loops evicts a 100 MB array from L3 between passes, paying 2× DRAM traffic. Fusing both ops keeps intermediate values hot in CPU registers.',
        whenToUse: 'Consecutive element-wise passes (AXPY chains, normalization + activation, PDE updates).',
        codeLanguage: 'cpp',
        codeSnippet: `// Fused: zero DRAM write-then-reread of temp[]
double sum_sq = 0.0;
for (int i = 0; i < N; ++i) {
  double v = a * x[i] + y[i];
  z[i] = v;
  sum_sq += v * v;
}`,
      },
      {
        id: 'vt-streaming-store',
        name: 'Non-Temporal Streaming Stores & Prefetching',
        bottleneck: 'Read-For-Ownership (RFO) & Cache Thrash',
        speedup: '1.3× – 1.8× speedup',
        beforeLabel: 'Normal Store Pulls Old Line (RFO)',
        afterLabel: 'Non-Temporal Bypass to DRAM',
        schematic: 'streaming-store',
        visualExplanation: 'Standard stores to an uncached write-only array first read the old 64B line from DRAM (RFO) and evict hot read data from L1/L3. Non-temporal streaming stores write full 64B write-combining lines directly to DRAM.',
        whenToUse: 'Large (> L3 size) write-only arrays (`STREAM`, memset, image outputs) that are not read back immediately.',
        codeLanguage: 'cpp',
        codeSnippet: `#pragma clang loop vectorize(enable)
// Or explicit AVX-512 streaming store:
_mm512_stream_pd(&out[i], vec_val); // Bypasses cache + avoids RFO`,
      },
    ],
    deepDive: [
      'Multi-Level Blocking Across L1, L2, L3, and Registers',
      'Industrial BLAS libraries (BLIS, OpenBLAS, oneMKL) actually tile across four levels simultaneously: register tiles (`6×16` held in AVX-512 registers), L1 tiles, L2 tiles, and L3 panels, often packing non-contiguous strips into contiguous buffers so micro-kernels never suffer TLB misses.',
      'For write-only arrays exceeding L3 capacity, pairing tiling with non-temporal streaming stores removes the 33% RFO read penalty on the memory bus.',
    ],
    extraSections: [
      {
        id: 'tiling-sizing-formula',
        title: 'Sizing Cache Tiles Without Evicting Your Own Working Set',
        paragraphs: [
          'Never size an L1/L2 cache tile at 100% of raw SRAM capacity: associative conflicts and stack/instruction fetches steal space, so target roughly 50%–70% of cache capacity across all simultaneously resident tiles (`3 × B² × sizeof(double) ≤ 0.6 × L1_bytes` for square GEMM).',
          'For arrays divisible by large powers of two (e.g., 1024×1024 matrices), copy packed micro-panels into contiguous scratch buffers or add slight column padding to defeat L1 set-associative thrashing.',
        ],
        callout: {
          kind: 'formula',
          title: 'Safe Square Block Size Bound',
          body: 'Pick tile B so active A, B, and C sub-tiles fit in ~60% of L1d/L2: e.g. for 32 KB L1d (`3 × B² × 8B ≤ 19 KB`), B ≈ 28 (`24×24` or `16×32`).',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Multi-Level Blocked Matrix Multiply (C++)',
        language: 'cpp',
        caption: '3-loop outer blocking paired with `i-k-j` stride-1 inner micro-kernel.',
        code: `constexpr int B = 32; // 3 * 32*32 * 8B = 24 KiB (fits 32-48 KiB L1)
for (int ii = 0; ii < N; ii += B)
  for (int kk = 0; kk < N; kk += B)
    for (int jj = 0; jj < N; jj += B)
      for (int i = ii; i < std::min(N, ii + B); ++i)
        for (int k = kk; k < std::min(N, kk + B); ++k) {
          double aik = A[i * N + k];
          #pragma omp simd
          for (int j = jj; j < std::min(N, jj + B); ++j)
            C[i * N + j] += aik * Bmat[k * N + j];
        }`,
      },
      {
        title: 'OpenMP SIMD Loop Fusion + Streaming Hints',
        language: 'cpp',
        caption: 'Fuse element-wise passes and signal streaming stores when writing buffers larger than L3.',
        code: `// Use compiler nontemporal hint when out[] exceeds L3 and is not immediately reused
#pragma omp parallel for simd nontemporal(out)
for (int i = 0; i < N; ++i) {
  double t = alpha * x[i] + y[i];
  out[i] = t * scale[i];
}`,
      },
    ],
    approaches: [
      ['2D/3D Cache Blocking', 'Multiplies arithmetic intensity inside L1/L2', 'Requires choosing `B` for target cache size', 'GEMM, stencils, convolutions'],
      ['Non-Temporal Streaming Stores', 'Eliminates RFO reads and preserves hot cache lines', 'Hurts performance if output is read back soon', 'Large (> L3) write-only outputs'],
    ],
    cases: [
      ['BLIS / OpenBLAS', 'GotoBLAS Packing + Multi-Level Tiling', 'Achieves >90% of theoretical peak CPU FLOP/s by packing L2/L3 panels and keeping `mr × nr` accumulators pinned in vector registers.'],
      ['STREAM Triad Benchmark', 'Non-Temporal Store Optimization', 'Eliminates the 25%–33% RFO overhead on large write arrays, letting Triad saturate physical DRAM bus bandwidth.'],
    ],
    questions: [
      ['In C row-major storage, which loop order turns `C[i][j] += A[i][k] * B[k][j]` into stride-1 inner reads?', 'i-k-j', 'i-j-k', 'j-k-i', 'Putting `j` innermost steps sequentially across both `C[i][j]` and `B[k][j]`.'],
      ['What extra memory traffic does a non-temporal streaming store avoid?', 'Read-For-Ownership (RFO) cache-line fetch before overwrite', 'Instruction decoding', 'MPI collective sync', 'Standard write-allocate stores first load the old cache line from DRAM.'],
      ['If tile size `B` is set too large for L1 cache, what happens?', 'Tiles evict mid-pass and fall back to L2/DRAM bandwidth limits', 'FLOP count doubles', 'Compilers disable arithmetic', 'Capacity misses undo the reuse benefit of tiling.'],
    ],
  }),

  lesson('hpc-optimization', 15, 'Advanced', {
    id: 'hpc-opt-ilp',
    title: 'CPU ILP, multi-accumulators, FMA & branchless code',
    subtitle: 'Saturate superscalar execution ports by breaking loop dependencies, fusing multiply-adds, and removing unpredictable branches.',
    intuition: 'A laundry machine takes 40 minutes per load, but having 4 machines or starting a load every 10 minutes keeps wet clothes coming out continuously instead of waiting idly between loads.',
    model: 'Modern CPU cores execute 2+ FMA vector instructions per cycle, each with 4–5 cycles of latency. Exposing 8+ independent accumulators, using `__restrict__`, and replacing unpredictable branches with SIMD blends unlocks full core IPC.',
    analogy: {
      title: 'Four-Stage Assembly Line vs. One Baton',
      story: 'Adding into a single `sum += x[i]` variable forces every addition to wait 4 cycles for the previous result before starting. Splitting into 8 separate sums (`s0..s7`) lets the CPU fire 2 FMA instructions every single cycle without waiting!',
      mapping: [
        { realWorld: 'Passing 1 baton around 4-cycle track', concept: 'Loop-Carried Dependency Chain' },
        { realWorld: 'Running 8 independent lanes at once', concept: 'Multi-Accumulator ILP Unrolling' },
        { realWorld: 'Unpredictable fork forcing train to reverse', concept: 'Branch Misprediction (~18-cycle flush)' },
        { realWorld: 'Pre-signing two disjoint delivery manifests', concept: '__restrict__ Aliasing Guarantee' },
      ],
    },
    prediction: [
      'A CPU has 2 FMA ports, each with 4-cycle latency. A dot-product loop accumulates into a single scalar `sum += a[i]*b[i]`. What fraction of peak FMA throughput can that single dependency chain reach?',
      ['100% — out-of-order execution fixes it automatically', 'At most 12.5% (1 op every 4 cycles out of 2 ops/cycle capacity!)', '50%'],
      1,
      'A strict read-after-write chain on `sum` prevents parallel issue across the 4-cycle latency and 2 ports until unrolled into independent accumulators!',
    ],
    feynmanPrompt: 'Explain why `sum += a[i]*b[i]` caps at 1 op per 4 cycles on modern CPUs and how 8 accumulators + `__restrict__` fix it.',
    terms: {
      'ILP (Instruction-Level Parallelism)': 'Executing multiple independent instructions simultaneously across superscalar pipeline ports.',
      'Loop-Carried Dependency': 'A data dependency where iteration `i` reads a value modified by iteration `i-1`.',
      'FMA (Fused Multiply-Add)': 'Single instruction computing `a * b + c` with 1 rounding step and double peak FLOP/cycle.',
      'Branch Misprediction': 'Pipeline flush costing ~15–20 cycles when a CPU guesses the wrong direction of an unpredictable `if`.',
      '__restrict__': 'C/C++ qualifier promising the compiler two pointers never overlap in memory, unlocking SIMD vectorization.',
      'Strength Reduction': 'Replacing slow multi-cycle operations (division `x / d`, `pow(x, 2)`) with faster equivalents (`x * inv_d`, `x * x`).',
    },
    takeaways: [
      'Unroll reductions into 4–8 independent accumulators (`s0..s7`) to saturate dual-port 4-cycle FMA pipelines.',
      'Replace unpredictable data-dependent `if` branches in inner loops with branchless conditional moves (`cmov`) or SIMD blend masks.',
      'Mark non-overlapping output pointers with `__restrict__` and hoist loop-invariant divisions outside the loop (`inv_d = 1.0 / d`).',
    ],
    visualTechniques: [
      {
        id: 'vt-ilp-accumulators',
        name: 'Multi-Accumulator Dependency Breaking (ILP)',
        bottleneck: '4-Cycle Loop-Carried FMA Stall',
        speedup: '3× – 8× speedup',
        beforeLabel: '1 sum chain (7/8 slots idle)',
        afterLabel: '8 accumulators fill both FMA ports',
        schematic: 'ilp-accumulators',
        visualExplanation: 'Because `s0 += a[i]*b[i]` depends on the previous cycle’s `s0`, 7 out of 8 pipeline slots sit empty. Maintaining `s0..s7` vector accumulators keeps both FMA ports issuing full vectors every cycle.',
        whenToUse: 'Dot products, norms, polynomial evaluation, and reductions where float reassociation is allowed.',
        codeLanguage: 'cpp',
        codeSnippet: `double s0=0, s1=0, s2=0, s3=0, s4=0, s5=0, s6=0, s7=0;
for (int i = 0; i < n; i += 8) {
  s0 += a[i]*b[i];     s1 += a[i+1]*b[i+1]; s2 += a[i+2]*b[i+2]; s3 += a[i+3]*b[i+3];
  s4 += a[i+4]*b[i+4]; s5 += a[i+5]*b[i+5]; s6 += a[i+6]*b[i+6]; s7 += a[i+7]*b[i+7];
}`,
      },
      {
        id: 'vt-fma-strength',
        name: 'Fused Multiply-Add (FMA) & Strength Reduction',
        bottleneck: 'Slow Division / Separate Mul+Add',
        speedup: '1.5× – 4× speedup',
        beforeLabel: 'DIV (14 cyc) + separate MUL/ADD',
        afterLabel: '1-inst FMA + hoisted * inv_d',
        schematic: 'fma-strength',
        visualExplanation: 'Floating-point division (`x / d`) takes 12–20+ cycles and is weakly pipelined, whereas multiplying by a precomputed reciprocal (`x * inv_d`) pipelines every cycle and pairs directly with FMA (`std::fma`).',
        whenToUse: 'Inner loops dividing by constants/invariants or computing `pow(x, 2)`, `exp`, or trig.',
        codeLanguage: 'cpp',
        codeSnippet: `const double inv_dx2 = 1.0 / (dx * dx); // hoisted once!
for (int i = 1; i < n - 1; ++i)
  lap[i] = (u[i - 1] - 2.0 * u[i] + u[i + 1]) * inv_dx2;`,
      },
      {
        id: 'vt-branchless',
        name: 'Branchless Predication (cmov / SIMD Blend)',
        bottleneck: '18-Cycle Mispredict Pipeline Flush',
        speedup: '2× – 5× speedup',
        beforeLabel: 'Random if/else flushes pipeline',
        afterLabel: 'Ternary cmov / SIMD mask blend',
        schematic: 'branchless-mask',
        visualExplanation: 'Random ~50/50 data branches defeat the CPU branch predictor, flushing ~18 cycles of speculative work and blocking SIMD vectorization. Predicated masks compute both sides cheaply or blend active lanes with zero jumps.',
        whenToUse: 'ReLU/clamp kernels, threshold filters, binary search, and histogram binning.',
        codeLanguage: 'cpp',
        codeSnippet: `// Branchless ReLU / clamp compiles cleanly to VMAXPD / CMOV
for (int i = 0; i < n; ++i)
  y[i] = (x[i] > threshold) ? x[i] : 0.0; // no unpredictable jump`,
      },
      {
        id: 'vt-restrict',
        name: 'Pointer Aliasing Removal (__restrict__)',
        bottleneck: 'Conservative Scalar Fallback',
        speedup: '2× – 8× speedup',
        beforeLabel: 'Aliasing guard kills AVX',
        afterLabel: '__restrict__ unlocks packed SIMD',
        schematic: 'restrict-aliasing',
        visualExplanation: 'If `out` and `in` might overlap in memory (`out = in + 1`), the compiler refuses to vectorize `out[i] = in[i] + c` or emits slow runtime overlap checks. `__restrict__` proves disjoint memory to the optimizer.',
        whenToUse: 'Every C/C++ numeric kernel taking input and output pointer arguments.',
        codeLanguage: 'cpp',
        codeSnippet: `void scale_add(int n, double a,
               const double* __restrict__ x,
               double* __restrict__ y) {
  for (int i = 0; i < n; ++i) y[i] += a * x[i];
}`,
      },
    ],
    deepDive: [
      'Why Compilers Need Help With IEEE-754 Semantics',
      'Strict IEEE-754 floating-point addition is NOT associative (`(a + b) + c != a + (b + c)` due to rounding). Because of that, compilers refuse to split a single `sum += x[i]` into 8 parallel vector accumulators unless you either unroll manually or opt into `-ffast-math` / `#pragma omp simd reduction(+:sum)`.',
      'Inspect generated assembly (`objdump -d` or Compiler Explorer) to verify packed `vfmadd231pd` instructions instead of scalar `vaddsd`.',
    ],
    extraSections: [
      {
        id: 'little-law-execution-ports',
        title: 'Matching Multiple Accumulators to CPU FMA Execution Latency',
        paragraphs: [
          'Modern x86/ARM server cores execute two 512-bit FMA instructions per cycle with a 4-cycle pipeline latency (`Throughput × Latency = 8` independent in-flight FMA dependency chains required just to stay saturated!).',
          'Adding `__restrict__` on pointer parameters proves to the vectorizer that stores to `c[i]` cannot overwrite `a[i]` or `b[i]`, unlocking full SIMD FMA vectorization without runtime alias checks.',
        ],
        callout: {
          kind: 'warning',
          title: 'Single-Accumulator Reduction Bottleneck',
          body: 'One scalar `sum += a[i] * b[i]` serializes on FMA latency (4 cycles/step) even on dual-FMA hardware—4× to 8× independent accumulators recover peak core FLOP/s!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: '8-Accumulator AVX2 / OpenMP Reduction',
        language: 'cpp',
        caption: 'Hides 4-cycle FMA latency and avoids pointer aliasing penalties.',
        code: `double dot_fast(int n, const double* __restrict__ a, const double* __restrict__ b) {
  double sum = 0.0;
  #pragma omp simd reduction(+:sum) aligned(a, b : 64)
  for (int i = 0; i < n; ++i) {
    sum += a[i] * b[i];
  }
  return sum;
}`,
      },
      {
        title: 'Branchless Counting With Arithmetic Mask',
        language: 'cpp',
        caption: 'Convert a 50%-mispredicted threshold branch into zero-branch integer arithmetic.',
        code: `int count_above_branchless(int n, const float* __restrict__ v, float thresh) {
  int cnt = 0;
  #pragma omp simd reduction(+:cnt)
  for (int i = 0; i < n; ++i) {
    cnt += (v[i] > thresh); // compiles to packed compare + mask add
  }
  return cnt;
}`,
      },
    ],
    approaches: [
      ['Multi-accumulator unroll / OMP simd', 'Saturates dual FMA ports while staying portable', 'Slightly alters float rounding order vs strict left-to-right', 'Dense vector reductions & GEMM'],
      ['Branchless masking', 'Zero misprediction penalties and enables SIMD', 'Evaluates expressions unconditionally', 'Randomly distributed threshold filters'],
    ],
    cases: [
      ['Eigen / xsimd / BLIS', 'Register-Blocked FMA Micro-Kernels', 'Unrolls 4–8 independent vector accumulators inside inner loops to achieve >90% of hardware peak GFLOP/s.'],
      ['ClickHouse / DuckDB', 'Branchless Vectorized Filters', 'Replaced per-row `if` predicates with SIMD comparison bitmasks so analytical scans never stall on branch mispredictions.'],
    ],
    questions: [
      ['Why does strict IEEE-754 mode prevent a compiler from auto-splitting `sum += x[i]` into 8 accumulators?', 'Floating-point addition is non-associative, so reordering changes rounding', 'CPUs lack vector adders', 'Registers cannot hold doubles', 'Reassociation requires `#pragma omp simd reduction` or explicit unrolling.'],
      ['What does `__restrict__` communicate to a C/C++ compiler?', 'Pointer targets do not overlap in memory', 'Memory is read-only', 'Allocate on GPU', 'Disjoint pointers allow safe SIMD loads and stores without runtime alias checks.'],
      ['Why can replacing an `if` with a ternary / mask speed up a loop by 3×?', 'Eliminates ~18-cycle pipeline flushes on unpredictable data and unlocks SIMD', 'Turns RAM into SRAM', 'Skips loop bounds', 'Branchless masks execute in constant time regardless of data randomness.'],
    ],
  }),

  lesson('hpc-optimization', 16, 'Advanced', {
    id: 'hpc-opt-numa',
    title: 'NUMA first-touch, thread affinity & false sharing',
    subtitle: 'Scale across multi-socket servers by pinning threads, placing pages locally, and eliminating cache-line ping-pong.',
    intuition: 'If all workers from Building B have to walk across a narrow skybridge to Building A’s supply room, the skybridge jams—even if Building B has its own empty warehouse.',
    model: 'On dual-socket servers, OS First-Touch allocates each 4 KiB page on the socket that first writes to it. Parallel initialization, core pinning (`OMP_PROC_BIND`), 64-byte padding against false sharing, and thread privatization unlock full multi-socket memory bandwidth.',
    analogy: {
      title: 'Two Warehouses Connected by a Narrow Skybridge',
      story: 'Each CPU socket has its own ultra-fast local RAM warehouse (IMC), connected by a slower cross-socket bridge (UPI/Infinity Fabric). If Thread 0 initializes a 40 GB array alone before a parallel loop, every page lands in Socket 0’s warehouse—forcing Socket 1 to drag half the data across the bridge!',
      mapping: [
        { realWorld: 'Worker 0 stocking only Warehouse A', concept: 'Serial Init NUMA Imbalance' },
        { realWorld: 'Each team stocking its own local building', concept: 'Parallel First-Touch Allocation' },
        { realWorld: 'Two clerks fighting over one clipboard', concept: '64B Cache-Line False Sharing' },
        { realWorld: 'Private scratchpads merged once at end', concept: 'Thread-Local Privatization' },
      ],
    },
    prediction: [
      'A 16-thread OpenMP program runs across 2 sockets (8 cores/socket). Eight threads update adjacent `long counters[16]` elements (`counters[tid]++`) inside a tight loop. What happens to throughput?',
      ['Scales 16× cleanly because each thread touches a different index', 'Collapses slower than 1 thread because adjacent `long`s share the same 64-byte cache line (False Sharing)!', 'Triggers an OS segmentation fault'],
      1,
      'Eight 8-byte `long`s sit inside ONE 64-byte cache line! Every write forces hardware MESI coherence to invalidate and bounce the line across sockets.',
    ],
    feynmanPrompt: 'Explain First-Touch page placement on Linux and why two threads writing different variables (`a` and `b`) can still stall each other.',
    terms: {
      'NUMA (Non-Uniform Memory Access)': 'Multi-socket server architecture where local socket RAM is faster and higher-bandwidth than remote socket RAM.',
      'First-Touch Policy': 'Linux OS rule mapping a physical page onto the NUMA node of the thread that first writes (page-faults) to it.',
      'Thread Affinity': 'Binding OS threads to specific physical cores (`OMP_PROC_BIND=close/spread`) so the OS never migrates them away from hot L1/L2 caches.',
      'False Sharing': 'Hardware coherence stalls when distinct threads modify independent variables residing within the same 64-byte cache line.',
      'MESI Coherence': 'Cache protocol maintaining consistency across cores; writing to a shared line invalidates all other cores’ copies.',
      'Privatization': 'Replacing shared atomic updates with thread-private accumulators merged once after the parallel loop.',
    },
    takeaways: [
      'Initialize large arrays in parallel with the exact same OpenMP schedule used during compute so First-Touch places pages locally.',
      'Pin threads with `OMP_PROC_BIND=spread` (bandwidth-bound across sockets) or `close` (cache sharing) and `OMP_PLACES=cores`.',
      'Pad per-thread structs to 64 bytes (`alignas(64)`) or use thread-local privatization to erase false sharing and atomic contention.',
    ],
    visualTechniques: [
      {
        id: 'vt-numa-first-touch',
        name: 'Parallel First-Touch NUMA Page Placement',
        bottleneck: 'Saturated Single IMC & Remote UPI Hops',
        speedup: '2× – 4× speedup',
        beforeLabel: 'Thread-0 Init → Socket 0 Only',
        afterLabel: 'Parallel Init → All IMCs Local',
        schematic: 'numa-first-touch',
        visualExplanation: 'Linux assigns physical RAM pages only on first write (`malloc` touches zero pages!). Initializing serially on Thread 0 pins 100% of pages to Socket 0. Initializing inside `#pragma omp parallel for` splits pages cleanly across all sockets.',
        whenToUse: 'Every multi-socket CPU workload allocating arrays larger than L3 cache.',
        codeLanguage: 'cpp',
        codeSnippet: `double* a = new double[N]; // virtual memory only, no physical pages yet!
#pragma omp parallel for schedule(static)
for (int i = 0; i < N; ++i) a[i] = 0.0; // First-Touch pins local NUMA pages`,
      },
      {
        id: 'vt-thread-affinity',
        name: 'Core Pinning & Socket Affinity',
        bottleneck: 'OS Thread Migration & Cold Caches',
        speedup: '1.3× – 2.5× speedup',
        beforeLabel: 'Unpinned Threads Drift Across Sockets',
        afterLabel: 'OMP_PLACES=cores + PROC_BIND',
        schematic: 'thread-affinity',
        visualExplanation: 'Without affinity, the Linux scheduler migrates threads across sockets, throwing away warm L1/L2 caches and breaking First-Touch locality. Binding threads to dedicated physical cores eliminates migration jitter.',
        whenToUse: 'All production OpenMP and hybrid MPI+OpenMP runs.',
        codeLanguage: 'bash',
        codeSnippet: `export OMP_NUM_THREADS=16
export OMP_PLACES=cores
export OMP_PROC_BIND=spread  # spread across sockets for memory bandwidth`,
      },
      {
        id: 'vt-false-sharing',
        name: 'False-Sharing Elimination (alignas(64) Padding)',
        bottleneck: 'MESI Cache-Line Ping-Pong',
        speedup: '5× – 20× speedup',
        beforeLabel: 'Adjacent counters share 64B line',
        afterLabel: 'alignas(64) isolates each core',
        schematic: 'false-sharing-pad',
        visualExplanation: 'Cores exchange ownership in 64-byte cache-line granularity. Placing `cnt[0]` and `cnt[1]` 8 bytes apart forces every increment to stall waiting for cross-socket invalidation. `alignas(64)` separates them cleanly.',
        whenToUse: 'Per-thread counters, histogram bins, lock-free ring buffer head/tail pointers.',
        codeLanguage: 'cpp',
        codeSnippet: `struct alignas(64) PaddedCounter { uint64_t val = 0; };
PaddedCounter counts[MAX_THREADS]; // Each thread owns an isolated 64B line`,
      },
      {
        id: 'vt-privatization',
        name: 'Thread-Local Privatization vs. Hot Atomics',
        bottleneck: 'Serialized Atomic Lock Contention',
        speedup: '10× – 50× speedup',
        beforeLabel: '16 threads hammer 1 atomic',
        afterLabel: 'Private stack regs + 1 merge',
        schematic: 'thread-privatization',
        visualExplanation: 'Calling `atomic_fetch_add` on a hot histogram bucket or sum serializes all 64 cores into a single queue. Accumulating in local stack registers and merging once at loop end runs completely lock-free.',
        whenToUse: 'Histograms, reductions, sparse assembly, and counters.',
        codeLanguage: 'cpp',
        codeSnippet: `#pragma omp parallel
{
  uint64_t local_bins[256] = {0};
  #pragma omp for nowait
  for (int i = 0; i < N; ++i) local_bins[bucket(data[i])]++;
  #pragma omp critical
  for (int b = 0; b < 256; ++b) global_bins[b] += local_bins[b];
}`,
      },
    ],
    deepDive: [
      'Diagnosing NUMA & Coherence Stalls With `numastat` and `perf`',
      'On multi-socket AMD EPYC (with 4–8 chiplets/CCDs per socket) or Intel Xeon systems, a single socket already contains multiple NUMA domains (`numactl --hardware`). Run `perf c2c` (Cache-to-Cache) to detect exact structs suffering remote HITM (Hit Modified) false sharing.',
      'Even `std::atomic` reads/writes or `malloc` inside hot worker threads can quietly introduce coherence traffic unless memory is pre-allocated per NUMA node.',
    ],
    extraSections: [
      {
        id: 'first-touch-page-pinning',
        title: 'First-Touch NUMA Allocation & Thread Pinning Invariants',
        paragraphs: [
          'Linux binds a virtual page on first write page-fault—NOT on `malloc()`! If thread 0 initializes an entire array serially in a setup loop, 100% of physical RAM pages live on Socket 0, starving threads on Socket 1 across the slower UPI/Infinity Fabric link.',
          'Always zero-initialize arrays inside an OpenMP `#pragma omp parallel for schedule(static)` loop matching the exact thread pinning (`OMP_PROC_BIND=close`, `OMP_PLACES=cores`) used during compute.',
        ],
        callout: {
          kind: 'warning',
          title: 'Serial Initialization Traps Multi-Socket Jobs',
          body: 'Zeroing memory on rank/thread 0 before spawning workers forces every remote NUMA socket to stream across cross-socket interconnects—cutting aggregate memory bandwidth in half!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'NUMA-Aware Parallel Init + Affinity Run',
        language: 'cpp',
        caption: 'Pair static parallel first-touch initialization with identical compute scheduling.',
        code: `void stream_numa_safe(int n, double* a, double* b, double* c, double s) {
  #pragma omp parallel for schedule(static)
  for (int i = 0; i < n; ++i) { b[i] = 1.0; c[i] = 2.0; } // First-Touch

  #pragma omp parallel for schedule(static)
  for (int i = 0; i < n; ++i) { a[i] = b[i] + s * c[i]; }  // 100% local!
}`,
      },
      {
        title: 'Zero-Contention Cache-Aligned Thread Buffers',
        language: 'cpp',
        caption: 'Prevent false sharing in custom thread pools or lock-free SPSC queues.',
        code: `struct RingQueue {
  alignas(64) std::atomic<size_t> head{0}; // producer cache line
  alignas(64) std::atomic<size_t> tail{0}; // consumer cache line
  alignas(64) uint64_t slots[1024];
};`,
      },
    ],
    approaches: [
      ['Parallel First-Touch + spread', 'Saturates all socket memory controllers together', 'Requires matching init & compute schedules', 'Memory-bandwidth-bound solvers'],
      ['Thread-Local Privatization', 'Zero coherence traffic during parallel work', 'Needs O(T × state) extra stack/heap RAM', 'Histograms, reductions, sparse FEM'],
    ],
    cases: [
      ['AMD EPYC / Fugaku HPC Nodes', 'Chiplet Sub-NUMA Binding', 'Using 1 MPI rank per chiplet (NPS4) + OpenMP local First-Touch keeps 100% of STREAM memory bandwidth strictly within local CCDs.'],
      ['Linux Kernel / DPDK', 'Cache-Aligned Ring Pointers', 'Separating `head` and `tail` indices onto distinct 64B cache lines prevented cross-core coherence collapse in high-speed packet rings.'],
    ],
    questions: [
      ['Why does `malloc(10GB)` followed by a single-threaded memset hurt multi-socket OpenMP speed?', 'First-Touch pins all 10 GB onto Socket 0, forcing remote sockets across the interconnect', 'malloc puts memory on disk', 'OpenMP disables L1 cache', 'Physical pages bind to the NUMA node of the first writing thread.'],
      ['How do you fix false sharing between `head` and `tail` counters modified by two cores?', 'Pad/align each counter to its own 64-byte cache line (`alignas(64)`)', 'Make them `volatile`', 'Put them in the same struct bitfield', '`alignas(64)` stops independent writes from invalidating the same cache line.'],
      ['Which OpenMP binding policy maximizes aggregate DRAM bandwidth across a 2-socket node?', '`OMP_PROC_BIND=spread`', '`OMP_PROC_BIND=false`', '`OMP_NUM_THREADS=1`', 'Spreading threads evenly across sockets taps both memory controllers.'],
    ],
  }),

  lesson('hpc-optimization', 17, 'Advanced', {
    id: 'hpc-opt-gpu-mem',
    title: 'GPU coalescing, shared-memory banks & kernel fusion',
    subtitle: 'Align 32-thread warp accesses to 128B HBM sectors, erase 32-way SRAM bank conflicts, and fuse memory-bound kernels.',
    intuition: '32 swimmers diving into 32 parallel lanes finish together in 1 second; if all 32 squeeze through Lane 0 one by one, the exact same race takes 32 seconds.',
    model: 'GPU HBM bursts transfer 32-byte/128-byte coalesced sectors per warp, while on-chip Shared Memory splits into 32 4-byte banks. Column padding (`[32][33]`), kernel fusion, and `cp.async` double buffering maximize both HBM and SRAM bandwidth.',
    analogy: {
      title: '32 Tollbooths vs. Single-Lane Funnel',
      story: 'On-chip GPU Shared Memory has 32 independent tollbooths (banks) rotating every 4 bytes. If Thread 0..31 read horizontally across a row, each hits its own booth in 1 cycle. If a `[32][32]` matrix forces all 32 threads to read vertically down Column 0, every thread hits Booth 0 at once—serializing 32×!',
      mapping: [
        { realWorld: '1 bus carrying 32 adjacent riders', concept: 'Coalesced 128B HBM Warp Load' },
        { realWorld: '32 cars all queuing at Tollbooth 0', concept: '32-Way Shared Bank Conflict' },
        { realWorld: 'Adding 1 empty column shifts each row +1 booth', concept: '`__shared__ float tile[32][33]`' },
        { realWorld: 'Doing 3 chores before driving home', concept: 'Producer-Consumer Kernel Fusion' },
      ],
    },
    prediction: [
      'A CUDA matrix-transpose tile is declared `__shared__ float tile[32][32]`. Warps write columns into rows: `tile[threadIdx.x][threadIdx.y]`. How many ways does the warp collide in shared memory?',
      ['Zero conflicts', '32-way bank conflict (all 32 threads hit the exact same bank!)', '2-way conflict'],
      1,
      'Because the row width is 32 (equal to the 32 banks), `tile[0][y]`, `tile[1][y]`, ..., `tile[31][y]` all map to Bank `y`!',
    ],
    feynmanPrompt: 'Explain why `[32][33]` padding fixes a 32-way shared-memory bank conflict and why Kernel Fusion shrinks HBM traffic.',
    terms: {
      'Memory Coalescing': 'Hardware combining 32 warp thread addresses into the minimum number of contiguous 32B/128B HBM sector transactions.',
      'Shared-Memory Bank': 'One of 32 independent 4-byte-wide on-chip SRAM modules serving consecutive 32-bit words round-robin.',
      'Bank Conflict': 'Serialization occurring when multiple threads in the same warp access different addresses mapping to the same SRAM bank.',
      'Kernel Fusion': 'Merging sequential GPU kernels (`LayerNorm + GELU + Bias`) into one kernel so intermediates stay in registers/SRAM.',
      'cp.async / TMA': 'Hardware asynchronous copy moving HBM tiles straight into Shared Memory without stalling warps in registers.',
      'Double Buffering': 'Ping-ponging two SRAM buffers so tile `K+1` loads asynchronously while warps compute tile `K`.',
    },
    takeaways: [
      'Map `threadIdx.x` to the fastest-varying (contiguous) array dimension so every warp achieves 100% coalesced HBM sectors.',
      'Pad 2D shared-memory tiles by `+1` column (`__shared__ float s[32][33]`) to eliminate power-of-two column bank conflicts.',
      'Fuse element-wise chains (`Bias + ReLU + Dropout`) into one kernel and overlap tile loads with `cp.async` double buffering.',
    ],
    visualTechniques: [
      {
        id: 'vt-gpu-coalescing',
        name: 'Global HBM Warp Coalescing (128B Sectors)',
        bottleneck: 'Uncoalesced Strided HBM Sectors',
        speedup: '4× – 16× speedup',
        beforeLabel: 'threadIdx.x strided → 32 HBM fetches',
        afterLabel: 'threadIdx.x contiguous → 1 burst',
        schematic: 'gpu-coalescing',
        visualExplanation: 'If thread `t` reads `A[t * N]` (column-major in C), 32 threads touch 32 distant 128B sectors—wasting >95% of HBM bandwidth. Mapping `threadIdx.x` to contiguous `x` coalesces all 32 loads into 1–4 sectors.',
        whenToUse: 'Every CUDA/HIP/Triton global memory read and write.',
        codeLanguage: 'cuda',
        codeSnippet: `int col = blockIdx.x * blockDim.x + threadIdx.x; // contiguous along x!
int row = blockIdx.y * blockDim.y + threadIdx.y;
out[row * width + col] = in[row * width + col];`,
      },
      {
        id: 'vt-bank-conflict',
        name: 'Shared-Memory Tiling + `+1` Bank Padding',
        bottleneck: '32-Way Shared SRAM Serialization',
        speedup: '3× – 12× speedup',
        beforeLabel: '[32][32] → 32 threads hit Bank 0',
        afterLabel: '[32][33] → 32 banks in 1 cycle',
        schematic: 'bank-conflict-pad',
        visualExplanation: 'With 32 banks of 4 bytes, row width 32 puts `(row, col)` and `(row+1, col)` in the exact same bank. Changing `[32][32]` to `[32][33]` shifts every row by +1 bank, giving conflict-free 1-cycle column reads.',
        whenToUse: 'Matrix transpose, 2D stencil halos, FFT bit-reversal, and GEMM shared-memory tiles.',
        codeLanguage: 'cuda',
        codeSnippet: `__shared__ float tile[32][33]; // +1 padding skews column accesses across 32 banks
tile[threadIdx.y][threadIdx.x] = in[row * N + col];
__syncthreads();
out[t_row * N + t_col] = tile[threadIdx.x][threadIdx.y]; // 0 bank conflicts!`,
      },
      {
        id: 'vt-gpu-fusion',
        name: 'Producer-Consumer GPU Kernel Fusion',
        bottleneck: 'Repeated HBM Round-Trips',
        speedup: '2× – 6× speedup',
        beforeLabel: '3 Kernels → 3 HBM Read/Writes',
        afterLabel: '1 Fused Kernel → Registers Only',
        schematic: 'gpu-kernel-fusion',
        visualExplanation: 'Launching separate kernels for `BiasAdd`, `GELU`, and `LayerNorm` forces each step to write gigabytes to HBM and read them right back. Fusing them computes the entire chain inside warp registers.',
        whenToUse: 'Transformer attention/FFN blocks, PyTorch `torch.compile`/Triton, and PDE operators.',
        codeLanguage: 'cuda',
        codeSnippet: `// Fused Bias + Scale + GELU in one HBM read & write
float v = x[i] + bias[col];
out[i] = 0.5f * v * (1.0f + tanhf(0.79788456f * (v + 0.044715f * v * v * v)));`,
      },
      {
        id: 'vt-cp-async',
        name: 'cp.async / TMA Double-Buffered Pipelining',
        bottleneck: 'Global Load Stalls Between Tiles',
        speedup: '1.4× – 2.2× speedup',
        beforeLabel: 'Load Tile → Wait → Compute',
        afterLabel: 'Load Tile K+1 || Compute Tile K',
        schematic: 'cp-async-pipeline',
        visualExplanation: 'Traditional shared-memory tiling loads HBM → registers → SRAM, then blocks at `__syncthreads()`. Ampere/Hopper `cp.async` and TMA stream the next tile directly from HBM into SRAM buffer B while warps compute on buffer A.',
        whenToUse: 'Large GEMM, FlashAttention, and convolution loops on Ampere/Hopper+ GPUs.',
        codeLanguage: 'cuda',
        codeSnippet: `// Stage K+1 asynchronously into ping-pong shared buffer while computing Stage K
__pipeline_memcpy_async(&smem[next][ty][tx], &gmem[next_tile], sizeof(float4));
__pipeline_commit();
compute_tile(smem[curr]);`,
      },
    ],
    deepDive: [
      'Shared Memory Is 10× Faster Than HBM—Until Bank Conflicts Hit',
      'An NVIDIA H100 delivers ~3.35 TB/s of HBM3 bandwidth, while its aggregate on-chip Shared Memory exceeds 30+ TB/s. Treating Shared Memory as an explicit software-managed L1 scratchpad lets transposed writes and multi-point stencils stay coalesced on HBM.',
      'Check Nsight Compute (`ncu`) `l1tex__data_bank_conflicts_pipe_lsu_mem_shared` to spot hidden 2-way or 32-way SRAM collisions immediately.',
    ],
    extraSections: [
      {
        id: 'coalescing-and-async-copy',
        title: 'Coalesced 128-Byte Sectors & Asynchronous `cp.async` Staging',
        paragraphs: [
          'When all 32 threads in a warp read consecutive 4-byte floats, the GPU memory controller satisfies the entire warp with one coalesced 128-byte cache-line transaction. Strided column reads serialize across 32 transactions—dropping effective HBM utilization by up to 8×–32×.',
          'On Ampere and Hopper GPUs, `cp.async` / Tensor Memory Accelerator (TMA) streams global HBM tiles directly into Shared Memory while warps simultaneously compute on the previous double-buffered tile.',
        ],
        callout: {
          kind: 'insight',
          title: 'Classic 32-Bank Conflict Cure: `+1` Padding or XOR Swizzle',
          body: 'Changing `float tile[32][32]` to `float tile[32][33]` (or XOR-swizzling column bits) shifts consecutive rows by 1 SRAM bank, turning a 32-way column serialization into 32 parallel hits.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Conflict-Free Coalesced CUDA Transpose',
        language: 'cuda',
        caption: 'Coalesced global loads, `+1` padded shared memory, and coalesced global writes.',
        code: `__global__ void transpose_fast(int N, const float* __restrict__ in, float* __restrict__ out) {
  __shared__ float tile[32][33]; // +1 padding erases 32-way bank conflicts
  int x = blockIdx.x * 32 + threadIdx.x;
  int y = blockIdx.y * 32 + threadIdx.y;
  if (x < N && y < N) tile[threadIdx.y][threadIdx.x] = in[y * N + x];
  __syncthreads();
  int tx = blockIdx.y * 32 + threadIdx.x;
  int ty = blockIdx.x * 32 + threadIdx.y;
  if (tx < N && ty < N) out[ty * N + tx] = tile[threadIdx.x][threadIdx.y];
}`,
      },
      {
        title: 'Fused Triton-Style Elementwise Epilogue',
        language: 'python',
        caption: 'Fuse residual add, bias, and SiLU inside SRAM/registers before writing back to HBM once.',
        code: `# Conceptual Triton fused epilogue (1 HBM write instead of 3 launches)
acc = tl.dot(a_tile, b_tile)
acc = acc + tl.load(bias_ptr + offs_n)[None, :]
acc = acc * tl.sigmoid(acc) + tl.load(residual_ptr + offs)
tl.store(out_ptr + offs, acc)`,
      },
    ],
    approaches: [
      ['Shared Memory +1 Padding', 'Eliminates column-access SRAM serialization cleanly', 'Costs ~3% extra shared memory per tile', 'Transpose, GEMM, 2D stencils'],
      ['Kernel Fusion', 'Removes intermediate HBM traffic and launch overhead', 'Increases register pressure if too many ops fuse', 'AI layers, PDEs, image pipelines'],
    ],
    cases: [
      ['FlashAttention (Tri Dao)', 'SRAM Tiling + Kernel Fusion', 'Avoided materializing the `N × N` attention matrix in HBM by tiling Q/K/V inside GPU SRAM—yielding 3×–7× wall-clock speedup and linear memory.'],
      ['PyTorch `torch.compile` / Inductor', 'Automated Pointwise & Reduction Fusion', 'Compiles dozens of separate PyTorch ops into fused Triton kernels to slash HBM round-trips.'],
    ],
    questions: [
      ['Why does `__shared__ float tile[32][33]` eliminate bank conflicts on column reads?', 'The extra column shifts each row by +1 bank so 32 vertical elements land in 32 distinct banks', 'It doubles GPU HBM clock', 'It disables warps', 'Modulo-32 bank arithmetic spreads stride-33 accesses evenly across all 32 banks.'],
      ['What is the #1 performance gain of fusing `Bias + ReLU + LayerNorm` into one GPU kernel?', 'Eliminating intermediate HBM global memory reads and writes', 'Increasing PCIe lanes', 'Reducing float bits to 4', 'Keeping intermediates in warp registers removes slow HBM trips.'],
      ['Which thread index should map to the contiguous trailing array index in CUDA?', '`threadIdx.x`', '`blockIdx.z`', '`threadIdx.y` exclusively', 'Consecutive `threadIdx.x` values form a warp that coalesces contiguous addresses into single bursts.'],
    ],
  }),

  lesson('hpc-optimization', 18, 'Advanced', {
    id: 'hpc-opt-precision',
    title: 'Tensor Cores, mixed precision & occupancy tuning',
    subtitle: 'Exploit hardware matrix engines (MMA), recover FP64 accuracy via iterative refinement, and balance SM register occupancy.',
    intuition: 'Instead of solving an entire puzzle carefully with an expensive fountain pen, sketch the draft in 1 second with a wide marker, then fix only the tiny rounding errors with the fountain pen.',
    model: 'Tensor Cores compute 16×16×16 matrix tiles in 1 instruction (8×–16× faster than scalar SIMT); iterative refinement recovers full FP64 accuracy from BF16/FP16 factors; managing register pressure (`__launch_bounds__`) and warp shuffles keeps SMs busy without spilling.',
    analogy: {
      title: 'Wide Paint Roller + Fine Detail Brush',
      story: 'Solving a massive matrix purely in FP64 SIMT is like painting an entire mural with a single fine-tip brush. BF16/FP16 Tensor Cores are a 16-inch wide roller doing 95% of the heavy lifting at 8×–16× speed, followed by a quick FP64 residual refinement pass to nail the exact final pixels!',
      mapping: [
        { realWorld: '16-inch wide roller painting blocks at once', concept: 'Tensor Core MMA (16×16×16)' },
        { realWorld: 'Fast draft + fine precision touch-up', concept: 'Mixed-Precision Iterative Refinement' },
        { realWorld: 'Too many tools overflowing pocket onto floor', concept: 'Register Spill to Local HBM' },
        { realWorld: 'Workers passing numbers hand-to-hand', concept: 'Warp Shuffle (`__shfl_down_sync`)' },
      ],
    },
    prediction: [
      'A CUDA kernel uses 128 registers per thread at 256 threads/block on an SM with 65,536 total registers. How many blocks can reside simultaneously on that SM?',
      ['8 blocks (100% occupancy)', 'At most 2 blocks (25% occupancy—65,536 / (128×256) = 2) and high risk of register spills!', '64 blocks'],
      1,
      'Register count per thread directly caps how many warps fit in the SM’s 65,536-register file—and exceeding 255 regs/thread spills straight to slow HBM!',
    ],
    feynmanPrompt: 'Explain how Mixed-Precision Iterative Refinement achieves FP64 accuracy at near-FP16 speed, and why 100% occupancy is not always fastest.',
    terms: {
      'Tensor Core (MMA)': 'Dedicated GPU systolic matrix engine executing `D = A × B + C` on whole matrix fragments per cycle.',
      'Mixed Precision': 'Computing heavy matrix multiplications in BF16/FP16/TF32 while accumulating sums in FP32 for numerical stability.',
      'Iterative Refinement': 'Solving `Ax = b` with fast low-precision factorization, then correcting residuals `r = b - Ax` in FP64.',
      'Register Spill': 'Compiler saving excess per-thread variables into slow device local memory (HBM) when register limits are exceeded.',
      '__launch_bounds__': 'CUDA attribute informing the compiler of max threads/block so it caps register usage to meet target occupancy.',
      'Warp Shuffle': 'Direct register-to-register communication across 32 threads in a warp (`__shfl_down_sync`) without touching Shared Memory.',
    },
    takeaways: [
      'Shape matrix/convolution tiles to Tensor Core multiples (`M, N, K` divisible by 8 or 16) to unlock 8×–16× MMA throughput.',
      'Accumulate BF16/FP16 products into FP32/FP64 accumulators and apply iterative refinement when full FP64 accuracy is mandatory.',
      'Use `__launch_bounds__` to avoid register spills, and replace final shared-memory reduction trees with `__shfl_down_sync`.',
    ],
    visualTechniques: [
      {
        id: 'vt-tensor-mma',
        name: 'Tensor Core Matrix-Multiply-Accumulate (MMA)',
        bottleneck: 'Scalar SIMT Throughput Ceiling',
        speedup: '4× – 16× speedup',
        beforeLabel: '1×1 SIMT Scalar FMA Lanes',
        afterLabel: '16×16×16 Tensor Core MMA Tile',
        schematic: 'tensor-core-mma',
        visualExplanation: 'Scalar CUDA cores issue one FMA per thread per cycle. Tensor Cores evaluate entire matrix-tile products (`16×16×16`) in hardware per warp instruction—delivering nearly an order of magnitude higher compute density.',
        whenToUse: 'GEMM, convolutions, Transformers, batched linear algebra (`M,N,K % 16 == 0`).',
        codeLanguage: 'cuda',
        codeSnippet: `// WMMA / CUTLASS fragment multiply-accumulate: BF16 inputs -> FP32 accumulator
wmma::fragment<wmma::matrix_a, 16, 16, 16, __nv_bfloat16, wmma::row_major> a_frag;
wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;
wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);`,
      },
      {
        id: 'vt-iter-refine',
        name: 'Mixed Precision + FP64 Iterative Refinement',
        bottleneck: 'Slow Full-FP64 Factorizations',
        speedup: '2.5× – 6× speedup',
        beforeLabel: 'All-FP64 Solve (slowest path)',
        afterLabel: 'BF16/FP32 Solve + FP64 Residual',
        schematic: 'iterative-refinement',
        visualExplanation: 'Factoring a dense system (`LU`/`Cholesky`) in FP16 Tensor Cores runs up to 8× faster than FP64. Computing the tiny residual `r = b - Ax` in FP64 and refining `x += dx` recovers full 15-digit FP64 precision in 2–3 iterations!',
        whenToUse: 'HPC linear solvers (`HPL-MxP`), structural mechanics, and scientific PDEs.',
        codeLanguage: 'cpp',
        codeSnippet: `// Factor A in FP16/BF16 Tensor Cores, then refine in FP64:
for (int iter = 0; iter < 3; ++iter) {
  r_fp64 = b_fp64 - A_fp64 * x_fp64;   // exact FP64 residual
  dx_fp16 = solve_lu_fp16(r_fp64);     // fast Tensor Core back-sub
  x_fp64 += dx_fp16;
}`,
      },
      {
        id: 'vt-reg-occupancy',
        name: 'Register Pressure & Spill Prevention',
        bottleneck: 'Low SM Occupancy & Local-Mem Spills',
        speedup: '1.5× – 4× speedup',
        beforeLabel: '128 regs → 25% warps + HBM spills',
        afterLabel: '__launch_bounds__ → 0 spills',
        schematic: 'register-occupancy',
        visualExplanation: 'Heavy unrolling allocates 100+ registers per thread, dropping resident warps below what hides HBM latency or spilling variables into local HBM memory. `__launch_bounds__(256, 2)` enforces a clean register budget.',
        whenToUse: 'Complex GPU kernels showing `lmem` spills in Nsight Compute.',
        codeLanguage: 'cuda',
        codeSnippet: `__global__ void __launch_bounds__(256, 2) // max 256 thr/blk, min 2 blks/SM
physics_step(int n, const float* __restrict__ in, float* __restrict__ out) {
  // Compiler caps registers <= 128 without spilling
}`,
      },
      {
        id: 'vt-warp-shuffle',
        name: 'Warp-Shuffle Register Reductions',
        bottleneck: 'Shared-Memory & Barrier Overhead',
        speedup: '1.5× – 3× speedup',
        beforeLabel: 'Shared SRAM + __syncthreads()',
        afterLabel: '__shfl_down_sync in Registers',
        schematic: 'warp-shuffle',
        visualExplanation: 'Reducing 32 values inside a warp through Shared Memory wastes SRAM bandwidth and forces `__syncthreads()`. `__shfl_down_sync` exchanges register values directly across warp lanes in 5 butterfly steps.',
        whenToUse: 'Warp-level sums, max/min reductions, softmax normalizing constants, and dot products.',
        codeLanguage: 'cuda',
        codeSnippet: `__inline__ __device__ float warp_sum(float val) {
  for (int offset = 16; offset > 0; offset >>= 1)
    val += __shfl_down_sync(0xffffffff, val, offset);
  return val; // lane 0 holds total sum of all 32 warp threads
}`,
      },
    ],
    deepDive: [
      'Occupancy vs. Instruction-Level Parallelism (Little’s Law on GPUs)',
      '100% occupancy is NOT always required—Vasily Volkov showed that kernels with strong ILP (register blocking of `8×8` output tiles per thread) often run fastest at ~50% occupancy because those registers prevent repeated Shared/HBM loads.',
      'The true red flag in Nsight Compute is **local memory spilling** (`local_load`/`local_store` sectors) paired with low active warp stall reasons showing Long Scoreboard HBM waits.',
    ],
    extraSections: [
      {
        id: 'tensor-cores-and-refinement',
        title: 'Mixed-Precision Tensor Cores & Iterative Refinement',
        paragraphs: [
          'Modern Tensor Cores execute matrix multiply-accumulate (`D = A × B + C`) in TF32/BF16/FP8 with FP32 accumulation at roughly 8×–16× the throughput of scalar FP64 CUDA cores—while also shrinking weight and KV-cache HBM traffic proportionally.',
          'When scientific solvers still need full FP64 accuracy, **Mixed-Precision Iterative Refinement** runs the expensive `O(N³)` LU/Cholesky factorization in FP16/BF16 or FP32 and runs only lightweight `O(N²)` residual corrections (`r = b - A·x`) in FP64.',
        ],
        callout: {
          kind: 'warning',
          title: 'Watch Out for Register Spills Above 255 Regs/Thread',
          body: 'CUDA caps hardware registers at 255 per thread; exceeding that forces silent spills into slow global/L1 Local Memory (`__local__`), cratering kernel bandwidth.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Block Reduction via Warp Shuffle + Shared Merge',
        language: 'cuda',
        caption: 'Reduces 256 threads using zero-barrier warp shuffles and only 8 floats of Shared Memory.',
        code: `__device__ float block_reduce_sum(float val) {
  static __shared__ float warp_sums[8];
  int lane = threadIdx.x & 31, wid = threadIdx.x >> 5;
  for (int off = 16; off > 0; off >>= 1) val += __shfl_down_sync(0xffffffff, val, off);
  if (lane == 0) warp_sums[wid] = val;
  __syncthreads();
  val = (threadIdx.x < 8) ? warp_sums[lane] : 0.0f;
  if (wid == 0) for (int off = 4; off > 0; off >>= 1) val += __shfl_down_sync(0xffffffff, val, off);
  return val;
}`,
      },
      {
        title: 'Tensor Core Aligned GEMM Dimension Padding',
        language: 'cpp',
        caption: 'Pad matrix dimensions to multiples of 16 bytes/elements so cuBLAS/CUTLASS dispatches Tensor Core kernels.',
        code: `inline int align_up_16(int dim) { return (dim + 15) & ~15; }
// Even padding 1001 -> 1008 often yields 5x speedup by unlocking Tensor Core MMA paths!`,
      },
    ],
    approaches: [
      ['Tensor Core MMA (BF16/FP16/TF32)', '8×–16× higher peak FLOP/s than scalar SIMT', 'Requires aligned `16×` shapes and lower input precision', 'Deep learning, dense algebra, batched GEMM'],
      ['FP64 Iterative Refinement', 'Full 64-bit accuracy using fast FP16 factorization', 'Only applicable to well-conditioned linear systems', 'HPL-MxP, FEM solvers, engineering sims'],
    ],
    cases: [
      ['HPL-MxP Exascale Benchmark', '2+ ExaFLOP/s Mixed-Precision Solve', 'Used Tensor Core FP16 LU factorization with FP64 iterative refinement on Frontier & Aurora to shatter exascale barriers while passing strict FP64 validation.'],
      ['NVIDIA cuBLAS / CUTLASS', 'Warp-Specialized Tensor Pipelines', 'Combines `__launch_bounds__`, register tile blocking, and warp shuffles to sustain >85% of hardware Tensor Core peak.'],
    ],
    questions: [
      ['What happens when a CUDA kernel exceeds the SM’s per-thread register limit?', 'The compiler spills variables into slow local memory backed by HBM', 'The GPU doubles clock frequency', 'Warp size shrinks to 8', 'Register spills add severe local-memory load/store traffic.'],
      ['How does `__shfl_down_sync` speed up warp-level reductions?', 'Threads exchange values directly between registers without Shared Memory or block barriers', 'It uses CPU L1 cache', 'It skips IEEE rounding', 'Register-to-register shuffles avoid SRAM latency and `__syncthreads()`.'],
      ['How does Mixed-Precision Iterative Refinement recover FP64 accuracy?', 'It computes the residual `b - Ax` in FP64 and corrects the solution iteratively', 'It rounds numbers up', 'It runs on a single thread', 'High-precision residual checks converge the low-precision factorization to full 64-bit accuracy.'],
    ],
  }),

  lesson('hpc-optimization', 19, 'Advanced', {
    id: 'hpc-opt-sparse',
    title: 'Sparse kernels, graph reordering & temporal stencils',
    subtitle: 'Fix ragged sparse matrix lane waste with SELL-C-σ, restore locality via RCM/Morton ordering, and cut DRAM sweeps with time-tiling.',
    intuition: 'Instead of reading a massive dusty blueprint back-to-front every single minute, sort the rooms in walking order and finish 4 remodeling steps in one room before walking out.',
    model: 'Irregular sparse matrices (`CSR`) and multi-step stencil grids suffer poor SIMD lane utilization and DRAM bandwidth saturation. Sorting rows (`SELL-C-σ`), reordering graphs (RCM/Morton), blocking across time steps, and cutting algorithmic complexity (`O(N²) → O(N log N)`) deliver massive speedups.',
    analogy: {
      title: 'Sorting Shipping Boxes by Height & Renovating Room-by-Room',
      story: 'Packing one tall lamp beside seven flat envelopes inside an 8-slot box wastes 75% of the crate (ragged CSR). Sorting parcels by height first (`SELL-C-σ`) packs every crate tight! Meanwhile, advancing 4 time steps inside one cached room (Temporal Blocking) avoids 4 round-trips to the supply truck.',
      mapping: [
        { realWorld: '1 tall item wasting 7 flat slots', concept: 'Ragged CSR Row Divergence' },
        { realWorld: 'Sorting parcels into height-matched crates', concept: 'SELL-C-σ Sparse Format' },
        { realWorld: 'Numbering nearby houses sequentially', concept: 'RCM / Morton Z-Curve Reordering' },
        { realWorld: 'Doing 4 coats of paint before leaving room', concept: 'Temporal Stencil Blocking' },
      ],
    },
    prediction: [
      'A 2D stencil advances 4 time steps (`t = 1..4`) on a huge grid. Instead of loading/storing the entire grid to DRAM 4 times, you load an SRAM tile with a 4-cell halo and advance 4 steps inside cache. How much DRAM traffic is saved?',
      ['Zero savings', 'Up to 4× less DRAM traffic (moving the kernel upward on the Roofline!)', '4× more DRAM traffic'],
      1,
      'Fusing `k` time steps inside SRAM cuts global DRAM sweeps by roughly `k×`, trading modest redundant halo work for huge bandwidth savings!',
    ],
    feynmanPrompt: 'Explain how `SELL-C-σ` solves CSR vector underutilization and why Morton Z-curve or RCM reordering helps irregular meshes.',
    terms: {
      'CSR (Compressed Sparse Row)': 'Compact sparse matrix format (`row_ptr`, `col_idx`, `values`) that suffers load imbalance across uneven row lengths.',
      'SELL-C-σ': 'Sliced ELLPACK sorting rows by nonzero count within windows of `σ` rows and padding each `C`-row slice to match SIMD width.',
      'RCM (Reverse Cuthill-McKee)': 'Graph vertex reordering algorithm reducing matrix bandwidth so `x[col]` lookups hit nearby cache lines.',
      'Morton Z-Order Curve': 'Space-filling curve interleaving `(x, y)` coordinate bits so 2D/3D spatial neighbors stay close in 1D memory.',
      'Temporal Blocking': 'Advancing multiple stencil time steps inside L1/L2 or GPU Shared Memory before writing results back to DRAM.',
      'FMM / FFT Complexity Cut': 'Replacing `O(N²)` all-to-all interactions with `O(N log N)` Fast Fourier Transforms or `O(N)` Fast Multipole trees.',
    },
    takeaways: [
      'Use `SELL-C-σ` (with `C = SIMD width` or 32 for GPU warps) when power-law/irregular CSR rows underutilize vector lanes.',
      'Apply RCM or Morton Z-curve reordering once at mesh load time to slash indirect `x[col_idx[k]]` cache & TLB misses.',
      'Always check algorithmic complexity (`O(N²) → O(N log N)`) and temporal stencil blocking before micro-tuning low-level loops.',
    ],
    visualTechniques: [
      {
        id: 'vt-sparse-sellc',
        name: 'Sparse Layouts: CSR → SELL-C-σ / BCSR',
        bottleneck: 'Ragged Row SIMD/Warp Starvation',
        speedup: '2× – 5× speedup',
        beforeLabel: 'Uneven CSR rows stall lanes',
        afterLabel: 'Sorted SELL-C-σ packs slices',
        schematic: 'sparse-sell-c',
        visualExplanation: 'In `SpMV` (`y = A*x`), assigning one warp/SIMD vector to `C` rows pads every row to the longest row in that chunk. Sorting rows locally by length within window `σ` (`SELL-C-σ`) slashes padding waste below 10%.',
        whenToUse: 'Sparse linear solvers (FEM, CFD, graph analytics) on wide-SIMD CPUs (Fugaku) and GPUs.',
        codeLanguage: 'cpp',
        codeSnippet: `// SELL-C-sigma: sort row permutation perm[] by nnz(row) per window sigma,
// then pack C=8 rows interleaved column-major for unit-stride AVX-512 SpMV`,
      },
      {
        id: 'vt-morton-rcm',
        name: 'Graph Bandwidth Reordering (RCM / Morton Z-Curve)',
        bottleneck: 'Random Indirect Cache & TLB Misses',
        speedup: '1.8× – 4× speedup',
        beforeLabel: 'Scattered nonzeros miss cache',
        afterLabel: 'Banded diagonal stays in L2/L3',
        schematic: 'morton-reordering',
        visualExplanation: 'Unstructured meshes scatter `x[col_idx[k]]` accesses across gigabytes of RAM. Reordering nodes with Reverse Cuthill-McKee or Morton Z-curves clusters neighbors near the diagonal so indirect vector reads hit L2/L3!',
        whenToUse: 'Unstructured FEM meshes, SpMV, Graph Neural Networks, and AMR trees.',
        codeLanguage: 'cpp',
        codeSnippet: `// 2D Morton Z-order bit interleaving maps (x, y) -> 1D spatial index
uint64_t morton2d(uint32_t x, uint32_t y) {
  return pdep_u64(x, 0x5555555555555555ULL) | pdep_u64(y, 0xaaaaaaaaaaaaaaaaULL);
}`,
      },
      {
        id: 'vt-temporal-blocking',
        name: 'Trapezoidal Temporal Stencil Blocking (2.5D/3.5D)',
        bottleneck: 'Stencil DRAM Bandwidth Wall',
        speedup: '2× – 4× speedup',
        beforeLabel: '1 Step/Sweep = DRAM bound',
        afterLabel: '4 Steps in SRAM = 4× less DRAM',
        schematic: 'temporal-blocking',
        visualExplanation: 'A 5-point stencil performs only ~0.25 FLOP/byte per step. Loading an overlapping halo tile into L1/Shared Memory and shrinking the inner active cone over `k` time steps eliminates `(k-1)` full DRAM round-trips.',
        whenToUse: 'Explicit FDTD wave equations, heat diffusion, weather models, and image filters.',
        codeLanguage: 'cpp',
        codeSnippet: `// Advance T_BLOCK steps inside local SRAM tile using shrinking halo margin
for (int dt = 0; dt < T_BLOCK; ++dt) {
  int margin = T_BLOCK - 1 - dt;
  step_tile_in_sram(sram_cur, sram_nxt, margin);
  std::swap(sram_cur, sram_nxt);
}`,
      },
      {
        id: 'vt-fmm-fft',
        name: 'Algorithmic Complexity Cuts (FFT & Fast Multipole)',
        bottleneck: 'Quadratic O(N²) Pairwise Scaling',
        speedup: '10× – 1,000× speedup',
        beforeLabel: 'O(N²) All-Pairs Force Loop',
        afterLabel: 'O(N log N) FFT / O(N) FMM Tree',
        schematic: 'fmm-fft-cut',
        visualExplanation: 'No assembly trick makes an `O(N²)` loop beat an `O(N log N)` algorithm at `N = 10M`. Particle-Mesh Ewald (FFT) and Fast Multipole Methods (FMM) approximate distant clusters via multipole trees, cutting trillion-pair work into linear time.',
        whenToUse: 'N-body gravity/electrostatics, molecular dynamics, and large convolutions.',
        codeLanguage: 'cpp',
        codeSnippet: `// Instead of O(N^2) nested loops for far-field gravity/coulomb:
build_octree(particles);
upward_multipole_pass(root);
downward_local_expansion_pass(root); // O(N) total work!`,
      },
    ],
    deepDive: [
      'Why Ordering & Algorithms Multiply Hardware Optimizations',
      'At N = 10,000,000 particles, even a 10×-faster AVX-512 `O(N²)` loop performs 10¹⁴ iterations, whereas an `O(N)` FMM tree finishes in milliseconds. Profiling should always question algorithmic asymptotic scaling first, data-structure locality second, and instruction-level tuning third.',
      'For unstructured finite-element meshes that cannot change algorithms, a single offline RCM or Hilbert/Morton permutation often doubles SpMV speed across every subsequent solver iteration.',
    ],
    extraSections: [
      {
        id: 'sell-c-sigma-and-temporal',
        title: 'SELL-C-σ Slices & Spatial/Temporal Wavefront Blocking',
        paragraphs: [
          'Standard CSR causes severe warp divergence when adjacent rows have wildly different nonzero counts (say 3 vs. 800 nonzeros). **SELL-C-σ** sorts small windows (`σ` rows) by length into warp-sized strips (`C = 32`), bounding padding overhead while restoring regular SIMD/SIMT execution.',
          'In stencil PDEs, advancing 4–8 time steps inside L2/Shared SRAM (**temporal blocking**) multiplies arithmetic intensity past the DRAM Roofline ridge before flushing back to HBM.',
        ],
        callout: {
          kind: 'insight',
          title: 'Asymptotic Wins Multiply Hardware Tuning',
          body: 'Reorder data (Morton/Hilbert) and shrink complexity (`O(N²) → O(N log N)` Barnes-Hut or `O(N)` FMM) BEFORE micro-tuning unrolled intrinsics.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Morton Z-Curve 2D Particle/Cell Sort',
        language: 'cpp',
        caption: 'Cluster 2D spatial neighbors together in 1D memory before launching stencil or neighbor loops.',
        code: `inline uint32_t part1by1(uint32_t x) {
  x &= 0x0000ffff;
  x = (x ^ (x << 8)) & 0x00ff00ff;
  x = (x ^ (x << 4)) & 0x0f0f0f0f;
  x = (x ^ (x << 2)) & 0x33333333;
  x = (x ^ (x << 1)) & 0x55555555;
  return x;
}
inline uint32_t encode_morton2(uint32_t x, uint32_t y) {
  return (part1by1(y) << 1) | part1by1(x);
}`,
      },
      {
        title: 'SELL-C-σ Row-Sliced SpMV Loop',
        language: 'cpp',
        caption: 'Unit-stride SIMD processing over `C=8` sorted rows stored column-major inside each slice.',
        code: `for (int slice = 0; slice < num_slices; ++slice) {
  double acc[8] = {0};
  int base = slice_ptr[slice], width = slice_len[slice];
  for (int j = 0; j < width; ++j) {
    #pragma omp simd
    for (int r = 0; r < 8; ++r)
      acc[r] += val[base + j*8 + r] * x[col[base + j*8 + r]];
  }
  for (int r = 0; r < 8; ++r) y[slice*8 + r] = acc[r];
}`,
      },
    ],
    approaches: [
      ['SELL-C-σ + RCM Reordering', 'Unlocks high SIMD efficiency on irregular graphs', 'Requires one-time preprocessing sort & permutation', 'Iterative FEM/CFD sparse solvers'],
      ['Temporal Stencil Blocking', 'Breaks DRAM bandwidth roof on explicit grids', 'Redundant halo work grows if `T_BLOCK` is too large', 'Wave, heat, & atmospheric grids'],
    ],
    cases: [
      ['RIKEN Fugaku (A64FX)', 'SELL-C-σ SVE Optimization', 'Adopted `SELL-C-σ` across HPCG and climate solvers to keep 512-bit SVE vector lanes saturated on sparse meshes.'],
      ['GROMACS / NAMD', 'Particle-Mesh Ewald (3D FFT) + Verlet Lists', 'Cuts `O(N²)` electrostatics to `O(N log N)` while sorting atoms by spatial cells for SIMD cache reuse.'],
    ],
    questions: [
      ['What problem does the `σ` sorting window in `SELL-C-σ` fix compared to naive ELLPACK?', 'Prevents one giant outlier row from forcing huge zero-padding across the entire matrix', 'Converts floats to integers', 'Eliminates MPI halos', 'Sorting locally within `σ` rows groups similar row lengths together.'],
      ['How does Morton Z-order sorting speed up unstructured neighbor lookups?', 'Spatial 2D/3D neighbors sit close together in 1D RAM, increasing cache-line hits', 'It deletes half the particles', 'It forces GPU bank conflicts', 'Spatial locality turns random jumps into cached reads.'],
      ['What is the cost traded for saving DRAM sweeps in Temporal Stencil Blocking?', 'Extra halo boundary width and redundant perimeter arithmetic inside SRAM', 'Loss of floating-point precision', 'Complete loss of parallelism', 'Each fused step consumes one extra boundary ring from the tile halo.'],
    ],
  }),

  lesson('hpc-optimization', 20, 'Advanced', {
    id: 'hpc-opt-comm',
    title: 'Exascale MPI overlap, GPUDirect RDMA & collective I/O',
    subtitle: 'Hide network latency behind interior compute, bypass host PCIe bounces with GPUDirect, and stripe parallel I/O cleanly.',
    intuition: 'Instead of stopping assembly while a truck drives across town, mail the parts early and keep building the interior rooms—and let trucks dock directly at the loading bay instead of carrying boxes through the front office.',
    model: 'In multi-node clusters, communication costs `α + n/β` (latency + bytes/bandwidth). Overlapping `MPI_Isend/Irecv` behind interior subdomain compute, bypassing CPU host staging via GPUDirect RDMA, coalescing small messages, and using collective `MPI-IO` striping remove cluster scaling walls.',
    analogy: {
      title: 'Mailing Early + Direct Loading-Bay Dock',
      story: 'If a GPU copies halo buffers up to CPU RAM, waits for the NIC to send them over InfiniBand, and stalls compute the entire time, half the supercomputer sits idle. GPUDirect RDMA lets the network card read straight out of GPU HBM while the GPU computes its interior cells simultaneously!',
      mapping: [
        { realWorld: 'Mailing edge parts while building interior', concept: 'MPI_Isend/Irecv Interior Overlap' },
        { realWorld: 'Loading bay straight to truck (no front desk)', concept: 'GPUDirect RDMA Zero-Copy' },
        { realWorld: 'Shipping 1 full crate vs. 500 postcards', concept: 'Message Aggregation (Cutting α)' },
        { realWorld: 'One foreman coordinating 1,000 deliveries', concept: 'Collective MPI-IO + Lustre Striping' },
      ],
    },
    prediction: [
      'A rank takes 2 ticks to compute boundary cells, 8 ticks to compute interior cells, and 6 ticks for MPI halo exchange. If it posts `MPI_Isend/Irecv` right after computing boundary cells and then runs the 8-tick interior loop, how long is the total step?',
      ['16 ticks (compute + comm add linearly)', '10 ticks (the 6-tick network transfer hides completely behind the 8-tick interior compute!)', '6 ticks'],
      1,
      'Asynchronous non-blocking overlap hides the 6-tick transfer completely behind the 8-tick interior computation: `max(8, 6) + 2 = 10` ticks!',
    ],
    feynmanPrompt: 'Explain the α–β communication model and list four distinct techniques to hide or shrink α and β across nodes.',
    terms: {
      'α–β Model': 'Message time `T = α + n/β`, where `α` is per-message latency overhead and `β` is link bandwidth.',
      'Non-Blocking Overlap': 'Posting `MPI_Isend`/`Irecv` early on boundary data, executing independent interior compute, then calling `MPI_Waitall`.',
      'GPUDirect RDMA': 'PCIe/NVLink capability allowing InfiniBand/Slingshot NICs to read/write GPU HBM directly without CPU bounce buffers.',
      'Message Aggregation': 'Packing many small messages (`n` bytes) into one contiguous transfer so latency `α` is paid once instead of 100×.',
      'Topology-Aware Mapping': 'Placing heavy-communicating MPI ranks on the same node/NVLink/switch leaf to avoid congested spine hops.',
      'Collective MPI-IO': 'Coordinating thousands of ranks (`MPI_File_write_all`) to aggregate small writes into aligned Lustre/GPFS OST stripes.',
    },
    takeaways: [
      'Split compute into boundary cells (sent first via `MPI_Isend/Irecv`) and interior cells (computed while messages travel).',
      'Enable CUDA-Aware / GPU-Aware MPI with GPUDirect RDMA so halos transfer straight from GPU HBM → NIC → remote GPU HBM.',
      'Batch tiny messages into packed buffers to avoid `α`-latency death, and use collective `MPI-IO` / HDF5 with Lustre striping for checkpoints.',
    ],
    visualTechniques: [
      {
        id: 'vt-mpi-overlap',
        name: 'Non-Blocking Halo Overlap (MPI_Isend + Interior)',
        bottleneck: 'Serialized Network Wait Time',
        speedup: '1.3× – 2.2× speedup',
        beforeLabel: 'Compute All → Blocking Send/Recv',
        afterLabel: 'Isend Halos → Compute Interior || Wait',
        schematic: 'mpi-async-overlap',
        visualExplanation: 'Posting `MPI_Irecv` and `MPI_Isend` on packed boundary buffers immediately after boundary updates lets the NIC/RDMA engine move data while CPU/GPU cores evaluate the much larger interior domain.',
        whenToUse: 'Every multi-node halo exchange, particle migration, and pipelined solver.',
        codeLanguage: 'cpp',
        codeSnippet: `MPI_Irecv(halo_in, cnt, MPI_DOUBLE, nbr, 0, comm, &reqs[0]);
MPI_Isend(halo_out, cnt, MPI_DOUBLE, nbr, 0, comm, &reqs[1]);
compute_interior_subdomain(); // overlaps with network transfer!
MPI_Waitall(2, reqs, MPI_STATUSES_IGNORE);`,
      },
      {
        id: 'vt-gpudirect',
        name: 'GPUDirect RDMA & CUDA-Aware MPI Zero-Copy',
        bottleneck: 'Host CPU Staging & PCIe Bounce',
        speedup: '2× – 5× speedup',
        beforeLabel: 'GPU → PCIe → CPU → NIC → CPU → GPU',
        afterLabel: 'GPU HBM → NIC RDMA → Remote GPU',
        schematic: 'gpudirect-rdma',
        visualExplanation: 'Passing host pointers to MPI forces `cudaMemcpyDeviceToHost`, CPU cache pollution, and `cudaMemcpyHostToDevice` on the receiver. Passing device pointers to GPU-aware MPI triggers direct PCIe/NVLink RDMA transfers.',
        whenToUse: 'All multi-node GPU clusters (Frontier, Aurora, Perlmutter, DGX SuperPOD).',
        codeLanguage: 'cpp',
        codeSnippet: `// Pass GPU device pointer directly — zero host bounce!
MPI_Isend(d_send_halo, count, MPI_DOUBLE, peer, tag, comm, &req);
// Requires MPICH_GPU_SUPPORT_ENABLED=1 / OpenMPI UCX CUDA-aware build`,
      },
      {
        id: 'vt-msg-agg',
        name: 'Message Aggregation & Topology-Aware Mapping',
        bottleneck: 'Latency-Bound Tiny Packets (α-Wall)',
        speedup: '1.5× – 4× speedup',
        beforeLabel: '1,000 tiny messages pay 1,000 × α',
        afterLabel: '1 packed buffer + local NVLink peers',
        schematic: 'message-aggregation',
        visualExplanation: 'Sending 1,000 separate 64-byte messages pays startup latency `α` 1,000 times. Packing them into one contiguous buffer pays `α` once, while `MPI_Cart_create(..., reorder=1)` maps neighbor ranks onto the same physical switch/node.',
        whenToUse: 'Graph/particle halo exchanges and collective all-to-all steps.',
        codeLanguage: 'cpp',
        codeSnippet: `MPI_Comm cart_comm;
int dims[2] = {px, py}, periods[2] = {0, 0};
MPI_Cart_create(MPI_COMM_WORLD, 2, dims, periods, /*reorder=*/1, &cart_comm);`,
      },
      {
        id: 'vt-collective-io',
        name: 'Collective MPI-IO, Lustre Striping & Burst Buffers',
        bottleneck: 'MDS Metadata Lock Storms on Checkpoints',
        speedup: '5× – 50× speedup',
        beforeLabel: '10,000 ranks fight over 1 file / MDS',
        afterLabel: 'Two-phase Collective MPI-IO OST stripes',
        schematic: 'collective-io-striping',
        visualExplanation: 'When 10,000 MPI ranks each call POSIX `open()` and `write()` tiny fragments, parallel filesystem metadata servers (MDS) lock up. Collective `MPI_File_write_all` designates a few aggregator ranks to write large, stripe-aligned blocks across Lustre OST disks or node-local NVMe burst buffers.',
        whenToUse: 'Checkpoints, climate/CFD dumps, and multi-terabyte HDF5/ADIOS2 datasets.',
        codeLanguage: 'cpp',
        codeSnippet: `MPI_File_set_view(fh, disp, MPI_DOUBLE, subgrid_type, "native", MPI_INFO_NULL);
MPI_File_write_all(fh, local_data, count, MPI_DOUBLE, MPI_STATUS_IGNORE);`,
      },
    ],
    deepDive: [
      'Full-Stack Exascale Optimization Checklist',
      'At scale on systems like ORNL Frontier or NERSC Perlmutter, single-node tuning and multi-node communication interact: faster single-GPU kernels shrink compute time `T_comp`, exposing previously hidden MPI latency unless non-blocking overlap, GPUDirect RDMA, and topology-aware rank placement shrink communication simultaneously.',
      'Similarly, speeding up compute by 10× makes checkpoint I/O 10× more prominent under Amdahl’s Law—making collective `MPI-IO` / ADIOS2 + NVMe burst buffers essential for end-to-end job throughput.',
    ],
    extraSections: [
      {
        id: 'rdma-and-collective-io',
        title: 'Hiding Network Latency Behind Interior Compute & Collective I/O',
        paragraphs: [
          'Post `MPI_Irecv` and `MPI_Isend` for domain boundary halos first, compute interior grid points (often 80%+ of the subdomain) while the NIC completes RDMA transfers asynchronously, and only call `MPI_Waitall` before updating boundary faces.',
          'At checkpoint time, avoid N-to-1 single-file contention or N-to-N metadata storms on Lustre/GPFS: aggregate small rank buffers in memory via collective `MPI_File_write_all` (Two-Phase I/O) aligned to OST stripe sizes.',
        ],
        callout: {
          kind: 'insight',
          title: 'Zero-Copy GPUDirect RDMA',
          body: 'Bypassing host CPU bounce buffers (`cudaMemcpy` D2H → send → H2D) lets the InfiniBand/Slingshot NIC stream straight between GPU HBM bars over PCIe/NVLink.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'GPU-Aware Non-Blocking Halo Overlap Pattern',
        language: 'cpp',
        caption: 'Pack boundary cells on GPU, exchange via GPUDirect RDMA while computing interior, then unpack.',
        code: `pack_boundary_kernel<<<grid_b, 256, 0, stream_comm>>>(d_grid, d_send);
cudaStreamSynchronize(stream_comm); // ensure packed before NIC reads

MPI_Irecv(d_recv, halo_n, MPI_DOUBLE, nbr, 1, comm, &reqs[0]);
MPI_Isend(d_send, halo_n, MPI_DOUBLE, nbr, 1, comm, &reqs[1]);

interior_stencil_kernel<<<grid_int, 256, 0, stream_comp>>>(d_grid, d_next);
MPI_Waitall(2, reqs, MPI_STATUSES_IGNORE);
boundary_stencil_kernel<<<grid_b, 256, 0, stream_comp>>>(d_grid, d_recv, d_next);`,
      },
      {
        title: 'Collective MPI-IO Striped Subarray Checkpoint',
        language: 'cpp',
        caption: 'Aggregate distributed rank subarrays into aligned parallel filesystem stripes in one collective call.',
        code: `MPI_Info info;
MPI_Info_create(&info);
MPI_Info_set(info, "striping_factor", "16"); // spread across 16 Lustre OSTs
MPI_Info_set(info, "striping_unit", "4194304"); // 4 MiB stripe alignment
MPI_File fh;
MPI_File_open(MPI_COMM_WORLD, "ckpt.bin", MPI_MODE_CREATE | MPI_MODE_WRONLY, info, &fh);
MPI_File_write_all(fh, local_buf, local_count, MPI_DOUBLE, MPI_STATUS_IGNORE);
MPI_File_close(&fh);`,
      },
    ],
    approaches: [
      ['Async Overlap + GPUDirect RDMA', 'Hides network wire time and erases host PCIe bounce', 'Needs careful CUDA stream sync before MPI_Isend', 'Multi-GPU PDEs & distributed training'],
      ['Collective MPI-IO + Striping', 'Saturates parallel filesystem OST bandwidth cleanly', 'Requires matching `MPI_Info` / subarray views', 'Large multi-node checkpoints & outputs'],
    ],
    cases: [
      ['ORNL Frontier / NERSC Perlmutter', 'Slingshot GPUDirect RDMA', 'Enabled 10,000+ AMD/NVIDIA GPUs to exchange stencil halos directly across Slingshot NICs without CPU staging bottlenecks.'],
      ['ADIOS2 / HDF5 Collective I/O', 'Two-Phase Checkpoint Aggregation', 'Eliminated MDS metadata stalls at 100K+ ranks by aggregating rank-local buffers onto dedicated node-local NVMe burst buffers.'],
    ],
    questions: [
      ['What latency penalty does GPUDirect RDMA eliminate on multi-GPU clusters?', 'Copying GPU device buffers down to CPU host RAM before the NIC sends them', 'Floating-point rounding', 'L1 instruction misses', 'NICs read/write GPU HBM directly across PCIe/NVLink.'],
      ['Why must `compute_interior_subdomain()` execute between `MPI_Isend` and `MPI_Waitall`?', 'So the network transfer runs concurrently behind useful interior arithmetic', 'Because `MPI_Isend` blocks until receive completes', 'To flush L1 cache', 'Non-blocking calls return immediately so independent interior work hides wire time.'],
      ['Why does collective `MPI_File_write_all` dramatically outperform 10,000 ranks opening 10,000 separate files?', 'Two-phase aggregation prevents metadata server lock storms and writes stripe-aligned large blocks', 'It skips writing bytes to disk', 'It compresses via DNS', 'Parallel filesystems thrive on large stripe-aligned writes from fewer aggregators.'],
    ],
  }),
];
