import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Search, X } from 'lucide-react';
import { useLearning } from '@/context/LearningContext';
import { searchAllTracks } from '@/utils/search';
import { ALL_TRACKS } from '@/data/tracksRegistry';

export const CommandPalette: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, progress } = useLearning();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const results = useMemo(() => searchAllTracks(query, ALL_TRACKS), [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        const item = results[selectedIndex];
        navigate(`/courses/${item.track.slug}/lessons/${item.lesson.slug}`);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, results, selectedIndex, navigate, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setIsSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Search KnowledgeBytes concepts"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all courses (e.g. Binary Search, Dijkstra, Dynamic Programming, Raft, CPU)..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              No concepts matched &ldquo;{query}&rdquo;. Try &ldquo;CPU&rdquo;, &ldquo;VRAM&rdquo;,
              &ldquo;Raft&rdquo;, or &ldquo;Cache&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const done = progress.completedLessons.includes(item.lesson.slug);
              return (
                <button
                  key={`${item.track.id}-${item.lesson.id}`}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    navigate(`/courses/${item.track.slug}/lessons/${item.lesson.slug}`);
                    setIsSearchOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[var(--accent-primary-soft)]' : 'hover:bg-[var(--bg-elevated)]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shrink-0"
                        style={{ backgroundColor: item.track.accentColor }}
                      >
                        {item.track.shortTitle}
                      </span>
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.lesson.title}
                      </span>
                      {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {item.moduleTitle} · {item.lesson.subtitle}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>↑↓ navigate · ↵ open · esc close</span>
          <span>
            {results.length} concepts across {ALL_TRACKS.length} courses
          </span>
        </div>
      </div>
    </div>
  );
};
