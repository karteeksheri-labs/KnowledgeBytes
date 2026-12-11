import { lesson } from './lesson';

export const clusterLessons = [
  lesson('hpc-foundations', 1, 'Foundational', {
    id: 'hpc-cluster', title: 'Inside a compute cluster', subtitle: 'Trace a calculation from a login node to cores, memory, and the network fabric.',
    intuition: 'Imagine four workshops. People at one bench can reach the same tools. Passing a part to another workshop takes a delivery.',
    model: 'A cluster links independent computers. Cores within one compute node can share an address space. A program spanning nodes must arrange to move data between them.',
    analogy: {
      title: 'Four Separate Machine Shops Connected by Delivery Vans',
      story: 'Inside one shop (compute node), workers grab parts straight off the shared workbench (shared RAM). To hand a bolt to a worker across town in Shop #2, someone must pack a crate and put it on a delivery van (the MPI interconnect).',
      mapping: [
        { realWorld: 'Workers grabbing tools on the same workbench', concept: 'Threads Sharing Node RAM' },
        { realWorld: 'Front reception desk dispatching permits', concept: 'Login Node (Never Run Heavy Solvers)' },
        { realWorld: 'Shipping crates between machine shops', concept: 'Interconnect Message Passing (MPI)' },
      ],
    },
    feynmanPrompt: 'Distinguish node, socket, core, and address space, and explain why login nodes prohibit heavy compute jobs.',
    terms: {
      HPC: 'High performance computing uses parallel computation and efficient data movement to solve demanding problems.',
      MIMD: 'Multiple instruction, multiple data. Independent processors can execute different instructions on different data.',
      Cluster: 'Independent computers connected to run coordinated workloads.',
      'Login node': 'The front end where users prepare files and submit jobs.',
      'Compute node': 'A server allocated to run the computational part of a job.',
      Socket: 'A physical CPU package position within a node.',
      Core: 'A processing engine within a CPU that can execute an instruction stream.',
      Interconnect: 'The network fabric that transports messages between nodes.',
      Accelerator: 'A specialized processor, such as a GPU, used for suitable parts of a workload.',
    },
    takeaways: ['Count nodes, sockets and cores separately when describing an allocation.', 'Two nodes can offer more aggregate memory, but a thread cannot ordinarily dereference a pointer on another node.'],
    deepDive: ['Where does the data live?', 'A thread on a shared-memory node can load a value another thread wrote, subject to synchronization. Across a conventional cluster, each process owns its memory. Exchanging a boundary value involves a message carried by the network interface and switches.', 'Two four-core nodes and one eight-core node both offer eight cores. A tightly coupled task may run differently on those allocations because its communication takes a different path. An ensemble of independent tasks can avoid that traffic.'],
    extraSections: [
      {
        id: 'hpc-cluster-topology-cost',
        title: 'Node vs. Interconnect Hierarchy & Address Space Boundaries',
        paragraphs: [
          'Accessing a byte in local DRAM costs ~70–100 ns, whereas a message crossing InfiniBand or Slingshot fabric switches adds ~1–2 µs of wire and NIC serialization delay even with RDMA.',
          'Never run heavy solvers on shared login nodes: login nodes serve hundreds of interactive shells and metadata editors simultaneously, and cluster daemons typically throttle or kill compute-heavy login processes.',
        ],
        callout: {
          kind: 'warning',
          title: 'Memory Boundary Rule',
          body: 'An ordinary C/C++ pointer is valid ONLY inside its owning OS process on one compute node—cross-node sharing requires MPI messages or RDMA one-sided PGAS libraries.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Inspect Cluster Node, Socket & NUMA Geometry',
        language: 'bash',
        caption: 'Verify sockets, cores per socket, NUMA nodes, and InfiniBand/RoCE fabric interfaces on a compute node.',
        code: `# Show sockets, cores/socket, hardware threads, and NUMA domains
lscpu | grep -E "Socket|Core|NUMA|Model name"

# Inspect high-speed RDMA NIC link speeds and fabric topology
ibstat 2>/dev/null || rdma link show`,
      },
      {
        title: 'Verify MPI Rank Host Placement',
        language: 'C',
        caption: 'Log each MPI rank along with the physical compute node hostname it occupies.',
        code: `#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int rank, size, len; char host[MPI_MAX_PROCESSOR_NAME];
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    MPI_Get_processor_name(host, &len);
    printf("Rank %d/%d running on %s\\n", rank, size, host);
    MPI_Finalize();
}`,
      },
    ],
    prediction: ['A second node joins the job. What grows immediately?', ['Memory visible to one ordinary pointer', 'Aggregate compute capacity', 'Clock frequency'], 1, 'The allocation gains cores and memory capacity. Software still has to distribute its work and data.'],
    approaches: [['One large node', 'Direct shared-memory access', 'Finite local capacity', 'Tightly coupled threads'], ['Multiple nodes', 'More aggregate cores and RAM', 'Explicit communication', 'Large partitionable domains']],
    cases: [['Weather forecasting', 'Grid ownership', 'Each process owns a region of atmosphere and sends boundary values to its neighbors.'], ['Astronomy', 'Independent exposures', 'Different nodes can calibrate different telescope images before combining their catalogs.']],
    questions: [
      ['Which resource connects the memory spaces of different servers through messages?', 'Interconnect', 'CPU register', 'Vector lane', 'The interconnect carries packets between nodes.'],
      ['Where should a long simulation run?', 'Allocated compute nodes', 'The login shell by default', 'The network switch', 'Compute nodes supply the reserved resources for a long-running job.'],
      ['Four nodes each have two sockets with eight cores per socket. How many cores are there?', '64', '16', '32', 'Multiply nodes × sockets per node × cores per socket.'],
    ],
  }),
  lesson('hpc-foundations', 2, 'Foundational', {
    id: 'hpc-queue', title: 'From batch queue to running job', subtitle: 'Read a resource request and watch a scheduler place it into a reservation timeline.',
    intuition: 'Booking four adjacent seats can mean waiting for a whole row even when two seats are empty.',
    model: 'A scheduler matches resource requests and time limits to the cluster calendar. Time to solution includes both queue residence and execution.',
    analogy: {
      title: 'Waiting for Four Adjacent Seats vs. Slipping Into a 2-Seat Opening',
      story: 'A group asking for a full 4-seat booth (4 compute nodes for 3 hours) waits at the host stand even while two stools are open—unless a solo diner asking for 15 minutes (short walltime) backfills into that gap without delaying the booth reservation!',
      mapping: [
        { realWorld: 'Party waiting for 4 intact seats', concept: '4-Node Rigid Slurm Allocation' },
        { realWorld: 'Quick 15-minute diner filling an empty stool', concept: 'Scheduler Backfill Window' },
        { realWorld: 'Estimated dinner duration on reservation', concept: 'Requested Walltime Limit (--time)' },
      ],
    },
    feynmanPrompt: 'Explain how requesting tight accurate walltimes enables Slurm backfill and reduces your job turnaround time.',
    terms: { 'Batch job': 'A submitted unit of work that the scheduler can run unattended.', Slurm: 'A workload manager that allocates cluster resources and launches job steps.', Partition: 'A named group of nodes with scheduling policies.', Allocation: 'Resources granted to a job for a bounded time.', Walltime: 'Elapsed real time. A job time limit caps how long its allocation can run.', Backfill: 'Running a lower-priority job in a gap when it will finish without delaying a reservation.' },
    takeaways: ['An allocation specifies resources. A job step launches tasks inside it.', 'A larger request can spend longer pending even when the application runtime is unchanged.'],
    deepDive: ['Read a batch script', 'In Slurm, sbatch submits a script, squeue shows queued and running work, and srun launches a step. Node count, tasks per node and CPUs per task describe different layers of the parallel program.', 'The lab gives one incoming job three minutes of work. Two of four nodes are reserved until minute four. A request for all four starts at minute four and finishes at minute seven. Production schedulers also account for priority, policy and backfill.'],
    extraSections: [
      {
        id: 'hpc-queue-backfill-anatomy',
        title: 'Fairshare Priority, Backfill Mechanics & Allocation vs. Step',
        paragraphs: [
          'In Slurm, `--ntasks-per-node` determines how many independent MPI processes run per server, while `--cpus-per-task` reserves hardware cores for each process’s OpenMP thread team (`OMP_NUM_THREADS=$SLURM_CPUS_PER_TASK`).',
          'Over-requesting `--time=24:00:00` for a 20-minute job blocks backfill scheduling completely: a 20-minute walltime often slips into idle scheduling shadows between queued large runs!',
        ],
        callout: {
          kind: 'insight',
          title: 'Two-Level Resource Binding',
          body: 'Set Total Cores = Nodes × TasksPerNode × CPUsPerTask, and avoid sharing a node if memory bandwidth contention makes runs noisy (`--exclusive`).',
        },
      },
    ],
    prediction: ['Two nodes are free. A job requests all four. What happens?', ['The job starts on two automatically', 'It loses its place', 'It waits for a matching allocation'], 2, 'A fixed-size request must fit before the scheduler grants it.'],
    approaches: [['Batch allocation', 'Repeatable scripted execution', 'Queue delay varies', 'Long production runs'], ['Interactive allocation', 'Immediate feedback once granted', 'Resources accrue while idle', 'Debugging a small job']],
    cases: [['Parameter sweeps', 'Job arrays', 'Run many independent parameter sets as array tasks under a shared submission.'], ['Model development', 'Interactive debugging', 'Reserve a small allocation to check launch settings before requesting a larger run.']],
    codeBlueprints: [
      {
        title: 'Hybrid MPI + OpenMP Slurm Batch Script',
        language: 'bash',
        caption: 'Request 2 nodes × 4 MPI ranks × 16 OpenMP threads cleanly with core binding.',
        code: `#!/bin/bash
#SBATCH --job-name=fluid_sim
#SBATCH --nodes=2
#SBATCH --ntasks-per-node=4
#SBATCH --cpus-per-task=16
#SBATCH --time=00:25:00

export OMP_NUM_THREADS=\${SLURM_CPUS_PER_TASK}
export OMP_PROC_BIND=close
srun --cpu-bind=cores ./solver`,
      },
      {
        title: 'Monitor Queued, Backfilled & Completed Job Efficiency',
        language: 'bash',
        caption: 'Inspect pending queue reasons (`Priority`, `Resources`) and check CPU/memory efficiency post-run.',
        code: `# View personal queued & running jobs plus estimated start time
squeue -u "$USER" --start

# Check actual CPU utilization and max RSS memory of a finished job
seff <job_id>`,
      },
    ],
    questions: [
      ['Which quantity includes waiting for resources?', 'Turnaround time', 'CPU clock period', 'Kernel execution time', 'Turnaround includes both queue time and running time.'],
      ['What does srun do inside this allocation?', 'Launches a job step', 'Compiles the solver', 'Extends the walltime limit', 'srun starts the requested tasks using the granted resources.'],
      ['When can a shorter job backfill?', 'When it fits without delaying reserved work', 'Whenever it requests more nodes', 'Only after all running work finishes', 'Backfill uses gaps in the resource calendar.'],
    ],
  }),
  lesson('hpc-foundations', 3, 'Foundational', {
    id: 'hpc-scaling', title: 'Speedup, efficiency & scaling', subtitle: 'Stretch a fixed job across more workers and find the time that refuses to shrink.',
    intuition: 'More cooks can chop vegetables together. The same pot still needs time to boil.',
    model: 'For a fixed workload with serial fraction s and P workers, ideal runtime is T₁ × [s + (1 − s)/P]. Amdahl’s law makes the serial fraction an upper bound on speedup.',
    analogy: {
      title: 'Sixteen Chefs Chopping Onions vs. One Fixed Oven Bake Time',
      story: 'Hiring 16 sous-chefs shrinks vegetable chopping 16× (Strong Scaling), yet the mandatory 20-minute oven bake (serial fraction s) refuses to vanish. To keep all 16 chefs busy, bake 16× more cakes in the same evening (Weak Scaling—Gustafson’s law)!',
      mapping: [
        { realWorld: 'Unavoidable 20-minute bake time', concept: 'Serial Fraction s (Amdahl Floor 1/s)' },
        { realWorld: 'Cooking 1 dinner faster with more cooks', concept: 'Strong Scaling (Fixed Problem Size)' },
        { realWorld: 'Cooking 16 dinners in the same time with 16 cooks', concept: 'Weak Scaling (Fixed Work/Worker)' },
      ],
    },
    feynmanPrompt: 'Contrast Amdahl’s fixed-work ceiling with Gustafson’s scaled-workload view, and explain why strong scaling always saturates.',
    terms: { 'Embarrassingly parallel': 'A workload made of tasks that need little or no communication with each other.', 'Critical path': 'The longest chain of dependent work. Even unlimited workers cannot finish sooner than this chain allows.', Speedup: 'Baseline elapsed time divided by parallel elapsed time for equivalent work.', Efficiency: 'Speedup divided by worker count, relative to a one-worker baseline.', 'Strong scaling': 'Increase worker count while holding the total problem size fixed.', 'Weak scaling': 'Grow the problem so the amount of work per worker stays fixed.', 'Amdahl’s law': 'A fixed serial fraction s limits ideal speedup to 1/s as workers increase.', 'Gustafson’s law': 'For a scaled workload with serial fraction α measured in the parallel run, scaled speedup is P − α(P − 1).' },
    takeaways: ['Measure elapsed time against a clearly specified baseline.', 'Strong scaling asks how soon one job finishes. Weak scaling asks how much more work fits in similar time.'],
    deepDive: ['Choose the scaling experiment', 'If one worker takes 100 seconds including ten serial seconds, ten workers ideally take 10 + 90/10 = 19 seconds. Their speedup is about 5.26 and their efficiency about 53%. Coordination overhead would lower it further.', 'For a weak-scaling test, give each worker the same-sized grid block. Compare elapsed times as the global grid grows. If a global reduction becomes more expensive, time can increase even though local arithmetic is constant.'],
    extraSections: [
      {
        id: 'hpc-amdahl-vs-gustafson',
        title: 'Amdahl’s Ceiling vs. Gustafson’s Scaled Speedup',
        paragraphs: [
          'Even a tiny 2% serial bottleneck (startup I/O, Python GIL sections, or unparallelized residual checks) caps strong-scaling speedup on 10,000 GPUs below `1 / 0.02 = 50×`—no matter how much hardware you throw at the problem.',
          'Fortunately, science and AI rarely hold problem size fixed as supercomputers grow: higher grid resolutions or larger batch sizes keep per-worker compute dense while communication grows only slowly, following Gustafson’s scaled law.',
        ],
        callout: {
          kind: 'formula',
          title: 'Scaling Laws',
          body: 'Amdahl Speedup = 1 / (s + (1 − s) / P) ≤ 1 / s   |   Parallel Efficiency = T₁ / (P × T_P)   |   Gustafson = P − α(P − 1)',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Strong & Weak Scaling Efficiency Evaluator',
        language: 'python',
        caption: 'Compute true speedup, parallel efficiency, and Karp-Flatt experimentally measured serial fraction.',
        code: `def evaluate_strong_scaling(t1_sec: float, tp_sec: float, workers: int):
    speedup = t1_sec / tp_sec
    efficiency = speedup / workers
    # Karp-Flatt metric isolates effective serial + overhead fraction
    e_serial = (1.0 / speedup - 1.0 / workers) / (1.0 - 1.0 / workers)
    return {"speedup": round(speedup, 2), "efficiency_pct": round(efficiency * 100, 1), "effective_serial": round(e_serial, 4)}`,
      },
      {
        title: 'Sweep Strong Scaling Ranks via Slurm Loop',
        language: 'bash',
        caption: 'Benchmark wall-clock times across power-of-two rank counts on identical fixed problem input.',
        code: `for p in 1 2 4 8 16 32; do
  echo "=== Strong scaling P=$p ==="
  srun -n "$p" ./solver --nx=4096 --steps=200 | grep "Elapsed"
done`,
      },
    ],
    prediction: ['A quarter of a fixed job is serial. Which speedup can it approach?', ['2×', '4×', '16×'], 1, 'The serial quarter sets a 25-second floor on the 100-second baseline.'],
    approaches: [['Strong scaling', 'Exposes time-to-solution limits', 'Small partitions amplify overhead', 'A fixed simulation deadline'], ['Weak scaling', 'Tests capacity at larger sizes', 'Changes the total problem', 'Larger scientific domains']],
    cases: [['Forecast operations', 'Fixed deadline', 'Measure whether the same forecast grid completes faster with extra nodes.'], ['Cosmology', 'Growing volume', 'Increase the particle count with the node count to preserve local workload.']],
    questions: [
      ['An 80-second job takes 20 seconds on eight cores. What is its efficiency?', '50%', '25%', '400%', 'The speedup is four, so efficiency is 4/8.'],
      ['Which experiment measures weak scaling?', 'Double both workers and total work', 'Double workers only', 'Halve the data at fixed workers', 'Work per worker remains constant.'],
      ['Which change raises the Amdahl ceiling?', 'Reduce the serial fraction', 'Add idle cores', 'Repeat the same measurement', 'The limiting speedup is the reciprocal of the serial fraction.'],
    ],
  }),
];
