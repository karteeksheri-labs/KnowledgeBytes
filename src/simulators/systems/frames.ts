import type { OsLabId } from '@/data/operatingSystems/activities';
import type { InferenceLabId } from '@/data/inference/activities';
import type { FrameBuilder } from '../hpc/diagram';
import * as os from './osFrames';
import * as ai from './inferenceFrames';

export const systemFrames: Record<OsLabId | InferenceLabId, FrameBuilder> = {
  'os-syscall': os.syscall, 'os-process': os.process, 'os-schedule': os.schedule, 'os-lock': os.lock,
  'os-deadlock': os.deadlock, 'os-translate': os.translate, 'os-replace': os.replace, 'os-cow': os.cow,
  'os-file': os.file, 'os-journal': os.journal, 'os-pipe': os.pipe, 'os-workload': os.workload,
  'ai-tokens': ai.tokens, 'ai-weights': ai.weights, 'ai-pages': ai.pages, 'ai-prefix': ai.prefix,
  'ai-tensor': ai.tensor, 'ai-pipeline': ai.pipeline, 'ai-gradient': ai.gradient, 'ai-state': ai.trainState,
  'ai-batch': ai.batch, 'ai-draft': ai.draft, 'ai-index': ai.index, 'ai-serve': ai.serve,
};
