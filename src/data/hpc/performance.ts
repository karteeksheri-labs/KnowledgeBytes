import { lesson } from './lesson';

export const performanceLessons = [
  lesson('hpc-performance', 10, 'Advanced', {
    id: 'hpc-roofline', title: 'Profiling with the Roofline model', subtitle: 'Place a kernel under memory and compute ceilings and decide which resource to improve.',
    intuition: 'A kitchen has a cooking rate and a delivery rate. Reusing ingredients already on the counter changes which one limits dinner service.',
    model: 'At arithmetic intensity I, attainable FLOP/s is bounded by min(peak FLOP/s, sustained bandwidth × I). Both ceilings must refer to the same device, precision, and memory boundary as the measurements.',
    analogy: {
      title: 'A Chef Whose Cooking Speed Hits Either the Stove Limit or the Grocery Truck Limit',
      story: 'Adding 10 extra stovetops (doubling peak GPU FLOP/s) does ZERO good if your recipe only cooks 1 slice per grocery crate delivered (low Arithmetic Intensity, left of the ridge)! Reusing ingredients already on the counter via cache tiling moves your recipe right along the Roofline until compute speed actually matters.',
      mapping: [
        { realWorld: 'Flops cooked per byte trucked from DRAM', concept: 'Arithmetic Intensity (I = FLOPs / Bytes)' },
        { realWorld: 'Grocery delivery ramp ceiling', concept: 'Sloped Memory Bandwidth Roof (B × I)' },
        { realWorld: 'Flat kitchen stove throughput limit', concept: 'Horizontal Compute Peak Roof (F_peak)' },
      ],
    },
    feynmanPrompt: 'Explain what the Roofline ridge point means, and show why optimizing SIMD vectorization on a 0.25 FLOP/byte streaming kernel yields zero speedup.',
    terms: { BLAS: 'Basic Linear Algebra Subprograms, standard routines for operations on vectors and matrices.', HPL: 'High Performance Linpack, a benchmark that solves a dense linear system in double precision.', HPCG: 'High Performance Conjugate Gradients, a benchmark exercising sparse computation, memory access and communication.', FLOP: 'One floating-point operation. A multiply-add usually counts as two.', 'FLOP/s': 'Floating-point operations completed per second.', 'Arithmetic intensity': 'Floating-point operations divided by bytes moved across a specified memory boundary.', Roofline: 'A model that bounds performance using compute throughput and data movement.', 'Ridge point': 'The intensity where the memory and compute ceilings intersect.', Profiling: 'Measuring where a program spends time or consumes resources.', 'Hardware counter': 'A processor event count used to help measure operations, stalls or data movement.' },
    takeaways: ['Read the sloped memory ceiling before the ridge and the horizontal compute ceiling after it.', 'A kernel can land well below both ceilings. A profile helps identify stalls or insufficient parallelism.'],
    deepDive: ['Move the kernel or raise a ceiling', 'A device with 100 GB/s bandwidth and a 400 GFLOP/s compute ceiling has a ridge at 4 FLOP/byte. A kernel doing 2 FLOP/byte can attain at most 200 GFLOP/s in this model. Doubling peak compute alone leaves that bound unchanged.', 'Measure elapsed time, operation count and bytes crossing the chosen boundary. Plot measured throughput against arithmetic intensity. Tiling may reduce DRAM bytes and move the kernel to the right. More vector parallelism can move measured performance upward at a similar intensity. Benchmark results depend on workload: dense matrix updates in HPL reuse data heavily, while sparse operations in HPCG stress memory access and communication.'],
    extraSections: [
      {
        id: 'hpc-roofline-hierarchical',
        title: 'Multi-Level Cache Roofline & Choosing the Right Optimization',
        paragraphs: [
          'Modern HBM/Tensor-Core GPUs have extreme ridge points—on an NVIDIA H100 (~3.35 TB/s HBM3, ~989 TF FP16 Tensor Core), the ridge sits near ~295 FLOP/byte! Any kernel below ~295 FLOP/byte (including LLM token-by-token decode at ~1–2 FLOP/byte) sits strictly under the sloped DRAM roof.',
          'Before writing code, classify your kernel on the Roofline: if left of the ridge point, focus exclusively on **fusion, tiling, quantization, or caching** to cut DRAM bytes; if right of the ridge point, focus on **FMA density, Tensor Cores, and warp/SIMD occupancy**.',
        ],
        callout: {
          kind: 'formula',
          title: 'Roofline Ridge Point & Attainable Ceiling',
          body: 'I_ridge = Peak_FLOP/s ÷ Peak_Bandwidth (FLOP/byte)   |   Attainable_FLOP/s = min(Peak_FLOP/s, Sustained_BW × I)',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Measure Empirical Bandwidth & Roofline Bound',
        language: 'python',
        caption: 'Compare STREAM-like triad intensity (0.125 FLOP/B) vs tiled GEMM arithmetic intensity on target hardware.',
        code: `def roofline_ceiling(peak_gflops: float, mem_bw_gbs: float, flops: float, dram_bytes: float):
    intensity = flops / dram_bytes
    mem_bound = mem_bw_gbs * intensity
    attainable = min(peak_gflops, mem_bound)
    regime = "memory-bound" if mem_bound < peak_gflops else "compute-bound"
    return {"I": round(intensity, 3), "ceiling_gflops": round(attainable, 1), "regime": regime}`,
      },
      {
        title: 'Collect Empirical Roofline Counters With LIKWID / perf',
        language: 'bash',
        caption: 'Measure real FLOP/s and DRAM bytes transferred directly from hardware PMU counters.',
        code: `# LIKWID Roofline group on x86 Linux (FLOP/s + L3-to-DRAM memory bandwidth)
likwid-perfctr -C 0-15 -g MEM_DP ./solver

# NVIDIA Nsight Compute automated Hierarchical Roofline report
ncu --set roofline -o roofline_report ./gpu_solver`,
      },
    ],
    prediction: ['At 1 FLOP/byte on the baseline device, which improvement raises the bound?', ['Double memory bandwidth', 'Double peak compute', 'Increase queue priority'], 0, 'The 100 GB/s memory ceiling limits this kernel to 100 GFLOP/s.'],
    approaches: [['Increase data reuse', 'Raises arithmetic intensity', 'Limited by cache capacity', 'Memory-bound kernels'], ['Improve vector execution', 'Raises achieved arithmetic throughput', 'May leave memory bottleneck intact', 'Compute-bound kernels']],
    cases: [['Numerical libraries', 'Dense matrix multiply', 'Blocking reuses matrix panels across many floating-point operations.'], ['Scientific computing', 'Streaming vector sum', 'Few operations per loaded value often make sustained memory bandwidth decisive.']],
    questions: [
      ['100 GB/s × 3 FLOP/byte gives what memory ceiling?', '300 GFLOP/s', '33 GFLOP/s', '3 GFLOP/s', 'The byte units cancel, leaving operations per second.'],
      ['What does a point on the lab roof represent?', 'An attainable upper bound in the model', 'Measured runtime of the browser', 'Guaranteed application throughput', 'Real performance also depends on instruction mix, occupancy and stalls.'],
      ['Which measurement helps locate a slow kernel before tuning?', 'Elapsed time by function or kernel', 'Total source lines', 'Number of include files', 'A profile identifies which work dominates the application’s wall time.'],
    ],
  }),
  lesson('hpc-performance', 11, 'Advanced', {
    id: 'hpc-checkpoint', title: 'Parallel I/O & checkpoint recovery', subtitle: 'Move a failure along a timeline and find the last recoverable state.',
    intuition: 'Saving a long calculation is like saving a draft. Frequent saves cut the amount you have to repeat, but each save takes time.',
    model: 'A restart requires a complete consistent checkpoint. The interval trades the cost of moving state to durable storage against the cost of recomputing work since the last completed save.',
    analogy: {
      title: 'Autosaving a Video Game Before Boss Rooms vs. Waiting After Every Step',
      story: 'Saving every 10 seconds wastes half your evening watching spinning save icons (I/O overhead). Never saving loses 12 hours when the power flickers! Young–Daly’s formula tunes your save interval cleanly to match checkpoint write time (`δ`) and cluster failure interval (`MTBF`).',
      mapping: [
        { realWorld: 'Autosave slot only marked valid after full flush', concept: 'Atomic Checkpoint Rename / Completion Barrier' },
        { realWorld: 'Saving every player’s bag into one shared trunk vs 10,000 tiny lockers', concept: 'MPI-IO Collective File vs File-Per-Rank Metadata Storm' },
        { realWorld: 'Optimal interval balancing save pause vs lost progress', concept: 'Young–Daly Optimal Checkpoint Formula' },
      ],
    },
    feynmanPrompt: 'Explain why file-per-rank breaks Lustre/GPFS at 10,000 ranks, and how Young–Daly balances checkpoint I/O time against lost compute.',
    terms: { Checkpoint: 'A consistent saved state sufficient to resume a computation.', Restart: 'Reconstructing computation from a saved state.', 'Parallel file system': 'A file system that serves concurrent access through multiple storage resources.', Striping: 'Distributing parts of a file across storage targets.', 'Collective I/O': 'Coordinating multiple processes’ I/O, often aggregating requests into larger transfers.', Metadata: 'Information about files and directories such as names, permissions and layout.', MTBF: 'Mean time between failures, a statistical measure of reliability.' },
    takeaways: ['A partial write must never replace the last usable checkpoint.', 'A file per rank can create intense metadata traffic at high rank counts.'],
    deepDive: ['What survives a failure?', 'The lab writes a complete 2 GiB snapshot at every selected interval. Failure occurs after the indicated compute step and after any scheduled save at that step. The storage counter sums bytes written across all snapshots. It excludes reads and assumes all saves complete.', 'On a real cluster, coordinate the snapshot across ranks, record the simulation step and required state, then publish a completion marker only after data is durable. Collective I/O can combine many small requests. Measure write time and restart time when choosing a checkpoint interval.'],
    extraSections: [
      {
        id: 'hpc-checkpoint-young-daly',
        title: 'Young–Daly Optimal Interval & Asynchronous Staging',
        paragraphs: [
          'If a cluster of 4,096 GPUs experiences an aggregate MTBF of ~10 hours and writing a checkpoint costs `δ = 3 minutes`, Young–Daly gives optimal compute interval `T_opt = √(2 · δ · MTBF) ≈ √(2 × 3 × 600) = 60 minutes`—spending only ~5% of wall time on I/O while capping expected rework.',
          'Always write checkpoints into a `.tmp` staging file and atomically commit via `rename()` only after every rank completes `MPI_Barrier`, or stream asynchronously to node-local NVMe burst buffers while computation resumes!',
        ],
        callout: {
          kind: 'formula',
          title: 'Young–Daly Optimal Checkpoint Interval',
          body: 'T_opt ≈ √(2 × Checkpoint_Write_Time × Cluster_MTBF)   |   Total Lost Work ≤ Expected (T_opt / 2) + Restart Time',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'MPI-IO Collective Shared Checkpoint Write',
        language: 'C',
        caption: 'All ranks aggregate non-contiguous array slices cleanly into one striped Lustre/GPFS file.',
        code: `MPI_File fh;
MPI_File_open(MPI_COMM_WORLD, "ckpt_step_0400.bin.tmp",
              MPI_MODE_CREATE | MPI_MODE_WRONLY, MPI_INFO_NULL, &fh);
MPI_Offset offset = (MPI_Offset)rank * local_bytes;
MPI_File_write_at_all(fh, offset, local_state, local_bytes, MPI_BYTE, MPI_STATUS_IGNORE);
MPI_File_sync(fh);
MPI_File_close(&fh);`,
      },
      {
        title: 'Compute Optimal Young–Daly Checkpoint Interval & Configure Lustre Striping',
        language: 'bash',
        caption: 'Stripe large checkpoint directories across OST storage targets for multi-GB/s parallel throughput.',
        code: `# Configure Lustre striping: 4 MiB stripe size across 16 Object Storage Targets (OSTs)
lfs setstripe -S 4m -c 16 /scratch/run_checkpoints/

# Compute Young-Daly interval in Python (e.g. delta=180s, cluster MTBF=36000s -> ~3600s)
python3 -c "import math; print(round(math.sqrt(2 * 180 * 36000)), 'seconds')"`,
      },
    ],
    prediction: ['A job saves every four steps and fails after step seven. How many steps must be repeated?', ['One', 'Three', 'Seven'], 1, 'The latest durable state is step four. Steps five through seven must be replayed.'],
    approaches: [['Frequent saves', 'Bounds lost compute tightly', 'Higher I/O traffic', 'Expensive or fragile runs'], ['Long intervals', 'Less interruption from writes', 'More potential replay', 'Stable shorter jobs']],
    cases: [['Climate simulation', 'Long integrations', 'Periodic restart files allow a multi-month simulation to continue across batch walltime limits.'], ['Computational chemistry', 'Ensemble output', 'Grouping small writes can reduce metadata pressure from many simultaneous trajectories.']],
    questions: [
      ['Four 2 GiB snapshots transfer how much data?', '8 GiB', '2 GiB', '16 GiB', 'Each completed snapshot writes the full two GiB.'],
      ['Which snapshot should a restart use?', 'The newest complete consistent snapshot', 'Always the newest filename', 'Any one rank’s latest state', 'All required state must belong to a valid recovery point.'],
      ['Why aggregate many small writes?', 'Reduce request and metadata overhead', 'Eliminate all bytes transferred', 'Make each file infinitely durable', 'Larger coordinated requests can better utilize the storage system.'],
    ],
  }),
  lesson('hpc-performance', 12, 'Advanced', {
    id: 'hpc-heat', title: 'Capstone · Parallel heat diffusion', subtitle: 'Run a two-dimensional stencil and check that partitioning preserves its numerical result.',
    intuition: 'Put one edge of a cold plate against a hot wall. Each small patch warms by exchanging heat with nearby patches, including patches owned by a different worker.',
    model: 'At each time step, update from the old grid into a separate new grid. Exchange the old boundary columns before computing across rank interfaces. Changing rank ownership should preserve this deterministic stencil’s result.',
    analogy: {
      title: 'Photographers Taking Simultaneous Snapshots Before Repainting a Grid',
      story: 'If Painter A repaints tile (4,5) *before* Painter B reads tile (4,5)’s old color, Painter B mixes tomorrow’s paint into today’s frame! Double buffering locks everyone on reading Yesterday’s easel (`old`) while painting Tomorrow’s easel (`new`), then swaps easels cleanly at each step.',
      mapping: [
        { realWorld: 'Yesterday’s frozen easel vs. Today’s blank easel', concept: 'Double Buffering (old / new pointer swap)' },
        { realWorld: 'Neighbors sending boundary paint values', concept: 'MPI Halo Exchange Before Stencil' },
        { realWorld: 'Checking middle tile agrees across 1 vs 4 painters', concept: 'Strong-Scaling Bitwise / Tolerance Verification' },
      ],
    },
    feynmanPrompt: 'Explain why explicit finite-difference stencils require double buffering (`old`/`new`), why α ≤ 0.25 enforces CFL stability in 2D, and how halo bugs show up.',
    terms: { 'Floating-point precision': 'The number of significant binary digits available to represent a value. FP32 and FP64 use different precision and storage.', Roundoff: 'Error introduced when an exact result must be rounded to a representable floating-point number.', Residual: 'The mismatch remaining when an approximate solution is substituted into the equations.', 'Finite difference': 'Approximating a derivative using differences of values on a discrete grid.', 'Five-point stencil': 'An update using a cell and its four axial neighbors in two dimensions.', 'Dirichlet boundary': 'A boundary on which the field value is prescribed.', 'Double buffering': 'Reading the previous time level from one buffer and writing the new level to another.', 'Time step': 'One discrete advance of the simulated system.', 'Numerical stability': 'Control of error growth under repeated updates.', Validation: 'Checking that a model or computed result agrees with its intended physical behavior or reference.' },
    takeaways: ['Hold the left wall at 100 °C and the other exterior faces at 0 °C.', 'Compare the same interior probe at the same time step for one, two and four strips.', 'Count communication separately from arithmetic when evaluating a decomposition.'],
    deepDive: ['Assemble the parallel update', 'The plate contains 16 × 12 interior cells, initially at zero. One step adds 0.2 times (north + south + east + west − 4 × center) to each old value. The coefficient is within the usual 0.25 stability bound for this two-dimensional explicit scheme on an equal-spacing grid.', 'Each vertical strip owns complete columns. It reads received neighbor columns at internal faces and fixed values at external faces. All new values are written to a second buffer. In this small model computation is deterministic, so the probe should agree exactly across layouts. Larger solvers also test against known solutions and check convergence under grid refinement. Floating-point sums may vary with reduction order. Compare those results with a justified tolerance and check the residual to assess solution quality.'],
    extraSections: [
      {
        id: 'hpc-heat-cfl-reproducibility',
        title: 'Explicit Stability (CFL ≤ 0.25), Double Buffering & Reduction Order',
        paragraphs: [
          'Notice the explicit 2D diffusion stability criterion: `Δt · κ / Δx² ≤ 0.25` (here coefficient `0.20 < 0.25`). Exceeding `0.25` amplifies checkerboard oscillations exponentially until temperatures explode to `±Infinity`!',
          'Always verify correctness when scaling MPI ranks: a missing halo swap leaves ghost cells frozen at `0.0 °C`, silently creating an artificial heat sink right down every rank seam that looks deceptively plausible until compared against the 1-rank reference!',
        ],
        callout: {
          kind: 'warning',
          title: 'Beware Floating-Point Non-Associativity',
          body: 'Because `(a + b) + c != a + (b + c)` in IEEE-754 floating point, changing parallel reduction trees can differ by ~10⁻¹⁵ in FP64 global residuals—verify with relative epsilon tolerances rather than exact `==`.',
        },
      },
    ],
    prediction: ['At the same step, what should change when you split one strip into four?', ['The wall temperature', 'The number of exchanged values', 'The physical solution'], 1, 'Partitioning adds internal interfaces. The governing update and boundary values stay the same.'],
    approaches: [['One domain', 'Simple reference computation', 'Limited parallel capacity', 'Correctness baseline'], ['Multiple strips', 'Independent local updates', 'Halo traffic grows with cuts', 'Partitioned grids']],
    cases: [['Thermal engineering', 'Heat spread', 'A fixed-temperature boundary provides a reproducible test for transient conduction models.'], ['Solver development', 'Parallel regression check', 'Compare a partitioned run against one domain to detect stale halos or premature buffer swaps.']],
    codeBlueprints: [
      {
        title: 'One explicit stencil step',
        language: 'pseudocode',
        caption: 'The old and new arrays have disjoint storage. Exterior faces supply prescribed boundary values.',
        code: 'exchange_boundary_columns(old)\nfor each owned cell (x, y):\n    laplacian = west + east + north + south - 4 * old[y, x]\n    new[y, x] = old[y, x] + 0.2 * laplacian\nswap(old, new)',
      },
      {
        title: 'MPI + OpenMP Double-Buffered 2D Heat Stencil',
        language: 'C',
        caption: 'Exchanges ghost columns via MPI_Sendrecv before updating local cells and swapping double buffers.',
        code: `MPI_Sendrecv(&old[idx(1, 1)],      1, col_type, left,  0,
             &old[idx(1, nx + 1)], 1, col_type, right, 0, comm, MPI_STATUS_IGNORE);
MPI_Sendrecv(&old[idx(1, nx)],     1, col_type, right, 1,
             &old[idx(1, 0)],      1, col_type, left,  1, comm, MPI_STATUS_IGNORE);
#pragma omp parallel for collapse(2)
for (int y = 1; y <= ny; ++y)
  for (int x = 1; x <= nx; ++x)
    next[idx(y, x)] = old[idx(y, x)] + 0.2 * (old[idx(y-1,x)] + old[idx(y+1,x)] + old[idx(y,x-1)] + old[idx(y,x+1)] - 4.0 * old[idx(y,x)]);`,
      },
    ],
    questions: [
      ['Why use two buffers?', 'All cells read the same old time level', 'To double the physical temperature', 'To avoid every halo exchange', 'In-place overwrites could feed a new-time value into an old-time update.'],
      ['Four strips of height twelve exchange how many values per step?', '72', '36', '96', 'Three interfaces × twelve rows × two directions = 72.'],
      ['Which comparison isolates a partitioning bug?', 'Compare cell values at the same step across layouts', 'Compare different initial temperatures', 'Compare only the number of ranks', 'The same physical input and numerical update should produce the same field.'],
    ],
  }),
];
