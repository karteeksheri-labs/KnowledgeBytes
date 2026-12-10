import { lesson } from './lesson';

export const nodeLessons = [
  lesson('hpc-node', 4, 'Intermediate', {
    id: 'hpc-locality', title: 'Memory locality & cache lines', subtitle: 'Follow eight loads through memory and count the bytes that actually do useful work.',
    intuition: 'A delivery brings a whole box of eight items. Picking one from each box makes the same shopping list much more expensive.',
    model: 'A cache miss fetches a line of adjacent bytes. Access order, reuse and placement determine how much useful computation each transfer supports.',
    terms: { 'Cache line': 'A fixed-size block moved between levels of the memory hierarchy.', Stride: 'The distance between successive memory accesses, measured here in elements.', 'Spatial locality': 'Accessing nearby addresses close together in time.', 'Temporal locality': 'Reusing a recently accessed value.', NUMA: 'Non-uniform memory access. Access cost depends on the processor and the physical location of the memory.', Tiling: 'Processing a small block of the problem repeatedly while its data fits in cache.', Affinity: 'Binding execution to selected cores or nodes to control placement and locality.' },
    takeaways: ['Eight adjacent 8-byte values fit in an aligned 64-byte cache line.', 'Tiling promotes reuse. Binding workers and placing pages near them can reduce remote NUMA traffic.'],
    deepDive: ['Count transfers at a chosen boundary', 'The map starts with a cold cache and an aligned array of 64 doubles. Each row is one 64-byte line. A marked cell is a requested value. The shaded row shows all the bytes fetched to satisfy it. This model assumes no eviction or speculative prefetch.', 'For a row-major matrix, sweeping columns in the inner loop accesses neighboring elements. Reversing the loops can create a large stride. On many NUMA systems the first worker to write a page influences its placement, so parallel initialization can matter too.'],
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
    terms: { SIMD: 'Single instruction, multiple data. One instruction operates on several data elements.', Lane: 'One element position within a vector instruction.', Vectorization: 'Transforming operations on independent values into vector instructions.', 'Tail mask': 'A per-lane enable mask for a partial final group of elements.', 'Loop-carried dependency': 'A later iteration needs a result produced by an earlier one.', FMA: 'Fused multiply-add computes a × b + c with a single final rounding.' },
    takeaways: ['Vector width in elements depends on both register size and element size.', 'Useful lane fraction equals useful elements divided by issued lane slots. It measures packing efficiency.'],
    deepDive: ['Find independent iterations', 'Element-wise array addition reads two inputs and writes a distinct output for each index. With a legal non-overlapping layout, iterations can be grouped. A recurrence that reads the previous output introduces a dependency and needs a different algorithm to expose parallel work.', 'For seventeen elements and width eight, a masked implementation issues three vector additions. Only seventeen of the twenty-four element slots are useful. Memory bandwidth may still cap the speedup even when every lane is occupied.'],
    prediction: ['How many eight-lane adds cover seventeen values?', ['Two', 'Three', 'Seventeen'], 1, 'The final value belongs to a third, partially active vector.'],
    approaches: [['Auto-vectorization', 'Portable source', 'Depends on compiler analysis', 'Simple independent loops'], ['Explicit intrinsics', 'Precise lane control', 'Architecture-dependent code', 'Tuned library kernels']],
    cases: [['Image processing', 'Pixel arithmetic', 'Independent pixels can share one vector instruction when their component layout permits.'], ['Linear algebra', 'AXPY', 'A vectorized loop scales one array and adds another element by element.']],
    code: { title: 'Expose independent SAXPY iterations', language: 'C', caption: 'With disjoint arrays, an OpenMP SIMD directive expresses independence to the compiler.', code: 'void saxpy(int n, float a, const float *restrict x, float *restrict y) {\n    #pragma omp simd\n    for (int i = 0; i < n; ++i)\n        y[i] = a * x[i] + y[i];\n}' },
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
    terms: { CUDA: 'NVIDIA’s platform and programming model for running kernels on its GPUs.', 'GPU shared memory': 'On-chip storage explicitly shared by threads within a block. Threads coordinate access when exchanging data.', Kernel: 'A device function executed across a collection of parallel threads.', Grid: 'The collection of thread blocks in a GPU kernel launch.', 'Thread block': 'A group of GPU threads that can cooperate through block-local shared memory and barriers.', Warp: 'On NVIDIA GPUs, a scheduling group of 32 threads.', SIMT: 'Single instruction, multiple threads. Threads have their own state and issue instructions in groups.', Divergence: 'Threads in one execution group take different control-flow paths.', Coalescing: 'Combining nearby memory requests from threads into fewer memory transactions.', Occupancy: 'The number of resident active warps relative to the hardware maximum.' },
    takeaways: ['A warp with a uniform condition only needs its chosen path.', 'Occupancy counts resident warps. Active lane fraction measures participation in issued instructions.'],
    deepDive: ['Read a warp mask', 'Each row in the inspector is a path and each position is a thread in the same warp. A filled cell means that thread participates. The model issues each nonempty path separately with four instructions on path B and a selectable cost on A. It excludes memory stalls and instruction overlap.', 'For a half-and-half split with equal path lengths, each issued instruction has sixteen active lanes on average. CUDA groups a grid of threads into blocks. Threads within a block can stage reused values in shared memory and synchronize before reading them. Grouping similar work may improve branch coherence, but rearranging data can harm memory coalescing or add preprocessing costs.'],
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
