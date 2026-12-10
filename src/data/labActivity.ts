export interface LabActivity {
  title: string;
  control: string;
  min: number;
  max: number;
  initial: number;
  scenarios: { label: string; target: number; observation: string }[];
}

export function activity(
  title: string, control: string, min: number, max: number, initial: number,
  scenarios: [label: string, target: number, observation: string][],
): LabActivity {
  return { title, control, min, max, initial, scenarios: scenarios.map(([label, target, observation]) => ({ label, target, observation })) };
}
