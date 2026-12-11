import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Box,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ClusterPreview } from '@/components/hpc/ClusterPreview';
import { CourseGlossary } from '@/components/lesson/CourseGlossary';
import { AiUniversePreview } from '@/components/ai/AiUniversePreview';
import { AiTerminologyAtlas } from '@/components/ai/AiTerminologyAtlas';
import { ALL_TRACKS, getTrackBySlug } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';
import {
  getMemoryStrength,
  getRecommendedNextLesson,
  isCardDue,
} from '@/utils/spacedRepetition';

const SystemsPreview = lazy(() => import('@/components/lesson/SystemsPreview'));
const SystemDesignPreview = lazy(() => import('@/components/lesson/SystemDesignPreview'));

export const CoursePage: React.FC = () => {
  const { trackSlug } = useParams<{ trackSlug?: string }>();
  const track = (trackSlug ? getTrackBySlug(trackSlug) : undefined) ?? ALL_TRACKS[0];

  const { progress, getEffectiveDepth, setTrackLearningDepth } = useLearning();
  const effectiveDepth = getEffectiveDepth(track.slug, track.defaultDepth);
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'saved' | 'incomplete'>('all');

  useEffect(() => {
    setSelectedModule('all');
    setStatusFilter('all');
  }, [track.id]);

  const totalLessons = track.lessons.length;
  const completedCount = track.lessons.filter((l) =>
    progress.completedLessons.includes(l.slug)
  ).length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const recommendedLesson = useMemo(
    () => getRecommendedNextLesson(track, progress.completedLessons, progress.srsCards),
    [track, progress.completedLessons, progress.srsCards]
  );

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

  const ringCircumference = 2 * Math.PI * 26;
  const ringOffset = ringCircumference * (1 - pct / 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      {/* Course Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0 hidden sm:block">
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="var(--bg-elevated)"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke={track.accentColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 32 32)"
              />
              <text
                x="32"
                y="36"
                textAnchor="middle"
                className="fill-[var(--text-primary)] font-mono text-xs font-extrabold"
              >
                {pct}%
              </text>
            </svg>

            <div className="space-y-2">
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
          </div>

          <div className="flex flex-wrap gap-2.5 items-center">
            {track.has3DExplorer && (
              <Link
                to={`/courses/${track.slug}/explore-3d`}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
              >
                <Box className="h-4 w-4" />
                {track.explorer3DLabel ?? '3D PC Teardown'}
              </Link>
            )}
            <Link
              to={`/courses/${track.slug}/review`}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              <Layers className="h-4 w-4 text-[var(--accent-primary)]" />
              SM-2 Review
            </Link>
            <Link
              to={`/courses/${track.slug}/lessons/${recommendedLesson.slug}`}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-xs hover:opacity-95"
              style={{ backgroundColor: track.accentColor }}
            >
              {completedCount > 0
                ? `Next: ${recommendedLesson.title.split(':')[0]}`
                : 'Start Lesson #01'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {track.id === 'high-performance-computing' && (
          <div className="mt-6 grid items-center gap-5 rounded-xl border border-[var(--border-subtle)] bg-lab-grid p-4 sm:p-5 md:grid-cols-[1fr_1.45fr]">
            <div className="space-y-3">
              <h2 className="font-editorial text-3xl text-[var(--text-primary)]">From a core to a cluster</h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">Each node in this cluster has four cores and its own memory. Change the allocation to see which cores your job can use.</p>
              <p className="text-xs text-[var(--text-secondary)]">Course references · <a className="font-semibold underline" href="https://hpc.llnl.gov/documentation/tutorials/introduction-parallel-computing-tutorial">LLNL parallel computing</a> · <a className="font-semibold underline" href="https://docs.nersc.gov/tools/performance/roofline/">NERSC Roofline</a></p>
            </div>
            <ClusterPreview />
          </div>
        )}

        {(track.id === 'operating-systems' || track.id === 'distributed-ai-infra' || track.id === 'database-internals') && (
          <Suspense fallback={<p className="mt-4 text-sm">Loading interactive preview…</p>}>
            <SystemsPreview key={track.id} course={track.id}/>
          </Suspense>
        )}

        {track.id === 'system-design' && (
          <Suspense fallback={<p className="mt-4 text-sm">Loading interactive architecture preview…</p>}>
            <SystemDesignPreview />
          </Suspense>
        )}

        {track.id === 'artificial-intelligence' && <AiUniversePreview />}

        {/* ZPD Recommended Next Banner + Learning Depth Toggle */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-500/25 bg-violet-500/[0.05] px-4 py-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Compass className="h-4 w-4 shrink-0 text-violet-500" />
            <span>
              <strong className="text-[var(--text-primary)]">Recommended Next (ZPD):</strong>{' '}
              <Link
                to={`/courses/${track.slug}/lessons/${recommendedLesson.slug}`}
                className="font-bold text-violet-600 dark:text-violet-400 hover:underline"
              >
                #{String(recommendedLesson.order).padStart(2, '0')} {recommendedLesson.title}
              </Link>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">Mode:</span>
            <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {(
                [
                  { id: 'beginner', label: track.id === 'artificial-intelligence' ? '🌱 Everyone (Intuition First)' : 'Intuition First' },
                  { id: 'full', label: track.id === 'artificial-intelligence' ? '🔬 Go Deeper (Full Math & Code)' : 'Full Depth' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setTrackLearningDepth(d.id, track.slug)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    effectiveDepth === d.id
                      ? 'bg-violet-600 text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {track.id === 'artificial-intelligence' && (
          <div className="mt-4">
            <AiTerminologyAtlas />
          </div>
        )}

        {track.lessons.some(lesson => lesson.glossary) && <div className="mt-4"><CourseGlossary key={track.id} track={track}/></div>}

        {/* Mastery Analytics Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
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
                  const srsCard = progress.srsCards[lesson.slug];
                  const strength = getMemoryStrength(srsCard);
                  const due = isCardDue(srsCard);
                  const isRecommended = recommendedLesson.slug === lesson.slug;

                  return (
                    <Link
                      key={lesson.id}
                      to={`/courses/${track.slug}/lessons/${lesson.slug}`}
                      className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                        isDone
                          ? 'border-emerald-500/40 bg-[var(--bg-surface)]'
                          : isRecommended
                          ? 'border-violet-500/60 bg-[var(--bg-surface)] ring-1 ring-violet-500/20'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                              {lesson.hardwareAnatomy ? 'COMPONENT' : 'LAB'} #
                              {String(lesson.order).padStart(2, '0')}
                            </span>
                            {isRecommended && !isDone && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-600 dark:text-violet-300">
                                <Sparkles className="h-2.5 w-2.5" /> NEXT
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {lesson.complexity && (
                              <span className="rounded bg-violet-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet-600 dark:text-violet-300">
                                {lesson.complexity.timeAvg.split(' ')[0]}
                              </span>
                            )}
                            {lesson.architectureProfile && (
                              <span className="rounded bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-600 dark:text-blue-300">
                                {lesson.architectureProfile.readLatency.split(' ')[0]}
                              </span>
                            )}
                            {lesson.hardwareAnatomy && (
                              <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                                3D
                              </span>
                            )}
                            {srsCard && (
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                  due
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                {due ? 'DUE' : `${strength}%`}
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
