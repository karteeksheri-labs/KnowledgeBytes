import type { Track } from '@/types/course';
import { executionLessons } from './operatingSystems/execution';
import { memoryLessons } from './operatingSystems/memory';
import { cowLesson, deadlockLesson } from './operatingSystems/isolation';
import { storageLessons } from './operatingSystems/storage';

export const operatingSystemsTrack: Track = {
  id: 'operating-systems', slug: 'operating-systems', title: 'Operating Systems', shortTitle: 'OS', category: 'Systems Programming',
  tagline: 'Follow a process from its first system call to the last byte on disk.',
  description: 'Step across the kernel boundary, schedule competing processes, trace virtual addresses, and crash a journaled file system. Finish by explaining a mixed CPU and I/O workload from its timeline.',
  accentColor: '#a34725', status: 'active',
  modules: [
    { id: 'os-kernel', order: 1, title: 'Kernel & processes', description: 'Cross the privilege boundary and follow a process through its lifecycle.', accentColor: '#a34725' },
    { id: 'os-concurrency', order: 2, title: 'Scheduling & concurrency', description: 'Share a core, protect a counter, and diagnose a two-lock wait cycle.', accentColor: '#7c3aed' },
    { id: 'os-memory', order: 3, title: 'Virtual memory', description: 'Translate addresses, compare replacement policies, and split shared frames.', accentColor: '#0e7490' },
    { id: 'os-storage', order: 4, title: 'Files & persistence', description: 'Map file offsets and recover metadata after a simulated power loss.', accentColor: '#047857' },
    { id: 'os-io', order: 5, title: 'IPC & device scheduling', description: 'Measure backpressure and reconstruct CPU and device overlap.', accentColor: '#b45309' },
  ],
  lessons: [...executionLessons, deadlockLesson, ...memoryLessons, cowLesson, ...storageLessons],
  graphEdges: [
    { from: 'os-syscall', to: 'os-process', label: 'enter the kernel' },
    { from: 'os-process', to: 'os-schedule', label: 'select runnable tasks' },
    { from: 'os-schedule', to: 'os-lock', label: 'interleave updates' },
    { from: 'os-lock', to: 'os-deadlock', label: 'follow dependencies' },
    { from: 'os-process', to: 'os-translate', label: 'isolate addresses' },
    { from: 'os-translate', to: 'os-replace', label: 'handle nonresident pages' },
    { from: 'os-translate', to: 'os-cow', label: 'share frames' },
    { from: 'os-syscall', to: 'os-file', label: 'resolve file data' },
    { from: 'os-file', to: 'os-journal', label: 'persist metadata' },
    { from: 'os-process', to: 'os-pipe', label: 'connect processes' },
    { from: 'os-schedule', to: 'os-workload', label: 'account for CPU time' },
    { from: 'os-pipe', to: 'os-workload', label: 'observe blocking' },
  ],
};
