import type { ConceptLesson } from '@/types/course';
import { osActivities } from '@/data/operatingSystems/activities';
import { inferenceActivities } from '@/data/inference/activities';
import { VisualLab } from '@/components/lab/VisualLab';
import { systemFrames } from './frames';

const activities = { ...osActivities, ...inferenceActivities };
const playbacks = new Set([
  'os-syscall', 'os-process', 'os-schedule', 'os-lock', 'os-deadlock', 'os-replace', 'os-journal', 'os-pipe', 'os-workload',
  'ai-tokens', 'ai-batch', 'ai-serve',
]);

export default function SystemsLab({ lesson }: { lesson: ConceptLesson }) {
  const id = lesson.simulatorId as keyof typeof activities;
  return <VisualLab lesson={lesson} activity={activities[id]} buildFrame={systemFrames[id]} timed={playbacks.has(id)} />;
}
