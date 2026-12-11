import React, { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Brain,
  CheckCircle2,
  Compass,
  Cpu,
  Flame,
  FlaskConical,
  Layers,
  Repeat,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { ALL_TRACKS, getTrackBySlug } from '@/data/tracksRegistry';
import { ClusterPreview } from '@/components/hpc/ClusterPreview';
import { AiUniversePreview } from '@/components/ai/AiUniversePreview';
import { useLearning } from '@/context/LearningContext';

const SystemsPreview = lazy(() => import('@/components/lesson/SystemsPreview'));

const HERO_ARRAY = [4, 9, 14, 19, 23, 28, 35, 42, 51, 64, 77, 88];

const LEARNING_PILLARS = [
  {
    icon: Compass,
    title: '1. Concrete Before Abstract',
    desc: 'Every topic opens with an everyday story (coat checks, theater seats, coffee shops, hospital triage) before formulas or notation.',
    tone: 'text-amber-500',
  },
  {
    icon: Brain,
    title: '2. Predict Before You Run',
    desc: 'Making a 5-second intuition guess before running a lab triggers the Generation Effect—cementing why algorithms behave the way they do.',
    tone: 'text-violet-500',
  },
  {
    icon: Zap,
    title: '3. Dual-Coding Step Traces',
    desc: 'Watch visuals animate in lockstep with plain-English narration and highlighted code lines, with full step-back time travel.',
    tone: 'text-blue-500',
  },
  {
    icon: Repeat,
    title: '4. SM-2 Spaced Repetition',
    desc: 'Built-in Ebbinghaus memory decay tracking surfaces fading concepts right before you forget them, across the course catalog.',
    tone: 'text-emerald-500',
  },
];

export const HomePage: React.FC = () => {
  const { progress, currentStreakDays, todayActions, dailyGoal, dueCardSlugs } = useLearning();
  const [heroTab, setHeroTab] = useState<'ai-main' | 'dsa' | 'sd' | 'hw' | 'hpc' | 'os' | 'ai' | 'db'>('ai-main');
  const [heroTarget, setHeroTarget] = useState<number>(64);
  const [heroDemoMode, setHeroDemoMode] = useState<'CP' | 'AP'>('CP');
  const [heroCut, setHeroCut] = useState(false);
  const [heroCacheHit, setHeroCacheHit] = useState(true);

  const binaryTrace = useMemo(() => {
    let lo = 0;
    let hi = HERO_ARRAY.length - 1;
    const probed: number[] = [];
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      probed.push(mid);
      if (HERO_ARRAY[mid] === heroTarget) break;
      if (HERO_ARRAY[mid] < heroTarget) lo = mid + 1;
      else hi = mid - 1;
    }
    return {
      probed,
      linearSteps: HERO_ARRAY.indexOf(heroTarget) + 1,
    };
  }, [heroTarget]);

  const totalCount = ALL_TRACKS.reduce((acc, t) => acc + t.lessons.length, 0);
  const completedCount = ALL_TRACKS.reduce(
    (acc, t) => acc + t.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length,
    0
  );
  const totalModules = ALL_TRACKS.reduce((acc, t) => acc + t.modules.length, 0);

  const resumeTrack =
    (progress.lastVisitedTrackSlug ? getTrackBySlug(progress.lastVisitedTrackSlug) : undefined) ??
    ALL_TRACKS[0];
  const resumeLesson =
    (progress.lastVisitedSlug
      ? resumeTrack.lessons.find((l) => l.slug === progress.lastVisitedSlug)
      : undefined) ?? resumeTrack.lessons[0];

  return (
    <div className="bg-hero-glow">
      <div className="kb-shell py-10 lg:py-14 space-y-16">
        {/* Editorial + Multi-Domain Interactive Hero */}
        <section className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-semibold text-[var(--text-secondary)] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" />
              Engineered on Human Learning Science · Zero Prerequisites
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl leading-[1.08]">
              Don&apos;t just memorize diagrams.{' '}
              <span className="font-editorial italic font-normal text-[var(--accent-dsa)] sm:text-[56px]">
                Simulate &amp; dissect
              </span>{' '}
              the system.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
              Explore <strong>Artificial Intelligence</strong> from absolute zero with an optional{' '}
              <strong>Go Deeper</strong> lens, plus <strong>Data Structures &amp; Algorithms</strong>,{' '}
              <strong>System Design</strong>, <strong>3D Computer Hardware</strong>, <strong>High Performance Computing</strong>, <strong>Operating Systems</strong>, <strong>Distributed AI</strong>, and <strong>Database Internals</strong>{' '}
              through everyday analogies, live visualizers, and spaced repetition.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/courses/artificial-intelligence"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
              >
                <Sparkles className="h-4 w-4" />
                Start Main AI Course (20 Labs)
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/courses/dsa"
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-sm font-bold text-violet-700 dark:text-violet-300 hover:border-violet-500 transition-colors"
              >
                <Zap className="h-4 w-4" />
                Visual DSA
              </Link>
              <Link
                to="/courses/system-design"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                System Design
              </Link>
              <Link
                to="/courses/computer-hardware/explore-3d"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:border-emerald-500 transition-colors"
              >
                <Box className="h-4 w-4" />
                3D Hardware
              </Link>
              <Link to="/courses/high-performance-computing" className="inline-flex items-center gap-2 rounded-xl border border-cyan-700/35 bg-cyan-600/10 px-4 py-3 text-sm font-bold text-cyan-800 dark:text-cyan-300 hover:border-cyan-600">
                <Cpu className="h-4 w-4" /> HPC
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <FlaskConical className="h-4 w-4 text-violet-500" />
                {totalCount} Interactive Labs &amp; 3D Models
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Layers className="h-4 w-4 text-emerald-500" />
                {ALL_TRACKS.length} Courses · {totalModules} Modules
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-4 w-4 text-amber-500" />
                {completedCount}/{totalCount} Mastered
              </span>
            </div>
          </div>

          {/* Live Multi-Domain Interactive Hero Studio */}
          <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-lg overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-violet-500" />
                <span className="font-mono text-[11px] font-bold">TRY IT LIVE · ZERO SIGNUP</span>
              </div>
              <div className="flex flex-wrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[11px] font-bold">
                {(
                  [
                    { id: 'ai-main', label: 'AI Studio' },
                    { id: 'dsa', label: 'DSA Race' },
                    { id: 'sd', label: 'CAP Lab' },
                    { id: 'hw', label: 'CPU Pipeline' },
                    { id: 'hpc', label: 'HPC Cluster' },
                    { id: 'os', label: 'CPU Scheduler' },
                    { id: 'ai', label: 'KV Cache' },
                    { id: 'db', label: 'MVCC' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHeroTab(t.id)}
                    className={`rounded-md px-2.5 py-1 cursor-pointer transition-colors ${
                      heroTab === t.id
                        ? 'bg-violet-600 text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {heroTab === 'ai-main' && <AiUniversePreview compact />}
            {(heroTab === 'os' || heroTab === 'ai' || heroTab === 'db') && <Suspense fallback={<p className="p-5 text-sm">Loading preview…</p>}>
              <SystemsPreview key={heroTab} course={heroTab === 'os' ? 'operating-systems' : heroTab === 'ai' ? 'distributed-ai-infra' : 'database-internals'} compact/>
            </Suspense>}
            {heroTab === 'hpc' && <div className="bg-lab-grid p-5"><ClusterPreview /></div>}
            {heroTab === 'dsa' && (
              <div className="bg-lab-grid p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--text-primary)]">
                    Click any box to race Binary vs. Linear Search:
                  </span>
                  <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {binaryTrace.probed.length} vs {binaryTrace.linearSteps} steps
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-1.5">
                  {HERO_ARRAY.map((val, idx) => {
                    const stepNum = binaryTrace.probed.indexOf(idx);
                    const isFound = val === heroTarget;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setHeroTarget(val)}
                        className={`rounded-lg border-2 py-2 text-center font-mono text-xs font-extrabold transition-all cursor-pointer ${
                          isFound
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 scale-105'
                            : stepNum >= 0
                            ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-violet-400'
                        }`}
                      >
                        <div>{val}</div>
                        <div className="text-[9px] font-normal opacity-75">
                          {isFound ? 'HIT' : stepNum >= 0 ? `#${stepNum + 1}` : `[${idx}]`}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3 py-2 text-xs text-[var(--text-secondary)]">
                  Target <strong>{heroTarget}</strong>: Binary Search checked{' '}
                  <strong>{binaryTrace.probed.length}</strong> box(es) by halving the space, while
                  Linear Scan checked <strong>{binaryTrace.linearSteps}</strong>.
                </p>
              </div>
            )}

            {heroTab === 'sd' && (
              <div className="bg-lab-grid p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">CAP PARTITION SIMULATOR</span>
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
                <div className="flex items-center justify-between gap-2">
                  <div className="rounded-xl border border-blue-500/40 bg-[var(--bg-surface)] p-3 flex-1 text-center">
                    <div className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400">
                      US-EAST (PRIMARY)
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold">v2: $79</div>
                    <div className="mt-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                      200 OK
                    </div>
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
                      {heroCut
                        ? heroDemoMode === 'CP'
                          ? '503 Refused'
                          : 'v1: $49 (Stale)'
                        : 'v2: $79'}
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
                  <strong>CP / AP</strong>—simulate real network partitions interactively.
                </p>
              </div>
            )}

            {heroTab === 'hw' && (
              <div className="bg-lab-grid p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">5-STAGE CPU PIPELINE</span>
                  <button
                    type="button"
                    onClick={() => setHeroCacheHit((h) => !h)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                      heroCacheHit
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {heroCacheHit ? 'L1 Cache Hit (~1ns)' : 'DRAM Cache Miss (~100ns Stall!)'}
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-[11px]">
                  {['Fetch', 'Decode', 'Execute', 'Memory', 'Writeback'].map((st, idx) => (
                    <div
                      key={st}
                      className={`rounded-lg border p-2.5 font-bold ${
                        !heroCacheHit && idx === 3
                          ? 'border-rose-500 bg-rose-500/20 text-rose-600 dark:text-rose-300'
                          : 'border-emerald-500/40 bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div className="text-[9px] text-[var(--text-muted)]">S{idx + 1}</div>
                      <div>{st}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3 py-2 text-xs">
                  <span className="text-[var(--text-secondary)]">
                    {heroCacheHit
                      ? '1 instruction completes every clock cycle (IPC = 1.0).'
                      : 'Pipeline bubbles stall 100+ cycles waiting on DRAM!'}
                  </span>
                  <Link
                    to="/courses/computer-hardware/explore-3d"
                    className="font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap ml-2"
                  >
                    3D PC →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Personal Learning Command Bar */}
        <section className="grid gap-3 md:grid-cols-3">
          <Link
            to={`/courses/${resumeTrack.slug}/lessons/${resumeLesson.slug}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-violet-500/60 transition-colors"
          >
            <div className="min-w-0">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                {progress.lastVisitedSlug ? 'Resume Where You Left Off' : 'Zero-Knowledge Start'}
              </div>
              <div className="mt-1 truncate text-sm font-bold text-[var(--text-primary)]">
                {resumeLesson.title}
              </div>
              <div className="text-xs text-[var(--text-muted)]">{resumeTrack.shortTitle}</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-violet-500" />
          </Link>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Daily Momentum · {currentStreakDays}d Streak
              </div>
              <div className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                {todayActions} / {dailyGoal} learning actions today
              </div>
              <div className="mt-1.5 h-1.5 w-40 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{ width: `${Math.min(100, Math.round((todayActions / dailyGoal) * 100))}%` }}
                />
              </div>
            </div>
            <Cpu className="h-6 w-6 text-amber-500/40 shrink-0" />
          </div>

          <Link
            to="/review"
            className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-emerald-500/60 transition-colors"
          >
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                SM-2 Interleaved Memory Queue
              </div>
              <div className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                {dueCardSlugs.length > 0
                  ? `${dueCardSlugs.length} card(s) ready to lock in`
                  : `Practice all ${totalCount} concept flashcards`}
              </div>
              <div className="text-xs text-[var(--text-muted)]">Beat the Ebbinghaus forgetting curve</div>
            </div>
            <Repeat className="h-5 w-5 shrink-0 text-emerald-500" />
          </Link>
        </section>

        {/* Multi-Course Catalog */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Complete Interactive Engineering Tracks
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Choose a track below or switch anytime from the top <strong>Courses ▾</strong> menu.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded-full px-3 py-1 font-mono text-[10px] font-bold text-white"
                          style={{ backgroundColor: track.accentColor }}
                        >
                          {track.category.toUpperCase()}
                        </span>
                        {track.defaultDepth === 'beginner' && (
                          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            Everyone → Deep Dive
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                        {track.modules.length} Mod · {track.lessons.length} Labs
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">
                      {track.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                      {track.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {track.modules.slice(0, 5).map((mod) => (
                        <span
                          key={mod.id}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                        >
                          {mod.order}. {mod.title}
                        </span>
                      ))}
                      {track.modules.length > 5 && (
                        <span className="rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                          +{track.modules.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
                    <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
                      <span>Track Mastery</span>
                      <span>
                        {done}/{track.lessons.length} ({trackPct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${trackPct}%`, backgroundColor: track.accentColor }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <Link
                        to={`/courses/${track.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white hover:opacity-95"
                        style={{ backgroundColor: track.accentColor }}
                      >
                        Open Curriculum <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {track.has3DExplorer && (
                        <Link
                          to={`/courses/${track.slug}/explore-3d`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300"
                        >
                          <Box className="h-3.5 w-3.5" />
                          {track.explorer3DLabel ?? '3D PC Teardown'}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Human Learning Science Section */}
        <section className="space-y-6">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Cognitive Science Architecture
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Why You Learn Faster &amp; Retain More Here
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5"
                >
                  <Icon className={`h-5 w-5 ${p.tone}`} />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{p.title}</h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{p.desc}</p>
                </div>
              );
            })}
          </div>

        </section>
      </div>
    </div>
  );
};
