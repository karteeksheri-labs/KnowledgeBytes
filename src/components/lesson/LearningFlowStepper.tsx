import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface LearningFlowStepperProps {
  hasAnalogy: boolean;
  hasPredict: boolean;
  predicted: boolean;
  experimentsDone: number;
  experimentsTotal: number;
  hasNote: boolean;
  quizCorrect: number;
  quizTotal: number;
}

export const LearningFlowStepper: React.FC<LearningFlowStepperProps> = ({
  hasAnalogy,
  hasPredict,
  predicted,
  experimentsDone,
  experimentsTotal,
  hasNote,
  quizCorrect,
  quizTotal,
}) => {
  const steps = [
    ...(hasAnalogy
      ? [{ label: '1. Analogy', href: '#everyday-analogy', done: true }]
      : [{ label: '1. Mental Model', href: '#mental-model', done: true }]),
    ...(hasPredict ? [{ label: '2. Predict', href: '#predict-first', done: predicted }] : []),
    {
      label: `${hasPredict ? '3' : '2'}. Visualize (${experimentsDone}/${experimentsTotal})`,
      href: '#interactive-lab',
      done: experimentsTotal > 0 && experimentsDone >= experimentsTotal,
    },
    {
      label: `${hasPredict ? '4' : '3'}. Explain`,
      href: '#personal-notes',
      done: hasNote,
    },
    {
      label: `${hasPredict ? '5' : '4'}. Mastery Check (${quizCorrect}/${quizTotal})`,
      href: '#concept-check',
      done: quizTotal > 0 && quizCorrect === quizTotal,
    },
  ];

  return (
    <nav
      aria-label="5-phase learning loop"
      className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2"
    >
      {steps.map((s) => (
        <a
          key={s.label}
          href={s.href}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            s.done
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {s.done && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
          <span>{s.label}</span>
        </a>
      ))}
    </nav>
  );
};
