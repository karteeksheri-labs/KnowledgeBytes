import { useCallback, useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { activities, type HpcLabId } from '@/data/hpc/activities';
import { type FrameBuilder } from './diagram';
import { cluster, queue, scaling, locality, simd, gpu } from './nodeFrames';
import { threads, mpi, halo } from './communicationFrames';
import { checkpoint, heat, roofline } from './performanceFrames';

const frames: Record<HpcLabId, FrameBuilder> = {
  'hpc-cluster': cluster, 'hpc-queue': queue, 'hpc-scaling': scaling,
  'hpc-locality': locality, 'hpc-simd': simd, 'hpc-gpu': gpu,
  'hpc-threads': threads, 'hpc-mpi': mpi, 'hpc-halo': halo,
  'hpc-roofline': roofline, 'hpc-checkpoint': checkpoint, 'hpc-heat': heat,
};

export default function HpcLab({ lesson }: { lesson: ConceptLesson }) {
  const id = lesson.simulatorId as HpcLabId;
  const activity = activities[id];
  const { completeExperiment } = useLearning();
  const [scenario, setScenario] = useState(0);
  const [value, setValue] = useState(activity.initial);
  const [playing, setPlaying] = useState(false);
  const timed = ['hpc-queue', 'hpc-mpi', 'hpc-heat', 'hpc-locality'].includes(id);
  const maximum = id === 'hpc-mpi' && scenario < 2 ? 3 : activity.max;
  const update = useCallback((s: number, n: number) => {
    const limit = id === 'hpc-mpi' && s < 2 ? 3 : activity.max;
    const next = Math.max(activity.min, Math.min(limit, n));
    setScenario(s);
    setValue(next);
    if (activity.scenarios[s].target === next) completeExperiment(lesson.slug, lesson.experiments[s].id);
  }, [activity, completeExperiment, id, lesson]);
  useEffect(() => {
    if (!playing) return;
    if (value >= maximum) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => update(scenario, value + 1), 650);
    return () => window.clearTimeout(timer);
  }, [playing, value, maximum, scenario, update]);

  const frame = frames[id](scenario, value);
  const buttonStyle = 'grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] cursor-pointer disabled:opacity-30';
  return <LabShell lessonSlug={lesson.slug} title={activity.title} subtitle={lesson.subtitle}
    experiments={lesson.experiments} telemetry={Object.entries(frame.metrics).map(([label, v]) => ({ label, value: v }))}
    isRunning={playing}
    onToggleRun={timed ? () => {
      if (!playing && value === maximum) update(scenario, activity.min);
      setPlaying(!playing);
    } : undefined}
    onReset={() => {setPlaying(false); setScenario(0); setValue(activity.initial);}}>
    <div className="space-y-4">
      <div role="group" aria-label="Lab scenario" className="flex flex-wrap gap-1.5">
        {activity.scenarios.map((s, i) => <button key={s.label} type="button" aria-pressed={scenario === i}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${scenario === i ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'}`}
          onClick={() => update(i, value)}>{s.label}</button>)}
      </div>
      <figure className="space-y-2">
        {frame.picture}
        <figcaption className="text-xs leading-relaxed text-[var(--text-secondary)]">{frame.caption}</figcaption>
      </figure>
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <label className="flex items-center justify-between gap-3 text-xs font-bold" htmlFor={id+'-value'}>
          {activity.control}<output className="font-mono text-cyan-700 dark:text-cyan-300">{value}</output>
        </label>
        <div className="mt-2 flex items-center gap-3">
          <button className={buttonStyle} type="button" aria-label={'Decrease '+activity.control} disabled={value===activity.min} onClick={() => update(scenario,value-1)}><Minus size={14}/></button>
          <input id={id+'-value'} type="range" className="min-w-0 flex-1 accent-cyan-700" min={activity.min} max={maximum} value={value} onChange={e=>update(scenario,Number(e.target.value))}/>
          <button className={buttonStyle} type="button" aria-label={'Increase '+activity.control} disabled={value===maximum} onClick={() => update(scenario,value+1)}><Plus size={14}/></button>
        </div>
      </div>
    </div>
  </LabShell>;
}
