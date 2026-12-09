import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Box,
  ChevronDown,
  Cpu,
  GitFork,
  Keyboard,
  Layers,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { useLearning } from '@/context/LearningContext';
import { ALL_TRACKS, getTrackBySlug, upcomingTracks } from '@/data/tracksRegistry';

export const TopNav: React.FC = () => {
  const { theme, toggleTheme, progress, setIsSearchOpen, setIsShortcutsOpen } = useLearning();
  const location = useLocation();
  const [coursesOpen, setCoursesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Detect active track from URL (/courses/:trackSlug/...)
  const match = location.pathname.match(/^\/courses\/([^/]+)/);
  const activeTrack =
    (match ? getTrackBySlug(match[1]) : undefined) ?? ALL_TRACKS[0];
  const isInsideCourse = Boolean(match);

  useEffect(() => {
    setCoursesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCoursesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalAllLessons = ALL_TRACKS.reduce((acc, t) => acc + t.lessons.length, 0);
  const completedAllCount = ALL_TRACKS.reduce(
    (acc, t) => acc + t.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length,
    0
  );
  const displayTotal = isInsideCourse ? activeTrack.lessons.length : totalAllLessons;
  const displayCompleted = isInsideCourse
    ? activeTrack.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length
    : completedAllCount;
  const pct = displayTotal > 0 ? Math.round((displayCompleted / displayTotal) * 100) : 0;

  const trackBase = `/courses/${activeTrack.slug}`;
  const isTabActive = (suffix: string) => {
    const target = `${trackBase}${suffix}`;
    if (suffix === '') {
      return location.pathname === trackBase || location.pathname.startsWith(`${trackBase}/lessons/`);
    }
    return location.pathname === target;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-[var(--text-primary)] hover:opacity-90 transition-opacity shrink-0"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shadow-xs">
              <Cpu className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold tracking-tight">KnowledgeBytes</span>
              <span className="hidden sm:inline-block rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                LAB
              </span>
            </div>
          </Link>

          {/* Scalable Multi-Course Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCoursesOpen((o) => !o)}
              aria-expanded={coursesOpen}
              aria-label="Switch course"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap cursor-pointer"
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: activeTrack.accentColor }}
              />
              <span>{isInsideCourse ? activeTrack.shortTitle : 'Courses'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </button>

            {coursesOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-2xl z-50">
                <div className="px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Active Interactive Courses ({ALL_TRACKS.length})
                </div>
                <div className="space-y-1">
                  {ALL_TRACKS.map((track) => {
                    const done = track.lessons.filter((l) =>
                      progress.completedLessons.includes(l.slug)
                    ).length;
                    const isCurrent = isInsideCourse && track.id === activeTrack.id;
                    return (
                      <Link
                        key={track.id}
                        to={`/courses/${track.slug}`}
                        className={`flex items-start justify-between gap-3 rounded-xl p-2.5 transition-colors ${
                          isCurrent
                            ? 'bg-[var(--accent-primary-soft)]'
                            : 'hover:bg-[var(--bg-elevated)]/70'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: track.accentColor }}
                            />
                            <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                              {track.shortTitle}
                            </span>
                            {track.has3DExplorer && (
                              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                                3D
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] line-clamp-1">
                            {track.modules.length} modules · {track.lessons.length} interactive labs
                          </p>
                        </div>
                        <span className="font-mono text-[10px] font-semibold text-[var(--text-muted)] shrink-0">
                          {done}/{track.lessons.length}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-2 border-t border-[var(--border-subtle)] pt-2 px-2.5 pb-1">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Coming Soon
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {upcomingTracks.map((ut) => (
                      <span
                        key={ut.id}
                        className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                      >
                        {ut.title}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Contextual Track Sub-Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1 whitespace-nowrap"
            aria-label="Course navigation"
          >
            <Link
              to={trackBase}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isTabActive('')
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              Roadmap
            </Link>
            {activeTrack.has3DExplorer && (
              <Link
                to={`${trackBase}/explore-3d`}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isTabActive('/explore-3d')
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <Box className="h-3.5 w-3.5 shrink-0" />
                3D PC Teardown
              </Link>
            )}
            <Link
              to={`${trackBase}/graph`}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isTabActive('/graph')
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <GitFork className="h-3.5 w-3.5 shrink-0" />
              Concept Graph
            </Link>
            <Link
              to={`${trackBase}/review`}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isTabActive('/review')
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              Review
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label="Open concept search"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search...</span>
            <kbd className="hidden sm:inline-block rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          <Link
            to={trackBase}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            title="Mastery progress"
          >
            <div className="h-2 w-10 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] font-semibold">
              {displayCompleted}/{displayTotal}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsShortcutsOpen(true)}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <Keyboard className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile & tablet navigation */}
      <nav
        className="flex lg:hidden items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] px-4 py-1.5 whitespace-nowrap"
        aria-label="Mobile navigation"
      >
        <Link
          to={trackBase}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
            isTabActive('')
              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Roadmap
        </Link>
        {activeTrack.has3DExplorer && (
          <Link
            to={`${trackBase}/explore-3d`}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
              isTabActive('/explore-3d')
                ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Teardown
          </Link>
        )}
        <Link
          to={`${trackBase}/graph`}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
            isTabActive('/graph')
              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <GitFork className="h-3.5 w-3.5" />
          Graph
        </Link>
        <Link
          to={`${trackBase}/review`}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
            isTabActive('/review')
              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Review
        </Link>
      </nav>
    </header>
  );
};
