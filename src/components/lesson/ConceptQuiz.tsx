import React from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '@/types/course';
import { useLearning, type ConfidenceLevel } from '@/context/LearningContext';
import { InlineCodeText } from './InlineCodeText';

interface ConceptQuizProps {
  lessonSlug: string;
  questions: QuizQuestion[];
}

const CONFIDENCE_OPTIONS: Array<{ id: ConfidenceLevel; label: string }> = [
  { id: 'guessing', label: 'Guessing' },
  { id: 'unsure', label: 'Somewhat Sure' },
  { id: 'certain', label: 'Certain' },
];

export const ConceptQuiz: React.FC<ConceptQuizProps> = ({ lessonSlug, questions }) => {
  const {
    progress,
    recordQuizAnswer,
    recordQuizConfidence,
    resetLessonQuiz,
  } = useLearning();
  const answers = progress.quizAnswers[lessonSlug] ?? {};
  const confidences = progress.quizConfidence[lessonSlug] ?? {};
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const highConfidenceMisses = questions.filter(
    (q) =>
      answers[q.id] !== undefined &&
      answers[q.id] !== q.correctIndex &&
      confidences[q.id] === 'certain'
  ).length;

  return (
    <section
      id="concept-check"
      className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Concept Mastery Check
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Pick your confidence level, then test your intuition on real engineering trade-offs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 font-mono text-xs font-semibold text-[var(--text-primary)]">
            Score: {correctCount}/{questions.length}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => resetLessonQuiz(lessonSlug)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          )}
        </div>
      </div>

      {highConfidenceMisses > 0 && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-[var(--text-primary)]">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
          <span>
            <strong>Calibration Note:</strong> You marked &ldquo;Certain&rdquo; on{' '}
            {highConfidenceMisses} missed question{highConfidenceMisses > 1 ? 's' : ''}. This concept
            has been prioritized in your Spaced Repetition Review queue!
          </span>
        </div>
      )}

      <div className="mt-5 space-y-6">
        {questions.map((q, qIdx) => {
          const selected = answers[q.id];
          const hasAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;
          const conf = confidences[q.id];

          return (
            <div key={q.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  <span className="mr-2 font-mono text-xs text-[var(--accent-primary)]">
                    Q{qIdx + 1}.
                  </span>
                  <InlineCodeText text={q.prompt} />
                </p>

                <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-0.5">
                  {CONFIDENCE_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => recordQuizConfidence(lessonSlug, q.id, c.id)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold cursor-pointer transition-colors ${
                        conf === c.id
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  const isThisCorrect = q.correctIndex === optIdx;

                  let style =
                    'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]';
                  if (hasAnswered) {
                    if (isThisCorrect) {
                      style = 'border-emerald-500/60 bg-emerald-500/10 text-[var(--text-primary)]';
                    } else if (isThisSelected && !isThisCorrect) {
                      style = 'border-rose-500/60 bg-rose-500/10 text-[var(--text-primary)]';
                    } else {
                      style = 'border-[var(--border-subtle)] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        recordQuizAnswer(lessonSlug, q.id, optIdx, optIdx === q.correctIndex)
                      }
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-all cursor-pointer ${style}`}
                    >
                      <span>
                        <InlineCodeText text={opt} />
                      </span>
                      {hasAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      )}
                      {hasAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-[var(--text-secondary)]'
                      : 'border-amber-500/30 bg-amber-500/5 text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="font-bold text-[var(--text-primary)]">
                    {isCorrect ? 'Spot on: ' : 'Why: '}
                  </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
