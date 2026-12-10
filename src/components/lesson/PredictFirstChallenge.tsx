import React from 'react';
import { Brain, CheckCircle2, Sparkles, HelpCircle } from 'lucide-react';
import type { PredictPrompt } from '@/types/course';
import { useLearning } from '@/context/LearningContext';
import { InlineCodeText } from './InlineCodeText';

interface PredictFirstChallengeProps {
  lessonSlug: string;
  predict: PredictPrompt;
}

export const PredictFirstChallenge: React.FC<PredictFirstChallengeProps> = ({
  lessonSlug,
  predict,
}) => {
  const { progress, recordPrediction } = useLearning();
  const chosen = progress.predictAnswers[lessonSlug];
  const hasPredicted = chosen !== undefined;
  const isRight = chosen === predict.correctIndex;

  return (
    <section
      id="predict-first"
      className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/[0.05] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
          <Brain className="h-3.5 w-3.5" />
          Step 2 · Predict Before You Run
        </div>
        <span className="font-mono text-[10px] text-[var(--text-muted)]">
          Prime your intuition before simulating
        </span>
      </div>

      <p className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
        <InlineCodeText text={predict.question} />
      </p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {predict.options.map((opt, idx) => {
          const isSelected = chosen === idx;
          const isCorrectOpt = idx === predict.correctIndex;

          let cls =
            'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-violet-500/60 text-[var(--text-primary)]';
          if (hasPredicted) {
            if (isCorrectOpt) {
              cls = 'border-emerald-500/60 bg-emerald-500/10 text-[var(--text-primary)]';
            } else if (isSelected) {
              cls = 'border-amber-500/60 bg-amber-500/10 text-[var(--text-primary)]';
            } else {
              cls = 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-60';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => recordPrediction(lessonSlug, idx)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${cls}`}
            >
              <span>
                <InlineCodeText text={opt} />
              </span>
              {hasPredicted && isCorrectOpt && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              )}
              {hasPredicted && isSelected && !isCorrectOpt && (
                <HelpCircle className="h-4 w-4 shrink-0 text-amber-500" />
              )}
            </button>
          );
        })}
      </div>

      {hasPredicted && (
        <div
          className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
            isRight
              ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--text-secondary)]'
              : 'border-amber-500/30 bg-amber-500/10 text-[var(--text-secondary)]'
          }`}
        >
          <span className="inline-flex items-center gap-1 font-bold text-[var(--text-primary)] mr-1">
            <Sparkles className="h-3.5 w-3.5 text-violet-500" />
            {isRight ? 'Great intuition!' : 'Surprising, right?'}
          </span>
          <InlineCodeText text={predict.reveal} />
        </div>
      )}
    </section>
  );
};
