import type { Track } from '@/types/course';
import { concurrencyLessons } from './database/concurrency';
import { planningLessons } from './database/planning';
import { btreeLesson, bufferLesson, isolationLesson } from './database/storageEngine';
import { recoveryLessons } from './database/recovery';

export const databaseTrack: Track = {
  id: 'database-internals',
  slug: 'database-internals',
  title: 'Database Internals',
  shortTitle: 'Databases',
  category: 'Database Engines',
  tagline: 'Follow a transaction from row visibility to crash recovery.',
  description: 'Compare transaction schedules, search and split B-tree pages, trace buffer pool eviction, and replay the write-ahead log after a crash.',
  accentColor: '#176158',
  status: 'active',
  modules: [
    { id: 'db-versions', order: 1, title: 'MVCC & visibility', description: 'Compare row versions, vacuum eligibility, and transaction isolation anomalies.', accentColor: '#176158' },
    { id: 'db-locking', order: 2, title: 'Locking & deadlocks', description: 'Grant compatible locks, trace waiting transactions, and resolve a cycle.', accentColor: '#7c3aed' },
    { id: 'db-planning', order: 3, title: 'Query planning', description: 'Walk B-tree pages and compare access paths and joins using estimated costs.', accentColor: '#0e7490' },
    { id: 'db-durability', order: 4, title: 'WAL & crash recovery', description: 'Evict dirty pages, change the crash point, and replay durable records.', accentColor: '#a34725' },
  ],
  lessons: [
    ...concurrencyLessons, isolationLesson, btreeLesson, ...planningLessons, bufferLesson, ...recoveryLessons,
  ].sort((a, b) => a.order - b.order),
  graphEdges: [
    { from: 'db-mvcc', to: 'db-vacuum', label: 'pins old versions' },
    { from: 'db-mvcc', to: 'db-locks', label: 'coordinates updates' },
    { from: 'db-locks', to: 'db-deadlock', label: 'forms waits' },
    { from: 'db-mvcc', to: 'db-isolation', label: 'defines read visibility' },
    { from: 'db-btree', to: 'db-scans', label: 'supplies an index path' },
    { from: 'db-buffers', to: 'db-wal', label: 'orders dirty writeback' },
    { from: 'db-scans', to: 'db-joins', label: 'estimates input work' },
    { from: 'db-mvcc', to: 'db-wal', label: 'persists commits' },
    { from: 'db-wal', to: 'db-recovery', label: 'supplies redo records' },
  ],
};
