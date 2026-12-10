import type { Track } from '@/types/course';
import { clusterLessons } from './hpc/cluster';
import { nodeLessons } from './hpc/node';
import { communicationLessons } from './hpc/communication';
import { performanceLessons } from './hpc/performance';

export const hpcTrack: Track = {
  id: 'high-performance-computing', slug: 'high-performance-computing',
  title: 'High Performance Computing', shortTitle: 'HPC', category: 'Parallel Computing',
  tagline: 'Follow a calculation from one core to a cluster.',
  description: 'Allocate a cluster, fill vector lanes, trace MPI messages, and profile a kernel. Bring the pieces together in a parallel heat diffusion solver.',
  accentColor: '#0e7490', status: 'active',
  modules: [
    { id: 'hpc-foundations', order: 1, title: 'Clusters & scaling', description: 'Explore the machine, reserve nodes, and measure parallel speedup.', accentColor: '#0e7490' },
    { id: 'hpc-node', order: 2, title: 'Inside the node', description: 'Trace cache lines, CPU vector lanes, and GPU warps.', accentColor: '#7c3aed' },
    { id: 'hpc-parallel', order: 3, title: 'Parallel programming', description: 'Distribute iterations, combine rank-local results, and exchange ghost cells.', accentColor: '#047857' },
    { id: 'hpc-performance', order: 4, title: 'Performance & scientific workflows', description: 'Find bottlenecks, recover a checkpoint, and validate a partitioned solver.', accentColor: '#b45309' },
  ],
  lessons: [...clusterLessons, ...nodeLessons, ...communicationLessons, ...performanceLessons],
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
  ],
};
