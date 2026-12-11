import type { Track } from '@/types/course';
import { clusterLessons } from './hpc/cluster';
import { nodeLessons } from './hpc/node';
import { communicationLessons } from './hpc/communication';
import { performanceLessons } from './hpc/performance';
import { optimizationLessons } from './hpc/optimization';

export const hpcTrack: Track = {
  id: 'high-performance-computing', slug: 'high-performance-computing',
  title: 'High Performance Computing', shortTitle: 'HPC', category: 'Parallel Computing',
  tagline: 'Follow a calculation from one core to a cluster—and optimize every bottleneck.',
  description: 'Allocate a cluster, fill vector lanes, trace MPI messages, profile a kernel, and master 32 industry performance optimization techniques across CPU, GPU, NUMA, sparse kernels, and exascale interconnects.',
  accentColor: '#0e7490', status: 'active',
  modules: [
    { id: 'hpc-foundations', order: 1, title: 'Clusters & scaling', description: 'Explore the machine, reserve nodes, and measure parallel speedup.', accentColor: '#0e7490' },
    { id: 'hpc-node', order: 2, title: 'Inside the node', description: 'Trace cache lines, CPU vector lanes, and GPU warps.', accentColor: '#7c3aed' },
    { id: 'hpc-parallel', order: 3, title: 'Parallel programming', description: 'Distribute iterations, combine rank-local results, and exchange ghost cells.', accentColor: '#047857' },
    { id: 'hpc-performance', order: 4, title: 'Performance & scientific workflows', description: 'Find bottlenecks, recover a checkpoint, and validate a partitioned solver.', accentColor: '#b45309' },
    { id: 'hpc-optimization', order: 5, title: 'Performance optimization strategies & techniques', description: 'Transform layouts, tile caches, saturate FMA pipelines, tune NUMA & GPU banks, and overlap GPUDirect MPI.', accentColor: '#e11d48' },
  ],
  lessons: [...clusterLessons, ...nodeLessons, ...communicationLessons, ...performanceLessons, ...optimizationLessons],
  graphEdges: [
    { from: 'hpc-cluster', to: 'hpc-queue', label: 'reserve nodes' },
    { from: 'hpc-queue', to: 'hpc-scaling', label: 'size an allocation' },
    { from: 'hpc-cluster', to: 'hpc-locality', label: 'place memory' },
    { from: 'hpc-locality', to: 'hpc-simd', label: 'feed vector lanes' },
    { from: 'hpc-simd', to: 'hpc-gpu', label: 'compare lane execution' },
    { from: 'hpc-scaling', to: 'hpc-threads', label: 'balance work' },
    { from: 'hpc-cluster', to: 'hpc-mpi', label: 'connect processes' },
    { from: 'hpc-mpi', to: 'hpc-halo', label: 'exchange boundaries' },
    { from: 'hpc-locality', to: 'hpc-roofline', label: 'count bytes' },
    { from: 'hpc-gpu', to: 'hpc-roofline', label: 'analyze a kernel' },
    { from: 'hpc-mpi', to: 'hpc-checkpoint', label: 'coordinate snapshots' },
    { from: 'hpc-halo', to: 'hpc-heat', label: 'advance the stencil' },
    { from: 'hpc-roofline', to: 'hpc-heat', label: 'analyze data movement' },
    { from: 'hpc-threads', to: 'hpc-heat', label: 'distribute cells' },
    { from: 'hpc-locality', to: 'hpc-opt-layout', label: 'transform AoS to SoA' },
    { from: 'hpc-roofline', to: 'hpc-opt-tiling', label: 'raise intensity' },
    { from: 'hpc-opt-layout', to: 'hpc-opt-tiling', label: 'align unit strides' },
    { from: 'hpc-simd', to: 'hpc-opt-ilp', label: 'saturate FMA ports' },
    { from: 'hpc-opt-tiling', to: 'hpc-opt-ilp', label: 'fill registers' },
    { from: 'hpc-threads', to: 'hpc-opt-numa', label: 'bind sockets & pad' },
    { from: 'hpc-opt-layout', to: 'hpc-opt-numa', label: 'isolate cache lines' },
    { from: 'hpc-gpu', to: 'hpc-opt-gpu-mem', label: 'pad SRAM banks' },
    { from: 'hpc-opt-tiling', to: 'hpc-opt-gpu-mem', label: 'stage shared tiles' },
    { from: 'hpc-opt-gpu-mem', to: 'hpc-opt-precision', label: 'feed Tensor Cores' },
    { from: 'hpc-heat', to: 'hpc-opt-sparse', label: 'block time steps' },
    { from: 'hpc-opt-tiling', to: 'hpc-opt-sparse', label: 'reorder & slice' },
    { from: 'hpc-halo', to: 'hpc-opt-comm', label: 'overlap async RDMA' },
    { from: 'hpc-checkpoint', to: 'hpc-opt-comm', label: 'stripe MPI-IO' },
    { from: 'hpc-opt-precision', to: 'hpc-opt-comm', label: 'GPUDirect multi-node' },
  ],
};
