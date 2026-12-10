import { activity } from '../labActivity';

export const databaseActivities = {
  'db-mvcc': activity('Row versions and reader snapshots', 'Transaction step', 0, 5, 1, [
    ['Read committed', 4, 'After the writer commits, a new statement sees the new value.'],
    ['Repeatable read', 4, 'The original snapshot still sees the old value after commit.'],
    ['Writer aborts', 5, 'The aborted version never becomes visible to the reader.'],
  ]),
  'db-vacuum': activity('Version retention and reclamation', 'Committed updates', 1, 8, 3, [
    ['No reader', 6, 'Vacuum can reclaim every superseded version.'],
    ['Old snapshot', 6, 'The old reader pins the reclamation horizon.'],
    ['Reader exits', 6, 'The horizon advances and superseded versions become reclaimable.'],
  ]),
  'db-locks': activity('Row lock compatibility', 'Schedule step', 0, 5, 2, [
    ['Share + share', 3, 'Both transactions hold compatible shared row locks.'],
    ['Update + share', 3, 'The shared request waits behind the update lock.'],
    ['Update + update', 4, 'The waiting writer acquires the row lock when A commits.'],
  ]),
  'db-deadlock': activity('Transaction wait-for graph', 'Schedule step', 0, 5, 2, [
    ['Opposite order', 4, 'A waits for B and B waits for A. The wait-for graph contains a cycle.'],
    ['Common order', 4, 'B can wait for A without forming a cycle.'],
    ['Abort a victim', 5, 'Rolling B back releases its lock so A can acquire both rows.'],
  ]),
  'db-scans': activity('Sequential scan versus index scan', 'Estimated match percent', 1, 100, 8, [
    ['Selective lookup', 2, 'The index avoids most heap work when very few rows qualify.'],
    ['Broad filter', 75, 'The sequential scan costs less than scattered reads.'],
    ['Clustered heap', 75, 'Locality reduces the modeled cost of fetching matching rows.'],
  ]),
  'db-joins': activity('Join plan comparison', 'Estimated outer rows', 1, 100, 12, [
    ['Warm lookup index', 4, 'A small outer input needs only a few inexpensive index probes.'],
    ['Cold lookup index', 45, 'Random probes cost more than building and probing a hash table.'],
    ['Sorted inputs', 45, 'On presorted inputs the merge variant walks both streams once.'],
  ]),
  'db-wal': activity('WAL durability and crash points', 'Crash after step', 0, 5, 2, [
    ['Acknowledged commit', 4, 'Stable WAL can restore the committed update even before the data page is written.'],
    ['Buffered commit', 3, 'A commit queued in memory can disappear before a log flush.'],
    ['Already on disk', 5, 'The data page already includes the logged change, so redo can skip it.'],
  ]),
  'db-recovery': activity('Capstone · Redo from a checkpoint', 'Records scanned', 0, 5, 1, [
    ['No page flush', 5, 'Both committed updates are redone from the durable log.'],
    ['Page A persisted', 5, 'The page LSN lets recovery skip A while it redoes B.'],
    ['No second commit', 5, 'Recovery restores A and excludes the uncommitted change to B.'],
  ]),
};
export type DatabaseLabId = keyof typeof databaseActivities;
