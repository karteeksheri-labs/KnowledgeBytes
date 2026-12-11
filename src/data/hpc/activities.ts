interface Scenario {
  label: string;
  target: number;
  observation: string;
}

function scenario(label: string, target: number, observation: string): Scenario {
  return { label, target, observation };
}

export const activities = {
  'hpc-cluster': {
    title: 'Cluster allocation map', control: 'Cores per node', min: 1, max: 8, initial: 4,
    scenarios: [
      scenario('One node', 8, 'Eight cores share the memory of a single node.'),
      scenario('Two nodes', 4, 'The same eight cores now span two memory spaces.'),
      scenario('Four nodes', 4, 'Four connected nodes supply sixteen cores in total.'),
    ],
  },
  'hpc-queue': {
    title: 'Batch scheduler timeline', control: 'Elapsed minutes', min: 0, max: 8, initial: 0,
    scenarios: [
      scenario('Request 1', 1, 'One free node is enough to start the job immediately.'),
      scenario('Request 2', 3, 'The two-node job has finished when the clock reaches minute three.'),
      scenario('Request 4', 4, 'The larger job starts only when the prior reservation releases both busy nodes.'),
    ],
  },
  'hpc-scaling': {
    title: 'Strong scaling workbench', control: 'Workers', min: 1, max: 16, initial: 4,
    scenarios: [
      scenario('0% serial', 8, 'Eight workers finish the perfectly divisible workload eight times faster.'),
      scenario('10% serial', 10, 'Ten workers take nineteen seconds on the hundred-second baseline.'),
      scenario('25% serial', 16, 'Even sixteen workers fall short of the fourfold asymptotic limit.'),
    ],
  },
  'hpc-locality': {
    title: 'Cache-line access map', control: 'Loads issued', min: 1, max: 8, initial: 4,
    scenarios: [
      scenario('Stride 1', 8, 'All eight double-precision values arrive in one cache line.'),
      scenario('Stride 2', 8, 'Eight loads touch two lines and use half the fetched bytes.'),
      scenario('Stride 8', 8, 'Each load reaches a new line and uses only one of its eight values.'),
    ],
  },
  'hpc-simd': {
    title: 'Vector lane packer', control: 'Array length', min: 1, max: 24, initial: 13,
    scenarios: [
      scenario('Scalar', 16, 'A scalar instruction handles one element at a time.'),
      scenario('4 lanes', 16, 'Four full vector instructions cover all sixteen elements.'),
      scenario('8 lanes', 17, 'The last instruction has one active lane and seven masked lanes.'),
    ],
  },
  'hpc-gpu': {
    title: 'Warp divergence inspector', control: 'Instructions on path A', min: 1, max: 8, initial: 4,
    scenarios: [
      scenario('Uniform', 4, 'All 32 threads execute path A together and skip path B.'),
      scenario('Even split', 4, 'The warp issues both four-instruction paths with half its lanes active.'),
      scenario('One outlier', 8, 'One thread takes the long A path while thirty-one wait during those instructions.'),
    ],
  },
  'hpc-threads': {
    title: 'OpenMP iteration scheduler', control: 'Heavy iteration cost', min: 1, max: 8, initial: 5,
    scenarios: [
      scenario('Static blocks', 6, 'The first thread owns three expensive iterations while others reach the barrier early.'),
      scenario('Cyclic', 6, 'Round-robin assignment gives each thread one expensive iteration.'),
      scenario('Dynamic', 2, 'Each free thread takes the next iteration. The model assumes zero dispatch cost.'),
    ],
  },
  'hpc-mpi': {
    title: 'MPI collective trace', control: 'Communication round', min: 0, max: 6, initial: 1,
    scenarios: [
      scenario('Broadcast', 3, 'Three doubling rounds deliver the root value to all eight ranks.'),
      scenario('Reduce', 3, 'The root holds the sum of the eight contributions, 36.'),
      scenario('Allreduce', 6, 'A reduction followed by a broadcast places 36 on every rank.'),
    ],
  },
  'hpc-halo': {
    title: 'Domain decomposition map', control: 'Cells per local edge', min: 2, max: 16, initial: 8,
    scenarios: [
      scenario('1 × 1 rank', 8, 'One rank owns the whole grid and exchanges no internal faces.'),
      scenario('2 × 2 ranks', 8, 'Four shared faces carry eight values apiece in both directions.'),
      scenario('4 × 4 ranks', 4, 'Many small subdomains increase the fraction of boundary traffic.'),
    ],
  },
  'hpc-roofline': {
    title: 'Roofline performance explorer', control: 'FLOP per byte', min: 1, max: 16, initial: 2,
    scenarios: [
      scenario('Baseline', 4, 'Both ceilings meet at four floating-point operations per byte.'),
      scenario('Double bandwidth', 1, 'At low intensity, doubling bandwidth doubles the attainable rate.'),
      scenario('Double compute', 12, 'Sufficient reuse lets the kernel reach the higher compute ceiling.'),
    ],
  },
  'hpc-checkpoint': {
    title: 'Checkpoint and restart timeline', control: 'Failure after step', min: 1, max: 16, initial: 7,
    scenarios: [
      scenario('Every 2 steps', 7, 'Three completed writes protect six steps of work.'),
      scenario('Every 4 steps', 7, 'The last saved state is step four. Restart replays three steps.'),
      scenario('Every 8 steps', 7, 'The first checkpoint is still ahead, so restart begins at the initial state.'),
    ],
  },
  'hpc-heat': {
    title: 'Parallel heat diffusion solver', control: 'Time step', min: 0, max: 20, initial: 8,
    scenarios: [
      scenario('One domain', 10, 'Heat diffuses from the hot wall across one continuous domain.'),
      scenario('Two strips', 10, 'One internal interface exchanges two columns before each update.'),
      scenario('Four strips', 10, 'The temperature field matches the one-rank run while three interfaces exchange data.'),
    ],
  },
  'hpc-opt-layout': {
    title: 'AoS vs. SoA cache-line packer', control: 'Fields read per particle', min: 1, max: 8, initial: 2,
    scenarios: [
      scenario('AoS structs', 1, 'Reading one field from an eight-field struct uses only 12.5% of each 64-byte cache line.'),
      scenario('SoA arrays', 2, 'Separate contiguous field arrays deliver 100% useful bytes into unit-stride SIMD lanes.'),
      scenario('AoSoA tiles', 4, 'Four-lane structure tiles keep vector loads contiguous while grouping fields per tile.'),
    ],
  },
  'hpc-opt-tiling': {
    title: '2D cache blocking & DRAM traffic explorer', control: 'Tile edge B', min: 2, max: 16, initial: 4,
    scenarios: [
      scenario('Unblocked sweep', 4, 'Without blocking, inner sweeps evict matrix rows before reuse and stay at 0.25 FLOP/B.'),
      scenario('2D L1 tiling', 8, '8 × 8 tiles fit in 32 KiB L1 cache and raise arithmetic intensity fourfold.'),
      scenario('Oversized tile', 16, 'Three 16 × 16 FP64 panels exceed small L1 capacity and spill back to L2/DRAM.'),
    ],
  },
  'hpc-opt-ilp': {
    title: 'Superscalar FMA pipeline & ILP unroller', control: 'Independent accumulators', min: 1, max: 8, initial: 2,
    scenarios: [
      scenario('Single chain', 1, 'A 4-cycle FMA dependency chain issues only one operation every four cycles (12.5% peak).'),
      scenario('Multi-accumulator', 4, 'Four independent accumulators hide the 4-cycle latency on one FMA pipeline.'),
      scenario('Dual-port saturated', 8, 'Eight accumulators keep both superscalar FMA ports 100% occupied every cycle.'),
    ],
  },
  'hpc-opt-numa': {
    title: 'Dual-socket NUMA & false-sharing inspector', control: 'Active threads', min: 2, max: 16, initial: 8,
    scenarios: [
      scenario('Serial Thread-0 init', 16, 'All pages reside on Socket 0, bottlenecking sixteen threads on one memory controller.'),
      scenario('Parallel first-touch', 16, 'Each socket touches and reads its local pages across both memory controllers.'),
      scenario('False-sharing counters', 8, 'Unpadded adjacent counters bounce one 64-byte cache line across cores.'),
    ],
  },
  'hpc-opt-gpu-mem': {
    title: 'GPU 32-bank shared SRAM & fusion inspector', control: 'Access stride', min: 1, max: 32, initial: 4,
    scenarios: [
      scenario('Unpadded [32][32]', 32, 'Stride-32 column reads map all 32 warp threads into Bank 0 (32-way serialization).'),
      scenario('Padded [32][33]', 32, 'Adding one padding column skews rows so stride-33 hits 32 distinct banks in 1 cycle.'),
      scenario('Fused HBM pass', 1, 'Unit-stride coalesced loads plus kernel fusion eliminate intermediate HBM round-trips.'),
    ],
  },
  'hpc-opt-precision': {
    title: 'SM register budget, occupancy & Tensor Core explorer', control: 'Registers per thread', min: 24, max: 128, initial: 32,
    scenarios: [
      scenario('FP64 SIMT', 32, '32 registers per thread allow full 64-warp occupancy at baseline FP64 throughput.'),
      scenario('BF16 Tensor Core', 64, '64 registers halve resident warps to 50% occupancy while Tensor Cores boost math 8×.'),
      scenario('Register spill cliff', 120, 'Heavy register pressure drops occupancy to 25% and risks local-memory HBM spills.'),
    ],
  },
  'hpc-opt-sparse': {
    title: 'Sparse SELL-C-σ & temporal stencil explorer', control: 'Fused time steps', min: 1, max: 6, initial: 2,
    scenarios: [
      scenario('Ragged CSR', 1, 'Highly uneven row lengths starve wide SIMD/warp lanes and reload vectors from DRAM.'),
      scenario('Sorted SELL-C-σ', 1, 'Sorting rows into local chunks packs SIMD lanes cleanly with minimal zero padding.'),
      scenario('Temporal blocking', 4, 'Advancing four stencil steps in SRAM cuts DRAM sweeps fourfold.'),
    ],
  },
  'hpc-opt-comm': {
    title: 'Async MPI halo overlap & GPUDirect RDMA timeline', control: 'Network transfer ticks', min: 2, max: 12, initial: 6,
    scenarios: [
      scenario('Blocking + host bounce', 6, 'Host staging copies double transfer overhead while compute stalls waiting on MPI.'),
      scenario('Async interior overlap', 6, 'MPI_Isend/Irecv overlaps the transfer behind 8 ticks of interior subdomain work.'),
      scenario('Overlap + GPUDirect', 6, 'Direct GPU-to-NIC RDMA halves wire time so communication hides completely behind compute.'),
    ],
  },
};

export type HpcLabId = keyof typeof activities;
