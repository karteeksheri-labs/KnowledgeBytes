import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Info,
  Lightbulb,
  Menu,
  X,
} from 'lucide-react';
import { getLessonBySlug, getModuleById, systemDesignTrack } from '@/data/systemDesignTrack';
import { useLearning } from '@/context/LearningContext';
import { SimulatorRenderer } from '@/simulators/SimulatorRegistry';
import { ConceptQuiz } from '@/components/lesson/ConceptQuiz';
import { InlineCodeText } from '@/components/lesson/InlineCodeText';
import { CodeBlueprint } from '@/components/lesson/CodeBlueprint';
import { LessonNotes } from '@/components/lesson/LessonNotes';

export const LessonPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { progress, toggleLessonComplete, toggleBookmark, setLastVisited } = useLearning();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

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
  }, [slug]);

  const lesson = slug ? getLessonBySlug(slug) : systemDesignTrack.lessons[0];

  useEffect(() => {
    if (lesson) {
      setLastVisited(lesson.slug);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [lesson, setLastVisited]);

  const currentIdx = lesson
    ? systemDesignTrack.lessons.findIndex((l) => l.slug === lesson.slug)
    : -1;
  const prevLesson = currentIdx > 0 ? systemDesignTrack.lessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < systemDesignTrack.lessons.length - 1
      ? systemDesignTrack.lessons[currentIdx + 1]
      : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && prevLesson && !e.metaKey && !e.ctrlKey) {
        navigate(`/system-design/${prevLesson.slug}`);
      } else if (e.key === 'ArrowRight' && nextLesson && !e.metaKey && !e.ctrlKey) {
        navigate(`/system-design/${nextLesson.slug}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prevLesson, nextLesson, navigate]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Lesson not found</h1>
        <Link to="/system-design" className="text-sm font-semibold text-[var(--accent-primary)]">
          ← Back to System Design Roadmap
        </Link>
      </div>
    );
  }

  const mod = getModuleById(lesson.moduleId);
  const isCompleted = progress.completedLessons.includes(lesson.slug);
  const isBookmarked = progress.bookmarks.includes(lesson.slug);

  const renderSyllabusList = () => (
    <div className="space-y-5">
      {systemDesignTrack.modules.map((m) => {
        const items = systemDesignTrack.lessons.filter((l) => l.moduleId === m.id);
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
                  to={`/system-design/${item.slug}`}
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
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
      {/* Mobile Syllabus Toggle */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          Course Syllabus ({lesson.order}/{systemDesignTrack.lessons.length})
        </button>
        <span className="font-mono text-xs text-[var(--text-muted)]">{mod?.title}</span>
      </div>

      {mobileMenuOpen && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:hidden">
          {renderSyllabusList()}
        </div>
      )}

      <div className="grid gap-8 py-8 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_200px]">
        {/* Left Sticky Syllabus Rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
            {renderSyllabusList()}
          </div>
        </aside>

        {/* Main Editorial & Interactive Workspace */}
        <article className="min-w-0 max-w-4xl">
          {/* Header & Actions */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  to="/system-design"
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Module {mod?.order}: {mod?.title}
                </Link>
                <span className="text-[var(--text-muted)]">/</span>
                <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px]">
                  {lesson.difficulty}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} min
                </span>
              </div>

              <div className="flex items-center gap-2">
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
          </div>

          {/* Mental Model TL;DR */}
          <div
            id="mental-model"
            className="mt-6 rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Lightbulb className="h-4 w-4" /> Core Mental Model
            </div>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
              <InlineCodeText text={lesson.mentalModel} />
            </p>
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

          {/* Flagship Interactive Simulator */}
          <div id="interactive-lab">
            <SimulatorRenderer lesson={lesson} />
          </div>

          {/* Deep-Dive Editorial Sections */}
          <div className="space-y-8">
            {lesson.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  <InlineCodeText text={sec.title} />
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[15px] leading-7 text-[var(--text-secondary)]">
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

          {/* Engineering Code Blueprint (if present) */}
          {lesson.codeBlueprint && <CodeBlueprint blueprint={lesson.codeBlueprint} />}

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
              In Production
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
                    {pc.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Personal Notes Scratchpad */}
          <LessonNotes lessonSlug={lesson.slug} />

          {/* Interactive Concept Check */}
          <ConceptQuiz lessonSlug={lesson.slug} questions={lesson.quiz} />

          {/* Prev / Next Navigation */}
          <div className="mt-10 grid gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2">
            {prevLesson ? (
              <Link
                to={`/system-design/${prevLesson.slug}`}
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
                to={`/system-design/${nextLesson.slug}`}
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
            <a
              href="#mental-model"
              className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
            >
              Core Mental Model
            </a>
            <a
              href="#interactive-lab"
              className="block font-semibold text-[var(--accent-primary)]"
            >
              Interactive Lab
            </a>
            {lesson.sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)] truncate"
              >
                {s.title}
              </a>
            ))}
            {lesson.codeBlueprint && (
              <a
                href="#code-blueprint"
                className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
              >
                Code Blueprint
              </a>
            )}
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
            <a
              href="#personal-notes"
              className="block text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
            >
              Personal Notes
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
