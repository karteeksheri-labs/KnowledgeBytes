import { lesson } from './lesson';

export const communicationLessons = [
  lesson('hpc-parallel', 7, 'Intermediate', {
    id: 'hpc-threads', title: 'OpenMP threads & load balance', subtitle: 'Assign twelve unequal iterations to four workers and watch early finishers wait.',
    intuition: 'Four cashiers can serve four separate queues or take customers from one shared line. A queue full of large orders makes one cashier finish last.',
    model: 'The slowest thread determines the time at a barrier. Scheduling changes which thread owns each iteration and trades load balance against locality and dispatch overhead.',
    analogy: {
      title: 'Supermarket Cashiers Locked Together Until Every Cart Checks Out',
      story: 'Assigning 3 pre-picked customers to each cashier (Static scheduling) fails when 1 lane draws four overflowing Thanksgiving carts—three cashiers finish in 4 minutes and tap their fingers waiting at the closing gate (Barrier)! Letting cashiers pull from one shared queue (Dynamic) finishes much sooner.',
      mapping: [
        { realWorld: 'Waiting at closing gate for slowest lane', concept: 'Implicit OpenMP End Barrier' },
        { realWorld: 'Pre-assigned fixed customer block', concept: 'schedule(static)' },
        { realWorld: 'Pulling next customer when lane clears', concept: 'schedule(dynamic, chunk)' },
        { realWorld: 'Two cashiers bumping hands on same register drawer', concept: '64-Byte Cache-Line False Sharing' },
      ],
    },
    feynmanPrompt: 'Compare static, guided, and dynamic OpenMP loop schedules, and explain why padding or reductions stop cache-line false sharing.',
    terms: { Process: 'A running program instance with its own address space and one or more threads.', 'Hybrid parallelism': 'Combining models, for example MPI processes between nodes and OpenMP threads within each process.', OpenMP: 'An API for directive-based parallel programming, including shared-memory threading.', Thread: 'An execution context within a process that shares its address space.', Barrier: 'A synchronization point where all participating workers must arrive before continuing.', 'Data race': 'Concurrent conflicting accesses to the same location, at least one a write, without suitable synchronization.', 'Critical section': 'A region restricted to one participating thread at a time.', 'False sharing': 'Independent writes to different values on one cache line cause coherence traffic.', 'Load imbalance': 'Unequal work makes some workers idle while others finish.' },
    takeaways: ['Static blocks preserve consecutive iterations on each thread.', 'Dynamic scheduling can reduce tail time for unpredictable work but adds bookkeeping.'],
    deepDive: ['Follow the last worker', 'The first four iterations each cost the selected number of ticks and the remaining eight cost one tick apiece. Static blocks assign contiguous groups of three. Cyclic assignment distributes individual iterations round-robin. Dynamic assignment lets the earliest available thread take the next item, breaking ties by thread number.', 'The chart normalizes each row to the slowest finisher. Empty time before the barrier is idle capacity. In a hybrid job with two MPI ranks per node and four OpenMP threads per rank, reserve eight cores per node and bind each thread team to its cores. This experiment omits dispatch overhead. In a real OpenMP loop you can tune chunk size and measure whether the reduction in idle time pays for extra scheduling and cache traffic.'],
    extraSections: [
      {
        id: 'hpc-threads-false-sharing',
        title: 'False Sharing, Guided Scheduling & Reductions',
        paragraphs: [
          'Even when Thread 0 writes only `counter[0]` and Thread 1 writes only `counter[1]`, if both 8-byte elements sit inside the same 64-byte MESI cache line, the hardware invalidates and bounces ownership back and forth across cores ("False Sharing")—crushing speedup 10×!',
          '`schedule(guided)` starts with big low-overhead chunks and shrinks chunk sizes dynamically toward the tail of the loop, often hitting a sweet spot between locality and load balance without per-iteration atomic contention.',
        ],
        callout: {
          kind: 'warning',
          title: 'Use `reduction(+:sum)` or 64-Byte Aligned Thread Buffers',
          body: 'Never have parallel OpenMP threads increment adjacent slots in a shared `double counts[NUM_THREADS]` array inside a tight inner loop—pad to 64 bytes or use OpenMP `reduction`.',
        },
      },
    ],
    prediction: ['Who sets the finish time of a loop with an end barrier?', ['The first worker', 'The last worker', 'The average worker'], 1, 'All threads wait for the latest arrival.'],
    approaches: [['Static scheduling', 'Low overhead and repeatable ownership', 'Sensitive to cost variation', 'Regular arrays'], ['Dynamic scheduling', 'Adapts to variable iteration costs', 'Dispatch and locality costs', 'Irregular searches']],
    cases: [['Molecular simulation', 'Pair lists', 'Cells with many particles require more interaction work and may benefit from smaller chunks.'], ['Image filtering', 'Uniform rows', 'Equal-sized rows with similar costs often work well as fixed blocks.']],
    codeBlueprints: [
      {
        title: 'Combine thread-local partial sums',
        language: 'C',
        caption: 'The reduction clause gives each thread a private accumulator and avoids false sharing.',
        code: 'double total = 0.0;\n#pragma omp parallel for schedule(dynamic, 1) reduction(+:total)\nfor (int i = 0; i < n; ++i)\n    total += work(i);',
      },
      {
        title: 'Hybrid Pinning & Guided Scheduling Environment',
        language: 'bash',
        caption: 'Pin OpenMP threads strictly to cores on local NUMA sockets to eliminate migration and false sharing.',
        code: `export OMP_NUM_THREADS=16
export OMP_PROC_BIND=close
export OMP_PLACES=cores
./parallel_solver`,
      },
    ],
    questions: [
      ['One thread runs 12 ticks and three run 4 each. When does the barrier release?', 'After 12 ticks', 'After 6 ticks', 'After 24 ticks', 'The latest arrival determines elapsed time.'],
      ['Why use a reduction for a shared sum?', 'Combine private partial sums safely', 'Prevent all vector instructions', 'Change the input distribution', 'Threads can accumulate independently before combining.'],
      ['What can slow independent writes to adjacent counters?', 'False sharing', 'A longer batch queue', 'Extra MPI ranks in the communicator', 'Cache ownership moves even when the counters are logically independent.'],
    ],
  }),
  lesson('hpc-parallel', 8, 'Intermediate', {
    id: 'hpc-mpi', title: 'MPI ranks & collectives', subtitle: 'Trace a broadcast, reduction, and allreduce through eight separate address spaces.',
    intuition: 'Eight teams can pass totals up a tree. Sending the final answer back down lets every team check its share.',
    model: 'MPI processes exchange messages within a communicator. A collective specifies a result for the group. The library can use different communication algorithms to produce that result.',
    analogy: {
      title: 'Binary Tree Relay vs. Passing a Bucket Around a Circle (Ring Allreduce)',
      story: 'To sum reports from 8 field offices, collecting upward along a binary tree finishes in log₂(8) = 3 rounds! For massive 1 GB AI gradient tensors, passing chunks around a circle (Ring Allreduce / Rabenseifner) keeps every office’s network cable 100% saturated simultaneously.',
      mapping: [
        { realWorld: 'Passing reports up a hierarchy tree', concept: 'Tree Reduce (O(log P) Latency Rounds)' },
        { realWorld: 'Sending one report down to every office', concept: 'MPI_Bcast Broadcast' },
        { realWorld: 'Circular chunk-by-chunk pipeline', concept: 'Ring Allreduce (Bandwidth-Optimal)' },
      ],
    },
    feynmanPrompt: 'Distinguish latency-bound small-message collectives (trees) from bandwidth-bound huge-buffer Allreduce (ring / Rabenseifner), using Hockney’s `α + m/β` model.',
    terms: { RDMA: 'Remote direct memory access lets a network adapter transfer data to or from registered remote memory with limited remote CPU involvement.', Topology: 'The arrangement of network endpoints and links, which affects routes, contention and communication cost.', MPI: 'Message Passing Interface, a standard for communication between parallel processes.', Rank: 'A process identifier relative to a communicator.', Communicator: 'An MPI group of processes with a communication context.', Broadcast: 'Distribute one root’s value to all members.', Reduction: 'Combine contributions using an operation such as sum, min or max.', Allreduce: 'Perform a reduction and deliver the result to every member.', SPMD: 'Single program, multiple data. Processes execute the same program on different data.', 'Point-to-point': 'Communication with a particular sender and receiver.' },
    takeaways: ['Rank zero is the root in this trace. Every rank participates in the collective.', 'Collectives on a communicator must be initiated in matching order across its members.'],
    deepDive: ['Trace the data dependencies', 'In this doubling broadcast, each informed process sends a copy to one new partner per round. A sum reduction works in reverse, combining partial sums until only the root holds the answer. The allreduce here uses that reduction followed by a broadcast.', 'Counting rounds estimates latency sensitivity. A simple message cost model is startup latency plus bytes divided by transfer bandwidth. Message size, topology, and implementation influence which tree, ring or other collective algorithm is fastest.'],
    extraSections: [
      {
        id: 'hpc-mpi-hockney-collectives',
        title: 'Hockney α–β Cost Model: Trees vs. Ring & Recursive Halving',
        paragraphs: [
          'For tiny scalars (like convergence residual `norm`), startup latency `α` dominates, making recursive-doubling or binomial trees fastest (`2 · α · log₂(P)`). For multi-hundred-megabyte tensors, bandwidth `β` dominates—so MPI/NCCL switch to Ring or Halving-Doubling Allreduce (`Reduce-Scatter + Allgather`), transferring only `2 × ((P−1)/P) × M` bytes regardless of `P`!',
          'Warning: never place `MPI_Allreduce` inside an `if (rank % 2 == 0)` branch on `MPI_COMM_WORLD`—every rank in that communicator MUST enter every collective in matching order or the cluster deadlocks permanently.',
        ],
        callout: {
          kind: 'formula',
          title: 'Hockney Message & Ring-Allreduce Cost Model',
          body: 'Point-to-Point T(m) = α + m / β   |   Tree Allreduce = 2·log₂(P)·(α + m/β)   |   Ring Allreduce = 2(P−1)α + 2((P−1)/P)·(m/β)',
        },
      },
    ],
    prediction: ['After a sum reduction to rank zero, who is guaranteed the result?', ['Every rank', 'Only the root', 'Only the final sender'], 1, 'MPI_Reduce returns the combined value at the selected root.'],
    approaches: [['Reduce', 'One receiver needs the answer', 'Other ranks lack the global result', 'Reporting a summary'], ['Allreduce', 'Everyone receives the answer', 'Dissemination adds communication', 'Distributed convergence decisions']],
    cases: [['Iterative solvers', 'Residual norm', 'Ranks combine local squared residuals so all can make the same stopping decision.'], ['Distributed training', 'Gradient aggregation', 'Workers sum gradient contributions before applying a consistent parameter update.']],
    codeBlueprints: [
      {
        title: 'Make the stopping criterion global',
        language: 'C',
        caption: 'Every rank in MPI_COMM_WORLD calls the same collective in lockstep order.',
        code: 'double global_norm_sq;\nMPI_Allreduce(&local_norm_sq, &global_norm_sq, 1,\n              MPI_DOUBLE, MPI_SUM, MPI_COMM_WORLD);\ndouble norm = sqrt(global_norm_sq);',
      },
      {
        title: 'Broadcast Parameters & Scatter Work Slices',
        language: 'C',
        caption: 'Root rank 0 broadcasts scalar config and distributes equal chunks to all P ranks.',
        code: `MPI_Bcast(&config, sizeof(config), MPI_BYTE, 0, MPI_COMM_WORLD);
MPI_Scatter(global_buf, chunk_n, MPI_DOUBLE,
            local_buf,  chunk_n, MPI_DOUBLE, 0, MPI_COMM_WORLD);`,
      },
    ],
    questions: [
      ['What is the sum of ranks’ input values 1 through 8?', '36', '28', '64', 'Adding the eight contributions gives 36.'],
      ['Which operation sends the same root buffer to everyone?', 'Broadcast', 'Scatter distinct chunks', 'Barrier', 'Broadcast replicates one root value across the communicator.'],
      ['Can a rank skip an allreduce initiated by its peers in the same communicator?', 'No, the group must participate in matching order', 'Yes, if its input is zero', 'Yes, if it has rank zero', 'A zero contribution is still a contribution. Missing participation can hang the program.'],
    ],
  }),
  lesson('hpc-parallel', 9, 'Advanced', {
    id: 'hpc-halo', title: 'Domain decomposition & halo exchange', subtitle: 'Partition a grid and count the boundary values that must cross rank boundaries.',
    intuition: 'Each mapmaker draws one tile of a map. To make rivers meet at the seams, neighbors exchange the thin strips along their edges.',
    model: 'A rank owns its subdomain and keeps ghost copies of needed neighbor values. For a square 2D tile, local work grows with area while face traffic grows with edge length.',
    analogy: {
      title: 'Quilters Sewing Neighbor Squares Only Along the Borders',
      story: 'If 4 quilters each sew an `n × n` patch, only the 1-cell fringe touching another quilter’s seam (the ghost halo) needs sharing! Even better: start sending seam threads (`MPI_Isend` / `MPI_Irecv`), keep stitching the middle interior cells (`compute_interior`) while couriers walk, and stitch the edges last.',
      mapping: [
        { realWorld: 'Owned patch area (`n × n`)', concept: 'Local Compute Work' },
        { realWorld: 'Thin shared seam borders (`4 × n`)', concept: 'Ghost Cells / Halo Surface Area' },
        { realWorld: 'Stitching center while seam mail is in flight', concept: 'Nonblocking Communication/Compute Overlap' },
      ],
    },
    feynmanPrompt: 'Explain the surface-to-volume ratio advantage of 2D/3D tiling over 1D slabs, and trace how `MPI_Irecv` / `MPI_Isend` overlap hides latency.',
    terms: { 'Domain decomposition': 'Partitioning the problem’s spatial or index domain across workers.', Subdomain: 'The part of the problem owned by one worker.', Halo: 'Neighbor data copied around a local subdomain to evaluate boundary updates.', 'Ghost cell': 'A local storage location containing a copy of a neighbor’s value or boundary data.', Stencil: 'A fixed neighborhood pattern used to compute an updated grid value.', 'Nonblocking communication': 'Initiating a transfer and checking or waiting for completion later.', Latency: 'The startup delay of an operation or message.', Bandwidth: 'Data transferred per unit time.' },
    takeaways: ['Each internal face sends one layer in each direction in this five-point stencil.', 'Independent interior cells can be updated while neighbor transfers are in flight.'],
    deepDive: ['Count the cut faces', 'With k × k ranks and n × n owned cells per rank, there are 2k(k − 1) internal faces. Each face exchanges n values in each direction. The model excludes external walls, corner transfers, and message headers.', 'Hold the global grid at 16 × 16. A 2 × 2 layout with local edge eight exchanges 64 values. A 4 × 4 layout with local edge four exchanges 192. Both update 256 cells, but the finer partition moves three times as many values.'],
    extraSections: [
      {
        id: 'hpc-halo-surface-to-volume',
        title: 'Surface-to-Volume Ratio & Nonblocking Overlap',
        paragraphs: [
          'For an `N × N` grid split across `P` ranks, 1D row slabs always exchange `2N` boundary elements per rank regardless of `P`—whereas 2D square subdomains exchange only `4N / √P`! Moving to 3D blocks shrinks communication-to-compute ratio even further (`6 · n² / n³ = 6/n`).',
          'Posting `MPI_Irecv` and `MPI_Isend` before computing all non-boundary interior cells lets RDMA NIC hardware transfer halo buffers asynchronously in the background, finishing boundary cells after `MPI_Waitall`.',
        ],
        callout: {
          kind: 'formula',
          title: '2D Square Partition Surface-to-Volume Ratio',
          body: 'Halo / Compute = (4 × edge) / (edge²) = 4 / edge   |   Strong scaling hits a communication wall once subdomains shrink too thin!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Nonblocking Halo Exchange Overlapped With Interior Stencil',
        language: 'C',
        caption: 'Post `MPI_Irecv` + `MPI_Isend`, update independent interior cells, then `MPI_Waitall` before updating border cells.',
        code: `MPI_Request reqs[4];
MPI_Irecv(ghost_left,  ny, MPI_DOUBLE, left_rank,  0, comm, &reqs[0]);
MPI_Irecv(ghost_right, ny, MPI_DOUBLE, right_rank, 1, comm, &reqs[1]);
MPI_Isend(col_first,   ny, MPI_DOUBLE, left_rank,  1, comm, &reqs[2]);
MPI_Isend(col_last,    ny, MPI_DOUBLE, right_rank, 0, comm, &reqs[3]);

update_interior_cells(u_old, u_new); // Overlap compute with NIC RDMA!
MPI_Waitall(4, reqs, MPI_STATUSES_IGNORE);
update_boundary_cells(u_old, u_new);`,
      },
      {
        title: 'Decompose Grid Cleanly With MPI Cartesian Topology',
        language: 'C',
        caption: 'Let MPI choose balanced 2D processor dimensions and look up immediate neighbors safely.',
        code: `int dims[2] = {0, 0}, periods[2] = {0, 0};
MPI_Dims_create(world_size, 2, dims);
MPI_Cart_create(MPI_COMM_WORLD, 2, dims, periods, 1, &cart_comm);
MPI_Cart_shift(cart_comm, 0, 1, &north_rank, &south_rank);
MPI_Cart_shift(cart_comm, 1, 1, &west_rank,  &east_rank);`,
      },
    ],
    prediction: ['If the local square edge doubles, what happens to its area?', ['It doubles', 'It quadruples', 'It stays constant'], 1, 'Area grows as edge squared while the perimeter only doubles.'],
    approaches: [['Large subdomains', 'More work per exchanged value', 'Fewer concurrent owners', 'Communication-bound grids'], ['Small subdomains', 'More ranks can participate', 'Greater surface-to-volume ratio', 'Very large global meshes']],
    cases: [['Ocean modeling', 'Neighbor exchange', 'A rank needs water properties just across its tile boundary before updating edge cells.'], ['Image analysis', 'Distributed convolution', 'A filter with a wider radius requires additional halo layers.']],
    questions: [
      ['Who owns the authoritative value copied into a neighbor halo?', 'The originating subdomain', 'Both ranks independently', 'The scheduler', 'The neighbor keeps a copy to support local computations.'],
      ['Which update can overlap a halo transfer?', 'An interior cell needing only local values', 'A boundary cell using a pending ghost value', 'Overwriting the outstanding send buffer', 'Independent interior work can proceed before receives complete.'],
      ['Four square ranks form a 2 × 2 block with edge length eight. How many values cross internal faces per exchange?', '64', '32', '128', 'Four internal faces × eight values × two directions = 64.'],
    ],
  }),
];
