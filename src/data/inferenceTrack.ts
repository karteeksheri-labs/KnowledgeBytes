import type { Track } from '@/types/course';
import { modelLessons } from './inference/model';
import { parallelLessons } from './inference/parallel';
import { trainingLessons } from './inference/training';
import { servingLessons } from './inference/serving';

export const inferenceTrack: Track = {
  id: 'distributed-ai-infra', slug: 'distributed-ai-infra', title: 'Distributed AI & Inference Systems', shortTitle: 'Distributed AI', category: 'AI Infrastructure',
  tagline: 'Trace a token through model memory, GPU collectives, and a serving queue.',
  description: 'Map a transformer’s KV cache, split computation and training state across GPUs, schedule live decode batches, and retrieve vectors. Replay a burst of requests to measure serving latency.',
  accentColor: '#6044a2', status: 'active',
  modules: [
    { id: 'ai-execution', order: 1, title: 'Model execution & precision', description: 'Count prompt positions, emitted tokens, and raw weight bytes.', accentColor: '#6044a2' },
    { id: 'ai-cache', order: 2, title: 'KV memory & prefix sharing', description: 'Map logical pages to device memory and reuse compatible prefix state.', accentColor: '#0e7490' },
    { id: 'ai-parallel', order: 3, title: 'Distributed execution & training', description: 'Shard tensors and layers, reduce gradients, and distribute optimizer state.', accentColor: '#047857' },
    { id: 'ai-scheduling', order: 4, title: 'Generation scheduling', description: 'Refill active decode slots and verify speculative continuations.', accentColor: '#b45309' },
    { id: 'ai-serving', order: 5, title: 'Retrieval & inference serving', description: 'Probe a vector index and compare queue latency across replica counts.', accentColor: '#be185d' },
  ],
  lessons: [...modelLessons, ...parallelLessons, ...trainingLessons, ...servingLessons].sort((a, b) => a.order - b.order),
  graphEdges: [
    { from: 'ai-tokens', to: 'ai-weights', label: 'budget the model' },
    { from: 'ai-tokens', to: 'ai-pages', label: 'cache previous positions' },
    { from: 'ai-pages', to: 'ai-prefix', label: 'share prior blocks' },
    { from: 'ai-weights', to: 'ai-tensor', label: 'shard a layer' },
    { from: 'ai-tensor', to: 'ai-pipeline', label: 'partition layers' },
    { from: 'ai-tensor', to: 'ai-gradient', label: 'combine contributions' },
    { from: 'ai-gradient', to: 'ai-state', label: 'partition training state' },
    { from: 'ai-pages', to: 'ai-batch', label: 'admit active sequences' },
    { from: 'ai-tokens', to: 'ai-draft', label: 'verify predictions' },
    { from: 'ai-tokens', to: 'ai-index', label: 'retrieve prompt context' },
    { from: 'ai-batch', to: 'ai-serve', label: 'schedule requests' },
    { from: 'ai-pipeline', to: 'ai-serve', label: 'distinguish replicas and stages' },
  ],
};
