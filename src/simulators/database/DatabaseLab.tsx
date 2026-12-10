import type { ConceptLesson } from '@/types/course';
import { databaseActivities, type DatabaseLabId } from '@/data/database/activities';
import { VisualLab } from '@/components/lab/VisualLab';
import type { FrameBuilder } from '../hpc/diagram';
import { deadlock, joins, locks, mvcc, recovery, scans, vacuum, wal } from './frames';

import { btree } from './indexFrames';
import { buffer } from './bufferFrames';
import { isolation } from './isolationFrames';

const frames: Record<DatabaseLabId, FrameBuilder> = {
  'db-mvcc': mvcc,
  'db-vacuum': vacuum,
  'db-locks': locks,
  'db-deadlock': deadlock,
  'db-scans': scans,
  'db-joins': joins,
  'db-wal': wal,
  'db-recovery': recovery,
  'db-btree': btree,
  'db-buffers': buffer,
  'db-isolation': isolation,
};

export default function DatabaseLab({ lesson }: { lesson: ConceptLesson }) {
  const id = lesson.simulatorId as DatabaseLabId;
  return <VisualLab lesson={lesson} activity={databaseActivities[id]} buildFrame={frames[id]}
    timed={id !== 'db-scans' && id !== 'db-joins'} />;
}
