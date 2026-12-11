import type { ConceptLesson } from '@/types/course';
import { activities, type HpcLabId } from '@/data/hpc/activities';
import { VisualLab } from '@/components/lab/VisualLab';
import { type FrameBuilder } from './diagram';
import { cluster, queue, scaling, locality, simd, gpu } from './nodeFrames';
import { threads, mpi, halo } from './communicationFrames';
import { checkpoint, heat, roofline } from './performanceFrames';
import {
  optComm,
  optGpuMem,
  optIlp,
  optLayout,
  optNuma,
  optPrecision,
  optSparse,
  optTiling,
} from './optimizationFrames';

const frames: Record<HpcLabId, FrameBuilder> = {
  'hpc-cluster': cluster, 'hpc-queue': queue, 'hpc-scaling': scaling,
  'hpc-locality': locality, 'hpc-simd': simd, 'hpc-gpu': gpu,
  'hpc-threads': threads, 'hpc-mpi': mpi, 'hpc-halo': halo,
  'hpc-roofline': roofline, 'hpc-checkpoint': checkpoint, 'hpc-heat': heat,
  'hpc-opt-layout': optLayout,
  'hpc-opt-tiling': optTiling,
  'hpc-opt-ilp': optIlp,
  'hpc-opt-numa': optNuma,
  'hpc-opt-gpu-mem': optGpuMem,
  'hpc-opt-precision': optPrecision,
  'hpc-opt-sparse': optSparse,
  'hpc-opt-comm': optComm,
};

const mpiRounds = (scenario: number) => scenario < 2 ? 3 : 6;

export default function HpcLab({ lesson }: { lesson: ConceptLesson }) {
  const id = lesson.simulatorId as HpcLabId;
  const activity = activities[id];
  const timed = ['hpc-queue', 'hpc-mpi', 'hpc-heat', 'hpc-locality'].includes(id);
  return <VisualLab lesson={lesson} activity={activity} buildFrame={frames[id]} timed={timed}
    scenarioMax={id === 'hpc-mpi' ? mpiRounds : undefined}/>;
}
