import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Bookmark, Box, CheckCircle2, Clock, FlaskConical, Layers } from 'lucide-react';
import { ALL_TRACKS, getTrackBySlug } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';

export const CoursePage: React.FC = () => {
  const { trackSlug } = useParams<{ trackSlug?: string }>();
  const track = (trackSlug ? getTrackBySlug(trackSlug) : undefined) ?? ALL_TRACKS[0];

  const { progress } = useLearning();
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'saved' | 'incomplete'>('all');

  const totalLessons = track.lessons.length;
  const completedCount = track.lessons.filter((l) =>
    progress.completedLessons.includes(l.slug)
  ).length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const nextUnfinished =
    track.lessons.find((l) => !progress.completedLessons.includes(l.slug)) ?? track.lessons[0];

  const analytics = useMemo(() => {
    const totalExperiments = track.lessons.reduce((acc, l) => acc + l.experiments.length, 0);
    const verifiedExperiments = track.lessons.reduce(
      (acc, l) => acc + (progress.completedExperiments[l.slug]?.length ?? 0),
      0
    );

    let answered = 0;
    let correct = 0;
    for (const lesson of track.lessons) {
      const userAns = progress.quizAnswers[lesson.slug] ?? {};
      for (const q of lesson.quiz) {
        if (userAns[q.id] !== undefined) {
          answered += 1;
          if (userAns[q.id] === q.correctIndex) correct += 1;
        }
      }
    }
    const quizAccuracy = answered > 0 ? Math.round((correct / answered) * 100) : null;
    const savedCount = track.lessons.filter((l) => progress.bookmarks.includes(l.slug)).length;

    return { totalExperiments, verifiedExperiments, answered, quizAccuracy, savedCount };
  }, [track, progress.completedExperiments, progress.quizAnswers, progress.bookmarks]);

  const visibleModules =
    selectedModule === 'all'
      ? track.modules
      : track.modules.filter((m) => m.id === selectedModule);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      {/* Course Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div
              className="font-mono text-xs font-bold uppercase tracking-wider"
              style={{ color: track.accentColor }}
            >
              {track.category}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {track.title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {track.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {track.has3DExplorer && (
              <Link
                to={`/courses/${track.slug}/explore-3d`}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
              >
                <Box className="h-4 w-4" />
                3D PC Teardown
              </Link>
            )}
            <Link
              to={`/courses/${track.slug}/review`}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              <Layers className="h-4 w-4 text-[var(--accent-primary)]" />
              Flashcard Review
            </Link>
            <Link
              to={`/courses/${track.slug}/lessons/${nextUnfinished.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white shadow-xs hover:opacity-95"
            >
              {completedCount > 0 ? `Next: ${nextUnfinished.title.split(':')[0]}` : 'Start Lesson #01'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Mastery Analytics Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Concepts Mastered</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[var(--text-primary)]">
              {completedCount} / {totalLessons} ({pct}%)
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Lab Experiments</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {analytics.verifiedExperiments} / {analytics.totalExperiments}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Quiz Accuracy</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[var(--accent-primary)]">
              {analytics.quizAccuracy !== null ? `${analytics.quizAccuracy}%` : '—'}
              {analytics.answered > 0 && (
                <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                  ({analytics.answered} answered)
                </span>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
            <div className="text-[11px] font-medium text-[var(--text-muted)]">Saved Bookmarks</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-amber-600 dark:text-amber-400">
              {analytics.savedCount}
            </div>
          </div>
        </div>

        {/* Mastery Progress Bar */}
        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Module & Status Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedModule('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedModule === 'all'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All Modules ({track.modules.length})
            </button>
            {track.modules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModule(mod.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedModule === mod.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mod.order}. {mod.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-0.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'saved', label: `Saved (${analytics.savedCount})` },
                { id: 'incomplete', label: 'To Do' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modules & Lessons */}
      <div className="space-y-10">
        {visibleModules.every((mod) =>
          track.lessons.every((l) => {
            if (l.moduleId !== mod.id) return true;
            if (statusFilter === 'saved') return !progress.bookmarks.includes(l.slug);
            if (statusFilter === 'incomplete') return progress.completedLessons.includes(l.slug);
            return false;
          })
        ) && (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {statusFilter === 'saved'
                ? 'No saved concepts yet in this course.'
                : 'All concepts in this view are completed!'}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {statusFilter === 'saved'
                ? 'Click "Save" inside any lesson header to bookmark it here for quick review.'
                : 'Switch back to All to revisit any interactive lab.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSelectedModule('all');
              }}
              className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Show All Concepts
            </button>
          </div>
        )}

        {visibleModules.map((mod) => {
          const modLessons = track.lessons.filter((l) => {
            if (l.moduleId !== mod.id) return false;
            if (statusFilter === 'saved') return progress.bookmarks.includes(l.slug);
            if (statusFilter === 'incomplete') return !progress.completedLessons.includes(l.slug);
            return true;
          });
          if (modLessons.length === 0) return null;

          return (
            <section key={mod.id} className="space-y-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-extrabold text-white"
                  style={{ backgroundColor: mod.accentColor }}
                >
                  {mod.order}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">{mod.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">{mod.description}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {modLessons.map((lesson) => {
                  const isDone = progress.completedLessons.includes(lesson.slug);
                  const isBookmarked = progress.bookmarks.includes(lesson.slug);
                  const expDone = (progress.completedExperiments[lesson.slug] ?? []).length;

                  return (
                    <Link
                      key={lesson.id}
                      to={`/courses/${track.slug}/lessons/${lesson.slug}`}
                      className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                        isDone
                          ? 'border-emerald-500/40 bg-[var(--bg-surface)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                            {lesson.hardwareAnatomy ? 'COMPONENT' : 'CONCEPT'} #
                            {String(lesson.order).padStart(2, '0')}
                          </span>
                          <div className="flex items-center gap-2">
                            {lesson.hardwareAnatomy && (
                              <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                                3D
                              </span>
                            )}
                            {isBookmarked && (
                              <Bookmark className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                            )}
                            <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                              {lesson.difficulty}
                            </span>
                            {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                          </div>
                        </div>

                        <h3 className="mt-2.5 text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                          {lesson.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {lesson.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {lesson.estimatedMinutes}m
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                            {expDone}/{lesson.experiments.length} experiments
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)]">
                          Open Lab <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
