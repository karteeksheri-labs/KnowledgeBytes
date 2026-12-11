import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Info,
  Lightbulb,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { ALL_TRACKS, getModuleForTrack, getTrackBySlug } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';
import { SimulatorRenderer } from '@/simulators/SimulatorRegistry';
import { ConceptQuiz } from '@/components/lesson/ConceptQuiz';
import { InlineCodeText } from '@/components/lesson/InlineCodeText';
import { CodeBlueprint } from '@/components/lesson/CodeBlueprint';
import { LessonNotes } from '@/components/lesson/LessonNotes';
import { EverydayAnalogyCard } from '@/components/lesson/EverydayAnalogyCard';
import { PredictFirstChallenge } from '@/components/lesson/PredictFirstChallenge';
import { ComplexityCard } from '@/components/lesson/ComplexityCard';
import { ArchitectureProfileCard } from '@/components/lesson/ArchitectureProfileCard';
import { InterviewBlueprintCard } from '@/components/lesson/InterviewBlueprintCard';
import { LearningFlowStepper } from '@/components/lesson/LearningFlowStepper';
import { VisualTechniqueAtlas } from '@/components/hpc/VisualTechniqueAtlas';

const Hardware3DStage = lazy(() =>
  import('@/components/hardware3d/Hardware3DStage').then((m) => ({ default: m.Hardware3DStage }))
);

export const LessonPage: React.FC = () => {
  const { trackSlug, slug } = useParams<{ trackSlug?: string; slug?: string }>();
  const navigate = useNavigate();
  const {
    progress,
    toggleLessonComplete,
    toggleBookmark,
    setLastVisited,
    completeExperiment,
    getEffectiveDepth,
    setTrackLearningDepth,
  } = useLearning();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [showDeepSectionsInBeginner, setShowDeepSectionsInBeginner] = useState(false);

  const track = (trackSlug ? getTrackBySlug(trackSlug) : undefined) ?? ALL_TRACKS[0];
  const lesson = slug ? track.lessons.find((l) => l.slug === slug) : track.lessons[0];

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug, track.slug]);

  useEffect(() => {
    if (lesson) {
      setLastVisited(lesson.slug, track.slug);
      setShowDeepSectionsInBeginner(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [lesson, track.slug, setLastVisited]);

  const currentIdx = lesson ? track.lessons.findIndex((l) => l.slug === lesson.slug) : -1;
  const prevLesson = currentIdx > 0 ? track.lessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < track.lessons.length - 1
      ? track.lessons[currentIdx + 1]
      : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && prevLesson && !e.metaKey && !e.ctrlKey) {
        navigate(`/courses/${track.slug}/lessons/${prevLesson.slug}`);
      } else if (e.key === 'ArrowRight' && nextLesson && !e.metaKey && !e.ctrlKey) {
        navigate(`/courses/${track.slug}/lessons/${nextLesson.slug}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prevLesson, nextLesson, navigate, track.slug]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Lesson not found</h1>
        <Link
          to={`/courses/${track.slug}`}
          className="text-sm font-semibold text-[var(--accent-primary)]"
        >
          ← Back to {track.shortTitle} Roadmap
        </Link>
      </div>
    );
  }

  const mod = getModuleForTrack(track, lesson.moduleId);
  const isCompleted = progress.completedLessons.includes(lesson.slug);
  const isBookmarked = progress.bookmarks.includes(lesson.slug);
  const isBeginnerMode = getEffectiveDepth(track.slug, track.defaultDepth) === 'beginner';
  const showFullDetails = !isBeginnerMode || showDeepSectionsInBeginner;

  const experimentsDone = (progress.completedExperiments[lesson.slug] ?? []).length;
  const quizAnswers = progress.quizAnswers[lesson.slug] ?? {};
  const quizCorrect = lesson.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
  const hasNote = (progress.notes[lesson.slug] ?? '').trim().length > 0;
  const predicted = progress.predictAnswers[lesson.slug] !== undefined;

  const renderSyllabusList = () => (
    <div className="space-y-5">
      {track.modules.map((m) => {
        const items = track.lessons.filter((l) => l.moduleId === m.id);
        return (
          <div key={m.id} className="space-y-1.5">
            <div className="px-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {m.order}. {m.title}
            </div>
            {items.map((item) => {
              const active = item.slug === lesson.slug;
              const done = progress.completedLessons.includes(item.slug);
              return (
                <Link
                  key={item.id}
                  to={`/courses/${track.slug}/lessons/${item.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary-soft)] font-bold text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="truncate">
                    {String(item.order).padStart(2, '0')}. {item.title.replace('Case Study: ', '')}
                  </span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Sticky Reading Progress Bar */}
      <div
        className="fixed top-14 left-0 right-0 z-30 h-0.5 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-violet-500 via-blue-500 to-emerald-500 transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="kb-shell">
        {/* Mobile Syllabus Toggle */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            Syllabus ({lesson.order}/{track.lessons.length})
          </button>
          <span className="font-mono text-xs text-[var(--text-muted)]">{mod?.title}</span>
        </div>

        {mobileMenuOpen && (
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:hidden">
            {renderSyllabusList()}
          </div>
        )}

        <div className="grid gap-8 py-8 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_230px] 2xl:grid-cols-[300px_minmax(0,1fr)_260px]">
          {/* Left Sticky Syllabus Rail */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
              {renderSyllabusList()}
            </div>
          </aside>

          {/* Main Editorial & Interactive Workspace */}
          <article className="min-w-0">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Link
                    to={`/courses/${track.slug}`}
                    className="font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {track.shortTitle} · Module {mod?.order}: {mod?.title}
                  </Link>
                  <span className="text-[var(--text-muted)]">/</span>
                  <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px]">
                    {lesson.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                    <Clock className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} min
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Progressive Disclosure Mode Toggle */}
                  <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setTrackLearningDepth('beginner', track.slug)}
                      className={`rounded-md px-2 py-1 cursor-pointer ${
                        isBeginnerMode
                          ? 'bg-violet-600 text-white'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {track.id === 'artificial-intelligence' ? 'Everyone' : 'Intuition'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrackLearningDepth('full', track.slug)}
                      className={`rounded-md px-2 py-1 cursor-pointer ${
                        !isBeginnerMode
                          ? 'bg-violet-600 text-white'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {track.id === 'artificial-intelligence' ? 'Go Deeper' : 'Full Depth'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(lesson.slug)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      isBookmarked
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                    {isBookmarked ? 'Saved' : 'Save'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(lesson.slug)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isCompleted ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {lesson.title}
              </h1>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {lesson.subtitle}
              </p>

              <LearningFlowStepper
                hasAnalogy={Boolean(lesson.everydayAnalogy)}
                hasPredict={Boolean(lesson.predictPrompt)}
                predicted={predicted}
                experimentsDone={experimentsDone}
                experimentsTotal={lesson.experiments.length}
                hasNote={hasNote}
                quizCorrect={quizCorrect}
                quizTotal={lesson.quiz.length}
              />
            </div>

            {/* 1. Concrete-Before-Abstract Analogy Card */}
            {lesson.everydayAnalogy && <EverydayAnalogyCard analogy={lesson.everydayAnalogy} />}

            {/* Core Mental Model TL;DR */}
            <div
              id="mental-model"
              className="mt-6 rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <Lightbulb className="h-4 w-4" /> Core Mental Model
              </div>
              {isBeginnerMode && lesson.beginnerSummary ? (
                <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                  <InlineCodeText text={lesson.beginnerSummary} />
                </p>
              ) : (
                <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                  <InlineCodeText text={lesson.mentalModel} />
                </p>
              )}
              <ul className="mt-3 space-y-1.5 border-t border-blue-500/20 pt-3">
                {lesson.keyTakeaways.map((tk, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                    <span>
                      <InlineCodeText text={tk} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {lesson.complexity && <ComplexityCard complexity={lesson.complexity} />}

            {lesson.architectureProfile && (
              <ArchitectureProfileCard profile={lesson.architectureProfile} />
            )}

            {/* 2. Predict-Before-You-Run Challenge */}
            {lesson.predictPrompt && (
              <PredictFirstChallenge lessonSlug={lesson.slug} predict={lesson.predictPrompt} />
            )}

            {/* Hardware 3D Interactive Model + Where/Significance Anatomy */}
            {lesson.hardwareAnatomy && (
              <div id="hardware-3d-anatomy" className="mt-6 space-y-4">
                <Suspense
                  fallback={
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center font-mono text-xs text-[var(--text-muted)]">
                      Loading interactive 3D hardware model...
                    </div>
                  }
                >
                  <Hardware3DStage
                    modelId={lesson.hardwareAnatomy.modelId}
                    title={`3D ${lesson.title} Inspector`}
                    subParts={lesson.hardwareAnatomy.subParts}
                    onSelectPart={() => {
                      const thirdExp = lesson.experiments[2];
                      if (thirdExp) completeExperiment(lesson.slug, thirdExp.id);
                    }}
                  />
                </Suspense>

                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--accent-primary)]">
                      <MapPin className="h-3.5 w-3.5" /> Where It Lives
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                      {lesson.hardwareAnatomy.whereItLives}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                      <Cpu className="h-3.5 w-3.5" /> Why It Matters
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                      {lesson.hardwareAnatomy.whyItMatters}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" /> Failure Symptoms
                    </div>
                    <ul className="mt-1.5 space-y-1 text-[var(--text-secondary)]">
                      {lesson.hardwareAnatomy.failureSymptoms.map((sym, i) => (
                        <li key={i}>• {sym}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Flagship Functional Interactive Simulator */}
            <div id="interactive-lab">
              <SimulatorRenderer lesson={lesson} />
              {lesson.glossary && (
                <details className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <summary className="cursor-pointer text-sm font-bold">Terminology in this lab</summary>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                    {Object.entries(lesson.glossary).map(([term, definition]) => <div key={term}>
                      <dt className="text-xs font-bold text-cyan-700 dark:text-cyan-300">{term}</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{definition}</dd>
                    </div>)}
                  </dl>
                </details>
              )}
            </div>

            {lesson.visualTechniques && lesson.visualTechniques.length > 0 && (
              <VisualTechniqueAtlas techniques={lesson.visualTechniques} />
            )}

            {isBeginnerMode && (
              <div className="my-4">
                <button
                  type="button"
                  onClick={() => setShowDeepSectionsInBeginner((v) => !v)}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-bold text-[var(--text-primary)] hover:border-violet-500/50 cursor-pointer"
                >
                  <span>
                    {showDeepSectionsInBeginner
                      ? 'Hide Deep Technical Notes & Trade-Offs'
                      : 'Ready for more? Expand Deep Dive, Code Blueprints & Trade-Offs'}
                  </span>
                  {showDeepSectionsInBeginner ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
            )}

            <AnimatePresence initial={false}>
              {showFullDetails && (
                <motion.div
                  key="deep-dive-sections"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                {/* Deep-Dive Editorial Sections */}
                <div className="space-y-8">
                  {lesson.sections.map((sec) => (
                    <section key={sec.id} id={sec.id} className="space-y-3">
                      <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                        <InlineCodeText text={sec.title} />
                      </h2>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="max-w-[85ch] text-[15px] leading-7 text-[var(--text-secondary)]">
                          <InlineCodeText text={p} />
                        </p>
                      ))}
                      {sec.bullets && (
                        <ul className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                          {sec.bullets.map((b, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                              <span>
                                <InlineCodeText text={b} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.callout && (
                        <div
                          className={`rounded-xl border p-4 ${
                            sec.callout.kind === 'warning'
                              ? 'border-amber-500/40 bg-amber-500/10'
                              : sec.callout.kind === 'formula'
                              ? 'border-indigo-500/40 bg-indigo-500/10'
                              : 'border-emerald-500/40 bg-emerald-500/10'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                            {sec.callout.kind === 'warning' ? (
                              <AlertTriangle className="h-4 w-4 text-amber-500" />
                            ) : (
                              <Info className="h-4 w-4 text-indigo-500" />
                            )}
                            {sec.callout.title}
                          </div>
                          <p
                            className={`mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] ${
                              sec.callout.kind === 'formula' ? 'font-mono font-semibold' : ''
                            }`}
                          >
                            <InlineCodeText text={sec.callout.body} />
                          </p>
                        </div>
                      )}
                    </section>
                  ))}
                </div>

                {(lesson.codeBlueprints || lesson.codeBlueprint) && (
                  <CodeBlueprint
                    blueprint={lesson.codeBlueprint}
                    blueprints={lesson.codeBlueprints}
                  />
                )}

                {lesson.interviewBlueprint && (
                  <InterviewBlueprintCard blueprint={lesson.interviewBlueprint} />
                )}

                {/* Trade-Off Matrix */}
                <section id="trade-offs" className="mt-10 space-y-3">
                  <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                    Engineering Trade-Offs
                  </h2>
                  <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        <tr>
                          <th className="px-4 py-3">Approach</th>
                          <th className="px-4 py-3">Strengths</th>
                          <th className="px-4 py-3">Drawbacks</th>
                          <th className="px-4 py-3">Best Fit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {lesson.tradeOffs.map((row) => (
                          <tr key={row.approach}>
                            <td className="px-4 py-3 font-bold text-[var(--text-primary)]">
                              <InlineCodeText text={row.approach} />
                            </td>
                            <td className="px-4 py-3 text-[var(--text-secondary)]">
                              <InlineCodeText text={row.pros} />
                            </td>
                            <td className="px-4 py-3 text-[var(--text-secondary)]">
                              <InlineCodeText text={row.cons} />
                            </td>
                            <td className="px-4 py-3 font-medium text-[var(--accent-primary)]">
                              <InlineCodeText text={row.bestFor} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Production Notes */}
                <section id="production-cases" className="mt-10 space-y-3">
                  <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                    In Production &amp; Real-World Architecture
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {lesson.productionCases.map((pc) => (
                      <div
                        key={pc.company}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                      >
                        <div className="font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                          {pc.company} · {pc.system}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          <InlineCodeText text={pc.detail} />
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
                </motion.div>
              )}
            </AnimatePresence>

            <LessonNotes lessonSlug={lesson.slug} feynmanPrompt={lesson.feynmanPrompt} />

            <ConceptQuiz lessonSlug={lesson.slug} questions={lesson.quiz} />

            {/* Prev / Next Navigation */}
            <div className="mt-10 grid gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2">
              {prevLesson ? (
                <Link
                  to={`/courses/${track.slug}/lessons/${prevLesson.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 text-[var(--text-muted)]" />
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">PREVIOUS (←)</div>
                    <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {prevLesson.title}
                    </div>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextLesson && (
                <Link
                  to={`/courses/${track.slug}/lessons/${nextLesson.slug}`}
                  className="flex items-center justify-end gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-right hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">NEXT (→)</div>
                    <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {nextLesson.title}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
                </Link>
              )}
            </div>
          </article>

          {/* Right Sticky Outline */}
          <aside className="hidden xl:block">
            <div className="sticky top-20 space-y-2 border-l border-[var(--border-subtle)] pl-4 text-xs">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                On This Page
              </div>
              {lesson.everydayAnalogy && (
                <a
                  href="#everyday-analogy"
                  className="block font-semibold text-amber-600 dark:text-amber-400"
                >
                  Everyday Analogy
                </a>
              )}
              <a
                href="#mental-model"
                className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
              >
                Core Mental Model
              </a>
              {lesson.complexity && (
                <a
                  href="#complexity-profile"
                  className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                >
                  Complexity Cheat Sheet
                </a>
              )}
              {lesson.architectureProfile && (
                <a
                  href="#architecture-profile"
                  className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                >
                  Scale &amp; Latency Profile
                </a>
              )}
              {lesson.predictPrompt && (
                <a
                  href="#predict-first"
                  className="block font-semibold text-violet-600 dark:text-violet-400"
                >
                  Predict First
                </a>
              )}
              {lesson.hardwareAnatomy && (
                <a
                  href="#hardware-3d-anatomy"
                  className="block font-semibold text-emerald-600 dark:text-emerald-400"
                >
                  3D Component Inspector
                </a>
              )}
              <a
                href="#interactive-lab"
                className="block font-semibold text-[var(--accent-primary)]"
              >
                Interactive Lab
              </a>
              {lesson.visualTechniques && lesson.visualTechniques.length > 0 && (
                <a
                  href="#optimization-atlas"
                  className="block font-semibold text-cyan-700 dark:text-cyan-300"
                >
                  Visual Technique Atlas
                </a>
              )}
              {showFullDetails &&
                lesson.sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)] truncate"
                  >
                    {s.title}
                  </a>
                ))}
              {showFullDetails && (lesson.codeBlueprints || lesson.codeBlueprint) && (
                <a
                  href="#code-blueprint"
                  className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                >
                  Code Blueprints
                </a>
              )}
              {showFullDetails && lesson.interviewBlueprint && (
                <a
                  href="#interview-blueprint"
                  className="block font-semibold text-indigo-600 dark:text-indigo-400"
                >
                  Interview Playbook
                </a>
              )}
              {showFullDetails && (
                <>
                  <a
                    href="#trade-offs"
                    className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    Trade-Offs
                  </a>
                  <a
                    href="#production-cases"
                    className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    In Production
                  </a>
                </>
              )}
              <a
                href="#personal-notes"
                className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
              >
                Feynman Notes
              </a>
              <a
                href="#concept-check"
                className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
              >
                Concept Check
              </a>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};
