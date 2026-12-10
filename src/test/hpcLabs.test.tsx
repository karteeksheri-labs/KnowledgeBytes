import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider } from '@/context/LearningContext';
import { activities, type HpcLabId } from '@/data/hpc/activities';
import { hpcTrack } from '@/data/hpcTrack';
import HpcLab from '@/simulators/hpc/HpcLab';

describe('HPC lab controls', () => {
  it.each(hpcTrack.lessons)('runs all guided configurations in $title', (lesson) => {
    const activity = activities[lesson.simulatorId as HpcLabId];
    render(<LearningProvider><HpcLab lesson={lesson} /></LearningProvider>);
    const options = within(screen.getByRole('group', { name: 'Lab scenario' }));
    for (const scenario of activity.scenarios) {
      fireEvent.click(options.getByRole('button', { name: scenario.label }));
      const control = screen.getByRole('slider');
      fireEvent.change(control, { target: { value: String(scenario.target) } });
      expect(control).toHaveValue(String(scenario.target));
      expect(screen.getByRole('img')).toHaveAccessibleName();
    }
    expect(screen.getByText(/3\/3 completed/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('slider')).toHaveValue(String(activity.initial));
    expect(options.getByRole('button', { name: activity.scenarios[0].label })).toHaveAttribute('aria-pressed', 'true');
  });
});
