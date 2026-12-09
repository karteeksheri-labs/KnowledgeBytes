import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GitFork,
  Layers,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { systemDesignTrack, upcomingTracks } from '@/data/systemDesignTrack';
import { useLearning } from '@/context/LearningContext';

export const HomePage: React.FC = () => {
  const { progress } = useLearning();
  const [heroDemoMode, setHeroDemoMode] = useState<'CP' | 'AP'>('CP');
  const [heroCut, setHeroCut] = useState(false);

  const completedCount = progress.completedLessons.length;
  const totalCount = systemDesignTrack.lessons.length;
  const resumeSlug =
    progress.lastVisitedSlug ?? systemDesignTrack.lessons[0].slug;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14 space-y-16">
      {/* Editorial Hero */}
      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Visual-First Engineering Knowledge Database
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl leading-[1.1]">
            Don’t just memorize diagrams.{' '}
            <span className="text-[var(--accent-primary)]">Simulate the system.</span>
          </h1>

          <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
            KnowledgeBytes turns complex distributed systems and architecture concepts into
            hands-on interactive labs. Break network links, trigger cache stampedes, elect Raft
            leaders, and build lasting engineering intuition.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/system-design/${resumeSlug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              {completedCount > 0 ? 'Continue Learning' : 'Start Interactive Course'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/system-design"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Browse 5 Modules
            </Link>
            <Link
              to="/graph"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <GitFork className="h-4 w-4" />
              Concept Graph
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FlaskConical className="h-4 w-4 text-[var(--accent-primary)]" />
              18 Live Simulators
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Layers className="h-4 w-4 text-emerald-500" />
              5 Structured Modules
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-4 w-4 text-amber-500" />
              {completedCount}/{totalCount} Completed
            </span>
          </div>
        </div>

        {/* Interactive Hero Micro-Lab Preview */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-md overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span className="font-mono text-xs font-bold">LIVE PREVIEW · CAP PARTITION LAB</span>
            </div>
            <div className="flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {(['CP', 'AP'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setHeroDemoMode(m)}
                  className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold cursor-pointer ${
                    heroDemoMode === m
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-lab-grid p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="rounded-xl border border-blue-500/40 bg-[var(--bg-surface)] p-3 flex-1 text-center">
                <div className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400">
                  US-EAST (PRIMARY)
                </div>
                <div className="mt-1 font-mono text-xs font-bold">v2: $79</div>
                <div className="mt-1 text-[10px] text-emerald-600 dark:text-emerald-400">200 OK</div>
              </div>

              <button
                type="button"
                onClick={() => setHeroCut((c) => !c)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-bold transition-all cursor-pointer ${
                  heroCut
                    ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {heroCut ? '⚡ LINK CUT' : '━━ SYNC ━━'}
              </button>

              <div
                className={`rounded-xl border p-3 flex-1 text-center ${
                  heroCut && heroDemoMode === 'CP'
                    ? 'border-rose-500 bg-rose-500/10'
                    : heroCut && heroDemoMode === 'AP'
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-blue-500/40 bg-[var(--bg-surface)]'
                }`}
              >
                <div className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                  EU-WEST (REPLICA)
                </div>
                <div className="mt-1 font-mono text-xs font-bold">
                  {heroCut ? (heroDemoMode === 'CP' ? '503 Refused' : 'v1: $49 (Stale)') : 'v2: $79'}
                </div>
                <div className="mt-1 text-[10px] text-[var(--text-secondary)]">
                  {heroCut
                    ? heroDemoMode === 'CP'
                      ? 'Preserves Consistency'
                      : 'Preserves Availability'
                    : 'Consistent'}
                </div>
              </div>
            </div>

            <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3 py-2 text-xs text-[var(--text-secondary)]">
              Click <strong>{heroCut ? 'LINK CUT' : 'SYNC'}</strong> or toggle{' '}
              <strong>CP / AP</strong> above—every single concept in KnowledgeBytes works like
              this.
            </p>
          </div>
        </div>
      </section>

      {/* Flagship & Upcoming Knowledge Tracks */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Knowledge Tracks
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Structured interactive courses designed for deep mental models, starting with System
              Design.
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Active Flagship Track */}
          <Link
            to="/system-design"
            className="lg:col-span-2 group rounded-2xl border-2 border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-6 shadow-xs hover:border-[var(--accent-primary)] transition-all"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--accent-primary-soft)] px-3 py-1 font-mono text-xs font-bold text-[var(--accent-primary)]">
                FLAGSHIP COURSE · ACTIVE
              </span>
              <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                18 Interactive Labs · 5 Modules
              </span>
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
              {systemDesignTrack.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {systemDesignTrack.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {systemDesignTrack.modules.map((mod) => (
                <span
                  key={mod.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                >
                  {mod.order}. {mod.title}
                </span>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-sm font-bold text-[var(--accent-primary)]">
              <span>Explore Full Curriculum</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Upcoming Tracks */}
          <div className="flex flex-col gap-4">
            {upcomingTracks.map((t) => (
              <div
                key={t.id}
                className="flex-1 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text-muted)]">
                    ROADMAP TRACK
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {t.modulesCount} modules
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[var(--text-primary)]">{t.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {t.tagline}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
