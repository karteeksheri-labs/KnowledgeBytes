import { ink } from '../hpc/diagram';
import type { FrameBuilder } from '../hpc/diagram';
import { Lanes } from '../systems/visuals';

const examples = [
  {
    name: 'Dirty read',
    weaker: 'RU model',
    stronger: 'Read commit.',
    operations: ['Begin', 'Write 120', 'Read', 'Rollback', 'Read again'],
    weak: ['—', '—', '120', '120¹', '100'],
    strong: ['—', '—', '100', '100', '100'],
    revealsAt: 4,
    explanation: 'In the generic read-uncommitted model the reader sees 120 before it commits, then the writer rolls back. PostgreSQL treats Read Uncommitted as Read Committed, which reads 100 here.',
  },
  {
    name: 'Nonrepeatable read',
    weaker: 'Read commit.',
    stronger: 'Repeat. read',
    operations: ['Begin', 'Read', 'Write 120', 'Commit', 'Read again'],
    weak: ['—', '100', '100', '100', '120'],
    strong: ['—', '100', '100', '100', '100'],
    revealsAt: 5,
    explanation: 'The same row reads 100 and then 120 with a fresh snapshot for each statement. PostgreSQL Repeatable Read keeps the original snapshot and returns 100 again.',
  },
  {
    name: 'Phantom read',
    weaker: 'Read commit.',
    stronger: 'Repeat. read',
    operations: ['Begin', 'Query', 'Insert C', 'Commit', 'Query again'],
    weak: ['—', 'A, B', 'A, B', 'A, B', 'A, B, C'],
    strong: ['—', 'A, B', 'A, B', 'A, B', 'A, B'],
    revealsAt: 5,
    explanation: 'The predicate stays the same. Because C also matches and commits between statements, it appears only in the second Read Committed result. PostgreSQL Repeatable Read keeps the original matching set.',
  },
  {
    name: 'Write skew',
    weaker: 'Repeat. read',
    stronger: 'Serializable',
    operations: ['Both read', 'A goes off', 'B goes off', 'A commits', 'B finishes'],
    weak: ['2 on', '2 on', '2 on', '1 on', '0 on'],
    strong: ['2 on', '2 on', '2 on', '1 on', '1 on'],
    revealsAt: 5,
    explanation: 'Two doctors each see two staff on call and switch off their own row. Snapshot isolation allows these disjoint writes to commit in this schedule. Serializable isolation rejects one transaction to preserve an outcome consistent with serial execution.',
  },
];

export const isolation: FrameBuilder = (scenario, step) => {
  const example = examples[scenario];
  const shown = (values: string[]) => values[step-1]?.replace('¹', '') ?? '—';
  const summary = step < example.revealsAt ? 'In progress' : scenario === 3 ? 'One aborts' : 'Anomaly shown';
  const cellValues = (values: string[], color: string) => values.map((text, index) => ({
    text,
    color: text === '—' ? undefined : index === example.revealsAt-1 && values === example.weak ? ink.amber : color,
  }));
  return {
    picture: <Lanes title={example.name + ' · same schedule, two isolation levels'} cursor={step} rows={[
      { name: 'Event', cells: example.operations.map(text => ({ text, color: ink.violet })) },
      { name: example.weaker, cells: cellValues(example.weak, ink.cyan) },
      { name: example.stronger, cells: cellValues(example.strong, ink.teal) },
    ]} footer={scenario === 3 ? 'Values count committed doctors still on call.' : scenario === 0 ? '¹ Last observed value. The rollback did not commit 120.' : 'Each row retains its last observed query result.'} />,
    metrics: { [example.weaker]: shown(example.weak), [example.stronger]: shown(example.strong), Event: example.operations[step-1] ?? 'Ready', Outcome: summary },
    caption: example.explanation,
  };
};
