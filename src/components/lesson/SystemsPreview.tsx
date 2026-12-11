import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { osActivities } from '@/data/operatingSystems/activities';
import { inferenceActivities } from '@/data/inference/activities';
import { schedule } from '@/simulators/systems/osFrames';
import { pages } from '@/simulators/systems/inferenceFrames';

import { databaseActivities } from '@/data/database/activities';
import { mvcc } from '@/simulators/database/frames';

export type PreviewCourse = keyof typeof previews;

const previews = {
  'operating-systems': {
    title: 'Who gets the next CPU tick?', instruction: 'Three jobs arrive together. Change the policy and compare the first four ticks of CPU time.',
    lesson: 'os-schedule', activity: osActivities['os-schedule'], frame: schedule, value: 4,
    metric: ['Next on CPU', 'CPU next'],
    source: 'Operating Systems: Three Easy Pieces', href: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
  },
  'distributed-ai-infra': {
    title: 'Where do ten tokens fit?', instruction: 'Ten cached positions can occupy scattered physical pages. Change the page size and look for empty slots in the last block.',
    lesson: 'ai-pages', activity: inferenceActivities['ai-pages'], frame: pages, value: 10,
    metric: ['Unused slots', 'Tail waste'],
    source: 'The PagedAttention paper', href: 'https://arxiv.org/abs/2309.06180',
  },
  'database-internals': {
    title: 'Which balance does the reader see?', instruction: 'The writer changes a balance from 100 to 120. Switch isolation levels or abort the writer to see what the next read returns.',
    lesson: 'db-mvcc', activity: databaseActivities['db-mvcc'], frame: mvcc, value: 4,
    metric: ['Reader sees', 'Reader sees'],
    source: 'PostgreSQL concurrency control', href: 'https://www.postgresql.org/docs/current/mvcc-intro.html',
  },
};

export default function SystemsPreview({ course, compact = false }: { course: PreviewCourse; compact?: boolean }) {
  const [scenario, setScenario] = useState(0);
  const preview = previews[course];
  const frame = preview.frame(scenario, preview.value);
  return <div className={compact ? 'space-y-4 bg-lab-grid p-5' : 'grid h-full items-center gap-5 rounded-2xl border border-[var(--border-subtle)] bg-lab-grid p-5 sm:p-6 md:grid-cols-[0.9fr_1.35fr]'}>
    <div className="space-y-2">
      <h2 className={compact ? 'text-sm font-bold' : 'font-editorial text-3xl'}>{preview.title}</h2>
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{preview.instruction}</p>
      {!compact && <a href={preview.href} className="text-xs font-semibold underline text-[var(--text-secondary)]">{preview.source}</a>}
    </div>
    <div className="min-w-0 space-y-3">
      <div role="group" aria-label="Preview scenarios" className="flex flex-wrap gap-1.5">
        {preview.activity.scenarios.map((option, i) => <button key={option.label} type="button" aria-pressed={i === scenario} onClick={() => setScenario(i)}
          className={`cursor-pointer rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold ${scenario === i ? 'bg-slate-700 text-white' : 'bg-[var(--bg-surface)]'}`}>{option.label}</button>)}
      </div>
      {frame.picture}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[var(--text-secondary)]">{preview.metric[0]} · {frame.metrics[preview.metric[1]]}</span>
        <Link to={`/courses/${course}/lessons/${preview.lesson}`} className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)]">Open this lab <ArrowRight size={13} /></Link>
      </div>
    </div>
  </div>;
}
