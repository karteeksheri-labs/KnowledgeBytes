import type { Track } from '@/types/course';
import { concurrencyLessons } from './database/concurrency';
import { planningLessons } from './database/planning';
import { recoveryLessons } from './database/recovery';

export const databaseTrack: Track = {
  id: 'database-internals',
  slug: 'database-internals',
  title: 'Database Internals',
  shortTitle: 'Databases',
  category: 'Database Engines',
  tagline: 'Follow a transaction from row visibility to crash recovery.',
  description: 'Inspect concurrent snapshots, diagnose a lock cycle, compare query plans, and replay the write-ahead log after a simulated crash.',
  accentColor: '#176158',
  status: 'active',
  modules: [
    { id: 'db-versions', order: 1, title: 'MVCC & visibility', description: 'Pick a visible row version and see how old snapshots delay reclamation.', accentColor: '#176158' },
    { id: 'db-locking', order: 2, title: 'Locking & deadlocks', description: 'Grant compatible locks, trace waiting transactions, and resolve a cycle.', accentColor: '#7c3aed' },
    { id: 'db-planning', order: 3, title: 'Query planning', description: 'Compare access paths and physical joins using estimated costs.', accentColor: '#0e7490' },
    { id: 'db-durability', order: 4, title: 'WAL & crash recovery', description: 'Change the crash point and replay durable records from a checkpoint.', accentColor: '#a34725' },
  ],
  lessons: [...concurrencyLessons, ...planningLessons, ...recoveryLessons],
  graphEdges: [
    { from: 'db-mvcc', to: 'db-vacuum', label: 'pins old versions' },
    { from: 'db-mvcc', to: 'db-locks', label: 'coordinates updates' },
    { from: 'db-locks', to: 'db-deadlock', label: 'forms waits' },
    { from: 'db-scans', to: 'db-joins', label: 'estimates input work' },
    { from: 'db-mvcc', to: 'db-wal', label: 'persists commits' },
    { from: 'db-wal', to: 'db-recovery', label: 'supplies redo records' },
  ],
};
