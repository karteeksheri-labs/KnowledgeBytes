import { lesson } from './lesson';

export const nodeLessons = [
  lesson('hpc-node', 4, 'Intermediate', {
    id: 'hpc-locality', title: 'Memory locality & cache lines', subtitle: 'Follow eight loads through memory and count the bytes that actually do useful work.',
    intuition: 'A delivery brings a whole box of eight items. Picking one from each box makes the same shopping list much more expensive.',
    model: 'A cache miss fetches a line of adjacent bytes. Access order, reuse and placement determine how much useful computation each transfer supports.',
    analogy: {
      title: 'Ordering Cartons of 8 Eggs vs. Shipping One Egg per Carton',
      story: 'Main DRAM refuses to deliver a single 8-byte double by itself—it ships a full 64-byte carton (8 doubles) every time! Walking sequentially eats all 8 eggs per carton (100% spatial locality); striding by 8 eats 1 egg and throws away 7 (87.5% wasted memory bandwidth!).',
      mapping: [
        { realWorld: 'Sealed 8-egg delivery carton', concept: '64-Byte Cache Line (8 doubles)' },
        { realWorld: 'Eating every egg in the box sequentially', concept: 'Unit-Stride Spatial Locality' },
        { realWorld: 'Keeping a small tile of work on your desk', concept: 'Cache Blocking / Temporal Reuse' },
      ],
    },
    feynmanPrompt: 'Explain why striding a 2D row-major array down columns wastes 87.5% of loaded cache-line bandwidth and how loop blocking/NUMA first-touch help.',
    terms: { 'Cache line': 'A fixed-size block moved between levels of the memory hierarchy.', Stride: 'The distance between successive memory accesses, measured here in elements.', 'Spatial locality': 'Accessing nearby addresses close together in time.', 'Temporal locality': 'Reusing a recently accessed value.', NUMA: 'Non-uniform memory access. Access cost depends on the processor and the physical location of the memory.', Tiling: 'Processing a small block of the problem repeatedly while its data fits in cache.', Affinity: 'Binding execution to selected cores or nodes to control placement and locality.' },
    takeaways: ['Eight adjacent 8-byte values fit in an aligned 64-byte cache line.', 'Tiling promotes reuse. Binding workers and placing pages near them can reduce remote NUMA traffic.'],
    deepDive: ['Count transfers at a chosen boundary', 'The map starts with a cold cache and an aligned array of 64 doubles. Each row is one 64-byte line. A marked cell is a requested value. The shaded row shows all the bytes fetched to satisfy it. This model assumes no eviction or speculative prefetch.', 'For a row-major matrix, sweeping columns in the inner loop accesses neighboring elements. Reversing the loops can create a large stride. On many NUMA systems the first worker to write a page influences its placement, so parallel initialization can matter too.'],
    extraSections: [
      {
        id: 'hpc-locality-numa-concurrency',
        title: 'Hardware Prefetchers, Cache Tiling & NUMA First-Touch',
        paragraphs: [
          'Modern CPUs hide ~80 ns DRAM latency via two levers: sequential stream prefetching (which detects `stride = +1` cache lines and fetches ahead) and Little’s Law (`In-Flight Bytes = Bandwidth × Latency`—requiring ~10+ outstanding L1 misses just to saturate DDR5 channels).',
          'On dual-socket NUMA nodes, Linux maps virtual pages physically to whichever socket first touches (writes) them. Initializing arrays inside a parallel OpenMP loop using the *same* schedule as the solver avoids 2× cross-socket UPI/xGMI stalls!',
        ],
        callout: {
          kind: 'formula',
          title: 'Memory-Level Parallelism (Little’s Law)',
          body: 'Required Concurrent Lines ≈ (Memory Bandwidth × Latency) / 64B   |   e.g. (100 GB/s × 80 ns) / 64B = 125 simultaneous cache lines in flight!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'NUMA First-Touch Initialization & Cache Tiling',
        language: 'C',
        caption: 'Parallel OpenMP initialization pins memory pages to the exact NUMA socket that computes on them.',
        code: `#pragma omp parallel for schedule(static)
for (int i = 0; i < n; ++i) {
    a[i] = 1.0; b[i] = 2.0; // Page touched on local worker's NUMA socket
}`,
      },
      {
        title: 'Measure Cache-Miss Impact via Loop Order Swap',
        language: 'C',
        caption: 'Unit-stride inner loop (`j` last in C row-major) hits 8 doubles per 64B line vs 1 per line in column-first traversal.',
        code: `// Fast: row-major unit stride in inner loop (100% cache-line utilization)
for (int i = 0; i < N; ++i)
    for (int j = 0; j < N; ++j)
        sum += M[i * N + j];`,
      },
    ],
    prediction: ['Eight loads at stride eight touch how many 64-byte lines?', ['One', 'Four', 'Eight'], 2, 'Each 8-byte load starts 64 bytes beyond the previous one.'],
    approaches: [['Contiguous traversal', 'High useful bytes per line', 'May require changing layout', 'Array kernels'], ['Blocked traversal', 'Reuses data across multiple operations', 'Tile size requires tuning', 'Matrix multiplication']],
    cases: [['Fluid dynamics', 'Cell fields', 'Keeping one field contiguous helps a sweep across neighboring cells.'], ['Dense algebra', 'Matrix tiles', 'A block of matrix data can serve many multiply-add operations before eviction.']],
    questions: [
      ['Which term describes reusing one tile several times?', 'Temporal locality', 'Network latency', 'Weak scaling', 'The same data is accessed again soon.'],
      ['A 64-byte line supplies one used double. What fraction is useful?', '12.5%', '50%', '87.5%', 'One double is eight bytes, so the fraction is 8/64.'],
      ['What can make two RAM accesses on one server have different costs?', 'NUMA placement', 'Batch job name', 'MPI rank number alone', 'An access may cross a socket interconnect to reach remote memory.'],
    ],
  }),
  lesson('hpc-node', 5, 'Intermediate', {
    id: 'hpc-simd', title: 'SIMD & vectorization', subtitle: 'Pack array elements into instruction lanes and inspect the masked tail.',
    intuition: 'A stamp that marks eight tickets at once still needs a final press for the seventeenth ticket.',
    model: 'Single instruction, multiple data (SIMD) applies one operation to several values. Independent iterations can occupy different lanes. A partial final vector requires a mask or a separate remainder loop.',
    analogy: {
      title: 'A 16-Ticket Rubber Stamp Instead of Signing Names One by One',
      story: 'Scalar execution signs 1 ticket per clock tick. An AVX-512 rubber stamp (512 bits = 16 floats) stamps 16 tickets in a single downward press—and when 17 tickets remain, a tail mask covers slot #1 while blocking slots #2–#16 from touching memory outside the array.',
      mapping: [
        { realWorld: 'Stamping 8–16 adjacent slots in one press', concept: 'AVX2 (256b) / AVX-512 (512b) Vector Lanes' },
        { realWorld: 'Stencil blocking unused holes on the last press', concept: 'Predicated Tail Mask' },
        { realWorld: 'Next line needing ink from the line before', concept: 'Loop-Carried Dependency' },
      ],
    },
    feynmanPrompt: 'Explain how `restrict` pointers, unit-stride loads, and masked tail loops enable compilers to generate full SIMD FMA instructions.',
    terms: { SIMD: 'Single instruction, multiple data. One instruction operates on several data elements.', Lane: 'One element position within a vector instruction.', Vectorization: 'Transforming operations on independent values into vector instructions.', 'Tail mask': 'A per-lane enable mask for a partial final group of elements.', 'Loop-carried dependency': 'A later iteration needs a result produced by an earlier one.', FMA: 'Fused multiply-add computes a × b + c with a single final rounding.' },
    takeaways: ['Vector width in elements depends on both register size and element size.', 'Useful lane fraction equals useful elements divided by issued lane slots. It measures packing efficiency.'],
    deepDive: ['Find independent iterations', 'Element-wise array addition reads two inputs and writes a distinct output for each index. With a legal non-overlapping layout, iterations can be grouped. A recurrence that reads the previous output introduces a dependency and needs a different algorithm to expose parallel work.', 'For seventeen elements and width eight, a masked implementation issues three vector additions. Only seventeen of the twenty-four element slots are useful. Memory bandwidth may still cap the speedup even when every lane is occupied.'],
    extraSections: [
      {
        id: 'hpc-simd-aliasing-fma',
        title: 'Pointer Aliasing, Loop-Carried Dependences & FMA Peak',
        paragraphs: [
          'Without the C `restrict` keyword (or `__restrict__`), a compiler must assume `y[i]` might overlap `x[i+1]`, silently falling back to scalar 1-element instructions or emitting slow runtime pointer-overlap checks.',
          'Fused Multiply-Add (`FMA`) performs `a * b + c` in one hardware pipeline with single final rounding—doubling peak FLOP/s on AVX2/AVX-512/NEON and improving numerical precision simultaneously.',
        ],
        callout: {
          kind: 'formula',
          title: 'SIMD Throughput Capacity per Core Cycle',
          body: 'FP32 FLOPs/cycle = Vector Width (e.g. 512b / 32b = 16) × 2 (FMA) × FMA Ports (2) = 64 FLOPs/cycle/core!',
        },
      },
    ],
    prediction: ['How many eight-lane adds cover seventeen values?', ['Two', 'Three', 'Seventeen'], 1, 'The final value belongs to a third, partially active vector.'],
    approaches: [['Auto-vectorization', 'Portable source', 'Depends on compiler analysis', 'Simple independent loops'], ['Explicit intrinsics', 'Precise lane control', 'Architecture-dependent code', 'Tuned library kernels']],
    cases: [['Image processing', 'Pixel arithmetic', 'Independent pixels can share one vector instruction when their component layout permits.'], ['Linear algebra', 'AXPY', 'A vectorized loop scales one array and adds another element by element.']],
    codeBlueprints: [
      {
        title: 'Expose independent SAXPY iterations',
        language: 'C',
        caption: 'With disjoint arrays, `restrict` + `#pragma omp simd` generates packed AVX/NEON FMA instructions.',
        code: 'void saxpy(int n, float a, const float *restrict x, float *restrict y) {\n    #pragma omp simd\n    for (int i = 0; i < n; ++i)\n        y[i] = a * x[i] + y[i];\n}',
      },
      {
        title: 'Explicit AVX2 Intrinsic Vector Addition With Masked Tail',
        language: 'cpp',
        caption: 'Direct 256-bit SIMD loop processing 8 floats/instruction followed by a clean remainder tail.',
        code: `#include <immintrin.h>
void vadd_avx2(int n, const float* a, const float* b, float* c) {
    int i = 0;
    for (; i + 8 <= n; i += 8) {
        __m256 va = _mm256_loadu_ps(a + i);
        __m256 vb = _mm256_loadu_ps(b + i);
        _mm256_storeu_ps(c + i, _mm256_add_ps(va, vb));
    }
    for (; i < n; ++i) c[i] = a[i] + b[i]; // scalar remainder tail
}`,
      },
    ],
    questions: [
      ['How many 64-bit doubles fit in a 256-bit vector?', 'Four', 'Eight', 'Sixteen', 'The register holds 256/64 elements.'],
      ['Why mask the final vector?', 'Avoid accessing elements outside the array', 'Increase clock speed', 'Allocate a new socket', 'Inactive lanes must have no effect on invalid addresses or outputs.'],
      ['Which loop is naturally lane-independent?', 'Add one to each distinct array element', 'Read the previous iteration’s output', 'Update one shared counter without coordination', 'Each element can be computed without consuming another iteration’s result.'],
    ],
  }),
  lesson('hpc-node', 6, 'Intermediate', {
    id: 'hpc-gpu', title: 'GPU kernels & warp divergence', subtitle: 'See which threads are active as a warp follows two branches.',
    intuition: 'A guide takes a group through two exhibits. When only one visitor needs the second stop, everyone else waits.',
    model: 'In single instruction, multiple threads (SIMT), groups of threads issue instructions together. When threads in a warp take different paths, separate masked instruction sequences can reduce active lane utilization.',
    analogy: {
      title: 'A 32-Seat Tour Bus Waiting While One Tourist Visits a Side Room',
      story: 'All 32 tourists (threads in a warp) ride one bus sharing one megaphone (instruction fetch unit). When 15 passengers want Room A and 17 want Room B, the bus drives to Room A while 17 sit muted, then drives to Room B while 15 sit muted—making total trip duration the SUM of both branches!',
      mapping: [
        { realWorld: '32 tourists riding one shared tour bus', concept: '32-Thread SIMT Warp' },
        { realWorld: 'Half the bus waiting silently during branch A', concept: 'Warp Execution Mask / Divergence' },
        { realWorld: '32 passengers stepping off onto adjacent lockers', concept: 'Coalesced 128-Byte Memory Transaction' },
      ],
    },
    feynmanPrompt: 'Explain how SIMT warp divergence serializes two branches and why memory coalescing across a warp matters even more than occupancy.',
    terms: { CUDA: 'NVIDIA’s platform and programming model for running kernels on its GPUs.', 'GPU shared memory': 'On-chip storage explicitly shared by threads within a block. Threads coordinate access when exchanging data.', Kernel: 'A device function executed across a collection of parallel threads.', Grid: 'The collection of thread blocks in a GPU kernel launch.', 'Thread block': 'A group of GPU threads that can cooperate through block-local shared memory and barriers.', Warp: 'On NVIDIA GPUs, a scheduling group of 32 threads.', SIMT: 'Single instruction, multiple threads. Threads have their own state and issue instructions in groups.', Divergence: 'Threads in one execution group take different control-flow paths.', Coalescing: 'Combining nearby memory requests from threads into fewer memory transactions.', Occupancy: 'The number of resident active warps relative to the hardware maximum.' },
    takeaways: ['A warp with a uniform condition only needs its chosen path.', 'Occupancy counts resident warps. Active lane fraction measures participation in issued instructions.'],
    deepDive: ['Read a warp mask', 'Each row in the inspector is a path and each position is a thread in the same warp. A filled cell means that thread participates. The model issues each nonempty path separately with four instructions on path B and a selectable cost on A. It excludes memory stalls and instruction overlap.', 'For a half-and-half split with equal path lengths, each issued instruction has sixteen active lanes on average. CUDA groups a grid of threads into blocks. Threads within a block can stage reused values in shared memory and synchronize before reading them. Grouping similar work may improve branch coherence, but rearranging data can harm memory coalescing or add preprocessing costs.'],
    extraSections: [
      {
        id: 'hpc-gpu-shared-coalesce',
        title: 'Shared Memory Tiling, Coalescing & Occupancy Trade-Offs',
        paragraphs: [
          'Because a warp executes instructions together, divergent `if/else` paths do not hurt throughput if `lane_id` boundaries align per warp (`warpSize = 32`), or if you replace branches with branchless predication (`float y = cond ? a : b;`).',
          'For memory-bound kernels, ensure consecutive threads (`threadIdx.x = 0..31`) touch consecutive floats (`x[idx]`) so hardware coalesces all 32 loads into 1–2 cache transactions, and stage reused 2D stencil tiles inside fast ~20 TB/s block `__shared__` SRAM.',
        ],
        callout: {
          kind: 'insight',
          title: 'Warp-Level Divergence Rule',
          body: 'When condition boundaries align to multiples of 32 threads (whole warps take the same path), execution efficiency stays 100% with zero masked stalls!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Eliminate Divergence & Stalls With Block Shared Memory Tiling',
        language: 'cpp',
        caption: 'Threads cooperatively load a coalesced tile into `__shared__` SRAM and synchronize before reuse.',
        code: `__global__ void tiledStencil(const float* in, float* out, int n) {
    __shared__ float tile[258];
    int gx = blockIdx.x * 256 + threadIdx.x;
    tile[threadIdx.x + 1] = (gx < n) ? in[gx] : 0.0f;
    __syncthreads();
    if (gx > 0 && gx < n - 1)
        out[gx] = 0.25f * (tile[threadIdx.x] + 2.0f * tile[threadIdx.x + 1] + tile[threadIdx.x + 2]);
}`,
      },
      {
        title: 'Profile Warp Divergence & Memory Coalescing With Nsight Compute',
        language: 'bash',
        caption: 'Measure active thread predicate efficiency and global load coalescing efficiency on NVIDIA GPUs.',
        code: `ncu --metrics smsp__sass_thread_inst_executed_op_pred_on.sum,l1tex__t_sectors_pipe_lsu_mem_global_op_ld.sum ./gpu_solver`,
      },
    ],
    prediction: ['One thread takes path A and 31 take B. Which paths must execute?', ['Only A', 'Only B', 'Both A and B'], 2, 'Each nonempty path has live work, even when just one thread needs it.'],
    approaches: [['Group similar inputs', 'Improves branch coherence', 'Reordering costs time', 'Repeated irregular kernels'], ['Keep natural order', 'Preserves adjacent loads', 'May retain divergence', 'Bandwidth-sensitive streams']],
    cases: [['Rendering', 'Ray paths', 'Rays that hit different materials may take different shading paths within one warp.'], ['Particle simulation', 'Neighbor interactions', 'Different neighbor counts can leave lanes idle late in an interaction loop.']],
    questions: [
      ['Which quantity directly describes a partly masked instruction?', 'Active lanes', 'Number of nodes', 'Checkpoint frequency', 'The instruction mask identifies participating threads.'],
      ['Which layout often aids coalescing?', 'Adjacent threads access adjacent values', 'Each thread accesses a distant page', 'Every block uses a different kernel name', 'Neighboring addresses can share a memory transaction.'],
      ['Does high occupancy guarantee high throughput?', 'No, bandwidth or divergence can still limit it', 'Yes, all lanes must be active', 'Yes, every access hits cache', 'Resident warps and useful work per instruction describe different limits.'],
    ],
  }),
];
