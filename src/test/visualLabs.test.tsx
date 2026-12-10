import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider } from '@/context/LearningContext';
import { activities as hpcActivities } from '@/data/hpc/activities';
import { hpcTrack } from '@/data/hpcTrack';
import { osActivities } from '@/data/operatingSystems/activities';
import { inferenceActivities } from '@/data/inference/activities';
import { operatingSystemsTrack } from '@/data/operatingSystemsTrack';
import { inferenceTrack } from '@/data/inferenceTrack';
import { SimulatorRenderer } from '@/simulators/SimulatorRegistry';

import { databaseActivities } from '@/data/database/activities';
import { databaseTrack } from '@/data/databaseTrack';

const activities = { ...hpcActivities, ...osActivities, ...inferenceActivities, ...databaseActivities };
const lessons = [...hpcTrack.lessons, ...operatingSystemsTrack.lessons, ...inferenceTrack.lessons, ...databaseTrack.lessons];

describe('Guided visual lab controls', () => {
  it.each(lessons)('runs all guided configurations in $title', async (lesson) => {
    const activity = activities[lesson.simulatorId as keyof typeof activities];
    render(<LearningProvider><SimulatorRenderer lesson={lesson} /></LearningProvider>);
    const options = within(await screen.findByRole('group', { name: 'Lab scenario' }));
    for (const scenario of activity.scenarios) {
      fireEvent.click(options.getByRole('button', { name: scenario.label }));
      const control = screen.getByRole('slider');
      fireEvent.change(control, { target: { value: String(scenario.target) } });
      expect(control).toHaveValue(String(scenario.target));
      expect(screen.getByRole('img')).toHaveAccessibleName();
    }
    const count = activity.scenarios.length;
    expect(screen.getByText(new RegExp(count + '/' + count + ' completed'))).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('slider')).toHaveValue(String(activity.initial));
    expect(options.getByRole('button', { name: activity.scenarios[0].label })).toHaveAttribute('aria-pressed', 'true');
  });
});
