import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FlaskConical,
  Layers,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { ALL_TRACKS, getModuleForTrack, getTrackBySlug } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';
import { InlineCodeText } from '@/components/lesson/InlineCodeText';

type DeckFilter = 'all' | 'saved' | 'completed';

export const FlashcardReviewPage: React.FC = () => {
  const { trackSlug } = useParams<{ trackSlug?: string }>();
  const track = (trackSlug ? getTrackBySlug(trackSlug) : undefined) ?? ALL_TRACKS[0];

  const { progress } = useLearning();
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState<string[]>([]);

  const deck = useMemo(() => {
    return track.lessons.filter((lesson) => {
      if (moduleFilter !== 'all' && lesson.moduleId !== moduleFilter) return false;
      if (filter === 'saved') return progress.bookmarks.includes(lesson.slug);
      if (filter === 'completed') return progress.completedLessons.includes(lesson.slug);
      return true;
    });
  }, [track, filter, moduleFilter, progress.bookmarks, progress.completedLessons]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const current = deck[safeIndex];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [filter, moduleFilter, track.slug]);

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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deck.length]);

  const markKnown = () => {
    if (!current) return;
    setKnownIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    setIndex((i) => (deck.length > 0 ? (i + 1) % deck.length : 0));
    setFlipped(false);
  };

  const savedInTrack = track.lessons.filter((l) => progress.bookmarks.includes(l.slug)).length;
  const doneInTrack = track.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
            <Layers className="h-3.5 w-3.5" /> {track.shortTitle.toUpperCase()} · ACTIVE RECALL
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {track.shortTitle} Flashcard Review
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Press{' '}
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]">
              Space
            </kbd>{' '}
            to flip,{' '}
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]">
              ←
            </kbd>{' '}
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]">
              →
            </kbd>{' '}
            to navigate.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-mono">
          Session Mastery: <strong>{knownIds.length}</strong> / {deck.length}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: `All (${track.lessons.length})` },
              { id: 'saved', label: `Saved (${savedInTrack})` },
              { id: 'completed', label: `Completed (${doneInTrack})` },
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
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          aria-label="Filter deck by module"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
        >
          <option value="all">All Modules</option>
          {track.modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.order}. {m.title}
            </option>
          ))}
        </select>
      </div>

      {!current ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No concepts match this filter yet.
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Save bookmarks or complete lessons to build a custom review deck, or switch back to All.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setModuleFilter('all');
            }}
            className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Show All {track.lessons.length} Concepts
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setFlipped((f) => !f);
            }}
            className="min-h-[310px] rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm hover:border-[var(--accent-primary)]/60 transition-all flex flex-col justify-between cursor-pointer"
            aria-label="Flashcard — click to flip"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-[var(--accent-primary)]">
                CARD {safeIndex + 1} / {deck.length} · {getModuleForTrack(track, current.moduleId)?.title}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                <RotateCw className="h-3 w-3" />
                {flipped ? 'ANSWER / MENTAL MODEL' : 'PROMPT (CLICK TO FLIP)'}
              </span>
            </div>

            {!flipped ? (
              <div className="my-8 space-y-3 text-center">
                <span className="inline-block rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                  {current.difficulty} · {current.tags.slice(0, 3).join(' · ')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                  {current.title}
                </h2>
                <p className="mx-auto max-w-xl text-sm text-[var(--text-secondary)]">
                  {current.subtitle}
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
                    <InlineCodeText text={current.mentalModel} />
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
                    <div className="font-bold text-[var(--text-primary)]">Primary Trade-off</div>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      <strong>{current.tradeOffs[0]?.approach}:</strong>{' '}
                      {current.tradeOffs[0]?.pros} / Drawback: {current.tradeOffs[0]?.cons}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-3.5">
                    <div className="font-bold text-[var(--text-primary)]">
                      In Production ({current.productionCases[0]?.company})
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      {current.productionCases[0]?.detail}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
              <span className="text-[var(--text-muted)]">
                {knownIds.includes(current.id) ? '✓ Marked known this session' : 'Click card to flip'}
              </span>
              <Link
                to={`/courses/${track.slug}/lessons/${current.slug}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:underline"
              >
                <FlaskConical className="h-3.5 w-3.5" /> Open Interactive Lab →
              </Link>
            </div>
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold cursor-pointer"
              >
                {flipped ? 'Show Prompt' : 'Reveal Answer'}
              </button>
              <button
                type="button"
                onClick={markKnown}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:opacity-95 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Know It &amp; Next
              </button>
            </div>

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
      )}
    </div>
  );
};
