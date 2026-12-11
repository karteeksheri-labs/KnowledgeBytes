import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  FlaskConical,
  Layers,
  Repeat,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { ALL_TRACKS, getModuleForTrack, getTrackBySlug } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';
import { InlineCodeText } from '@/components/lesson/InlineCodeText';
import {
  formatIntervalPreview,
  getMemoryStrength,
  isCardDue,
  type ReviewRating,
} from '@/utils/spacedRepetition';
import type { ConceptLesson, Track } from '@/types/course';

type DeckFilter = 'all' | 'due' | 'saved' | 'completed';

interface DeckCard {
  track: Track;
  lesson: ConceptLesson;
}

const RATINGS: Array<{ rating: ReviewRating; label: string; keyHint: string; cls: string }> = [
  {
    rating: 0,
    label: 'Again',
    keyHint: '1',
    cls: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20',
  },
  {
    rating: 1,
    label: 'Hard',
    keyHint: '2',
    cls: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20',
  },
  {
    rating: 2,
    label: 'Good',
    keyHint: '3',
    cls: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20',
  },
  {
    rating: 3,
    label: 'Easy',
    keyHint: '4',
    cls: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20',
  },
];

export const FlashcardReviewPage: React.FC = () => {
  const { trackSlug } = useParams<{ trackSlug?: string }>();
  const singleTrack = trackSlug ? getTrackBySlug(trackSlug) : undefined;

  const { progress, rateFlashcard } = useLearning();
  const [interleavedAll, setInterleavedAll] = useState<boolean>(!singleTrack);
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedThisSession, setReviewedThisSession] = useState(0);

  useEffect(() => {
    setInterleavedAll(!singleTrack);
    setModuleFilter('all');
  }, [singleTrack]);

  const baseCards: DeckCard[] = useMemo(() => {
    const tracks = interleavedAll ? ALL_TRACKS : [singleTrack ?? ALL_TRACKS[0]];
    const items: DeckCard[] = [];
    for (const t of tracks) {
      for (const l of t.lessons) {
        items.push({ track: t, lesson: l });
      }
    }
    if (interleavedAll) {
      // Deterministic round-robin interleaving across tracks (Bjork's Desirable Difficulties)
      const buckets = tracks.map((t) => t.lessons.map((l) => ({ track: t, lesson: l })));
      const mixed: DeckCard[] = [];
      const maxLen = Math.max(...buckets.map((b) => b.length), 0);
      for (let i = 0; i < maxLen; i++) {
        for (const b of buckets) {
          if (b[i]) mixed.push(b[i]);
        }
      }
      return mixed;
    }
    return items;
  }, [interleavedAll, singleTrack]);

  const deck = useMemo(() => {
    const now = Date.now();
    return baseCards.filter(({ lesson }) => {
      if (!interleavedAll && moduleFilter !== 'all' && lesson.moduleId !== moduleFilter) return false;
      if (filter === 'due') return isCardDue(progress.srsCards[lesson.slug], now);
      if (filter === 'saved') return progress.bookmarks.includes(lesson.slug);
      if (filter === 'completed') return progress.completedLessons.includes(lesson.slug);
      return true;
    });
  }, [baseCards, interleavedAll, moduleFilter, filter, progress.srsCards, progress.bookmarks, progress.completedLessons]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const current = deck[safeIndex];
  const currentSrs = current ? progress.srsCards[current.lesson.slug] : undefined;
  const memoryStrength = getMemoryStrength(currentSrs);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [filter, moduleFilter, interleavedAll]);

  const handleRate = (rating: ReviewRating) => {
    if (!current) return;
    rateFlashcard(current.lesson.slug, rating);
    setReviewedThisSession((c) => c + 1);
    setIndex((i) => (deck.length > 0 ? (i + 1) % deck.length : 0));
    setFlipped(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' && deck.length > 0) {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && deck.length > 0) {
        setIndex((i) => (i + 1) % deck.length);
        setFlipped(false);
      } else if (e.key === 'ArrowLeft' && deck.length > 0) {
        setIndex((i) => (i - 1 + deck.length) % deck.length);
        setFlipped(false);
      } else if (e.key === '1' && current) {
        handleRate(0);
      } else if (e.key === '2' && current) {
        handleRate(1);
      } else if (e.key === '3' && current) {
        handleRate(2);
      } else if (e.key === '4' && current) {
        handleRate(3);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const dueCount = baseCards.filter(({ lesson }) => isCardDue(progress.srsCards[lesson.slug])).length;
  const savedCount = baseCards.filter(({ lesson }) => progress.bookmarks.includes(lesson.slug)).length;
  const doneCount = baseCards.filter(({ lesson }) => progress.completedLessons.includes(lesson.slug)).length;

  const headingTitle = interleavedAll
    ? 'Interleaved SM-2 Flashcard Review'
    : `${(singleTrack ?? ALL_TRACKS[0]).shortTitle} Flashcard Review`;

  return (
    <div className="kb-shell py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
            <Layers className="h-3.5 w-3.5" />
            {interleavedAll ? 'ALL COURSES · INTERLEAVED SM-2' : `${(singleTrack ?? ALL_TRACKS[0]).shortTitle.toUpperCase()} · SM-2 ACTIVE RECALL`}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {headingTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Press <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]">Space</kbd> to flip, <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]">1–4</kbd> to rate memory strength.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInterleavedAll((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
              interleavedAll
                ? 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            {interleavedAll ? `Interleaved (All ${baseCards.length})` : 'Single Course'}
          </button>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-mono">
            Reviewed: <strong>{reviewedThisSession}</strong>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `All (${baseCards.length})` },
              { id: 'due', label: `Due Today (${dueCount})` },
              { id: 'saved', label: `Saved (${savedCount})` },
              { id: 'completed', label: `Completed (${doneCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                filter === tab.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.id === 'saved' && <Bookmark className="h-3 w-3" />}
              {tab.id === 'due' && <Repeat className="h-3 w-3" />}
              {tab.label}
            </button>
          ))}
        </div>

        {!interleavedAll && singleTrack && (
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            aria-label="Filter deck by module"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="all">All Modules</option>
            {singleTrack.modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.order}. {m.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {!current ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {filter === 'due'
              ? 'Zero cards due right now—your memory retention is caught up!'
              : 'No concepts match this filter yet.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setModuleFilter('all');
            }}
            className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Show All {baseCards.length} Concepts
          </button>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px] items-start">
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setFlipped((f) => !f);
            }}
            className="min-h-[320px] rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm hover:border-[var(--accent-primary)]/60 transition-all flex flex-col justify-between cursor-pointer"
            aria-label="Flashcard — click to flip"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: current.track.accentColor }}
                >
                  {current.track.shortTitle}
                </span>
                <span className="font-mono font-bold text-[var(--accent-primary)]">
                  CARD {safeIndex + 1} / {deck.length} ·{' '}
                  {getModuleForTrack(current.track, current.lesson.moduleId)?.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                  Memory: {currentSrs ? `${memoryStrength}%` : 'New'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                  <RotateCw className="h-3 w-3" />
                  {flipped ? 'ANSWER / MENTAL MODEL' : 'PROMPT (CLICK TO FLIP)'}
                </span>
              </div>
            </div>

            {!flipped ? (
              <div className="my-8 space-y-3 text-center">
                <span className="inline-block rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                  {current.lesson.difficulty} · {current.lesson.tags.slice(0, 3).join(' · ')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                  {current.lesson.title}
                </h2>
                <p className="mx-auto max-w-xl text-sm text-[var(--text-secondary)]">
                  {current.lesson.subtitle}
                </p>
                <p className="pt-2 text-xs font-semibold text-[var(--accent-primary)]">
                  Recall the core mental model &amp; primary trade-off before flipping →
                </p>
              </div>
            ) : (
              <div className="my-4 space-y-4">
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400">
                    <Sparkles className="h-3.5 w-3.5" /> Mental Model
                  </div>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                    <InlineCodeText text={current.lesson.mentalModel} />
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
                    <div className="font-bold text-[var(--text-primary)]">Primary Trade-off</div>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      <strong>{current.lesson.tradeOffs[0]?.approach}:</strong>{' '}
                      {current.lesson.tradeOffs[0]?.pros} / Drawback:{' '}
                      {current.lesson.tradeOffs[0]?.cons}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
                    <div className="font-bold text-[var(--text-primary)]">
                      In Production ({current.lesson.productionCases[0]?.company})
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      {current.lesson.productionCases[0]?.detail}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
              <span className="text-[var(--text-muted)]">
                {currentSrs
                  ? `SM-2 Interval: ${currentSrs.intervalDays}d · Ease ${currentSrs.easeFactor}`
                  : 'Unscheduled — rate below to start SM-2 schedule'}
              </span>
              <Link
                to={`/courses/${current.track.slug}/lessons/${current.lesson.slug}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:underline"
              >
                <FlaskConical className="h-3.5 w-3.5" /> Open Interactive Lab →
              </Link>
            </div>
          </div>

          {/* SM-2 Rating Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {RATINGS.map((r) => (
              <button
                key={r.rating}
                type="button"
                onClick={() => handleRate(r.rating)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${r.cls}`}
              >
                <span>
                  <span className="mr-1.5 font-mono opacity-60">[{r.keyHint}]</span>
                  {r.label}
                </span>
                <span className="font-mono text-[11px] opacity-85">
                  {formatIntervalPreview(currentSrs, r.rating)}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setIndex((i) => (i - 1 + deck.length) % deck.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Previous
            </button>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold cursor-pointer"
            >
              {flipped ? 'Show Prompt' : 'Reveal Answer'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIndex((i) => (i + 1) % deck.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              Next <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Session Memory Telemetry & Upcoming Queue */}
        <aside className="xl:sticky xl:top-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Active Recall Deck ({deck.length} Cards)
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3">
              <div className="text-[10px] text-[var(--text-muted)]">Reviewed</div>
              <div className="mt-0.5 font-mono text-base font-extrabold text-[var(--text-primary)]">
                {reviewedThisSession}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3">
              <div className="text-[10px] text-[var(--text-muted)]">Due Queue</div>
              <div className="mt-0.5 font-mono text-base font-extrabold text-amber-600 dark:text-amber-400">
                {dueCount}
              </div>
            </div>
          </div>
          <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Up Next in Queue
            </div>
            {deck.slice(safeIndex + 1, safeIndex + 6).map((item, offset) => (
              <button
                key={`${item.track.id}-${item.lesson.id}`}
                type="button"
                onClick={() => {
                  setIndex((safeIndex + 1 + offset) % deck.length);
                  setFlipped(false);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-3 py-2 text-left text-xs hover:border-[var(--accent-primary)] cursor-pointer"
              >
                <span className="truncate font-semibold text-[var(--text-primary)]">
                  {item.lesson.title}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                  {item.track.shortTitle}
                </span>
              </button>
            ))}
          </div>
        </aside>
        </div>
      )}
    </div>
  );
};
