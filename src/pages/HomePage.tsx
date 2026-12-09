import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  FlaskConical,
  Layers,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ALL_TRACKS, upcomingTracks } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';

export const HomePage: React.FC = () => {
  const { progress } = useLearning();
  const [heroDemoMode, setHeroDemoMode] = useState<'CP' | 'AP'>('CP');
  const [heroCut, setHeroCut] = useState(false);

  const totalCount = ALL_TRACKS.reduce((acc, t) => acc + t.lessons.length, 0);
  const completedCount = ALL_TRACKS.reduce(
    (acc, t) => acc + t.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length,
    0
  );
  const totalModules = ALL_TRACKS.reduce((acc, t) => acc + t.modules.length, 0);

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
            <span className="text-[var(--accent-primary)]">Simulate &amp; dissect the system.</span>
          </h1>

          <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
            KnowledgeBytes turns complex engineering domains into hands-on interactive labs.
            Explore distributed architectures with live telemetry, or rotate 3D computer hardware
            models to inspect every silicon die, bus, and rail.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/courses/system-design"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <BookOpen className="h-4 w-4" />
              System Design Course
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/courses/computer-hardware/explore-3d"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-emerald-500/50 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:border-emerald-500 transition-colors"
            >
              <Box className="h-4 w-4" />
              3D Computer Hardware Lab
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FlaskConical className="h-4 w-4 text-[var(--accent-primary)]" />
              {totalCount} Interactive Labs &amp; 3D Models
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Layers className="h-4 w-4 text-emerald-500" />
              {ALL_TRACKS.length} Courses · {totalModules} Modules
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
              <strong>CP / AP</strong> above—every concept in KnowledgeBytes pairs mental models
              with direct interaction.
            </p>
          </div>
        </div>
      </section>

      {/* Multi-Course Catalog */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Knowledge Database Courses
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Choose a course track below or switch anytime from the top{' '}
              <strong>Courses ▾</strong> menu.
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {ALL_TRACKS.map((track) => {
            const done = track.lessons.filter((l) =>
              progress.completedLessons.includes(l.slug)
            ).length;
            const trackPct = Math.round((done / track.lessons.length) * 100);

            return (
              <div
                key={track.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs hover:border-[var(--accent-primary)]/70 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-3 py-1 font-mono text-[11px] font-bold text-white"
                      style={{ backgroundColor: track.accentColor }}
                    >
                      {track.category.toUpperCase()}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                      {track.modules.length} Modules · {track.lessons.length} Labs
                      {track.has3DExplorer ? ' · 3D' : ''}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">
                    {track.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {track.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {track.modules.map((mod) => (
                      <span
                        key={mod.id}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                      >
                        {mod.order}. {mod.title}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
                    <span>Track Progress</span>
                    <span>
                      {done}/{track.lessons.length} ({trackPct}%)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/courses/${track.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
                    >
                      Open Curriculum <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {track.has3DExplorer && (
                      <Link
                        to={`/courses/${track.slug}/explore-3d`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300"
                      >
                        <Box className="h-3.5 w-3.5" />
                        Launch 3D PC Teardown
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Upcoming Tracks */}
        <div className="grid gap-4 sm:grid-cols-2">
          {upcomingTracks.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/70 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text-muted)]">
                  UPCOMING COURSE TRACK
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {t.modulesCount} modules planned
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-bold text-[var(--text-primary)]">{t.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{t.tagline}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
