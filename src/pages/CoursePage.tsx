import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Clock, FlaskConical } from 'lucide-react';
import { systemDesignTrack } from '@/data/systemDesignTrack';
import { useLearning } from '@/context/LearningContext';

export const CoursePage: React.FC = () => {
  const { progress } = useLearning();
  const [selectedModule, setSelectedModule] = useState<string>('all');

  const totalLessons = systemDesignTrack.lessons.length;
  const completedCount = progress.completedLessons.length;
  const pct = Math.round((completedCount / totalLessons) * 100);
  const nextUnfinished =
    systemDesignTrack.lessons.find((l) => !progress.completedLessons.includes(l.slug)) ??
    systemDesignTrack.lessons[0];

  const visibleModules =
    selectedModule === 'all'
      ? systemDesignTrack.modules
      : systemDesignTrack.modules.filter((m) => m.id === selectedModule);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      {/* Course Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              KNOWLEDGEBYTES TRACK 01
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {systemDesignTrack.title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {systemDesignTrack.description}
            </p>
          </div>

          <Link
            to={`/system-design/${nextUnfinished.slug}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white shadow-xs hover:opacity-95"
          >
            {completedCount > 0 ? `Next: ${nextUnfinished.title.split(':')[0]}` : 'Start Lesson #01'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mastery Progress Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[var(--text-secondary)]">Course Mastery Progress</span>
            <span className="font-mono text-[var(--text-primary)]">
              {completedCount} / {totalLessons} concepts ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Module Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedModule('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedModule === 'all'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Modules (5)
          </button>
          {systemDesignTrack.modules.map((mod) => (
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
      </div>

      {/* Modules & Lessons */}
      <div className="space-y-10">
        {visibleModules.map((mod) => {
          const modLessons = systemDesignTrack.lessons.filter((l) => l.moduleId === mod.id);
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
                      to={`/system-design/${lesson.slug}`}
                      className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                        isDone
                          ? 'border-emerald-500/40 bg-[var(--bg-surface)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                            CONCEPT #{String(lesson.order).padStart(2, '0')}
                          </span>
                          <div className="flex items-center gap-2">
                            {isBookmarked && <Bookmark className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />}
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
