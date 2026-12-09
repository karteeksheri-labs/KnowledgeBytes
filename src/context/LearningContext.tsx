import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

interface LearningProgress {
  completedLessons: string[];
  completedExperiments: Record<string, string[]>;
  quizAnswers: Record<string, Record<string, number>>;
  bookmarks: string[];
  notes: Record<string, string>;
  lastVisitedSlug: string | null;
}

interface LearningContextValue {
  theme: Theme;
  toggleTheme: () => void;
  progress: LearningProgress;
  toggleLessonComplete: (slug: string) => void;
  markExperimentDone: (lessonSlug: string, experimentId: string) => void;
  completeExperiment: (lessonSlug: string, experimentId: string) => void;
  recentlyCompletedExp: { lessonSlug: string; experimentId: string } | null;
  recordQuizAnswer: (lessonSlug: string, questionId: string, optionIndex: number) => void;
  resetLessonQuiz: (lessonSlug: string) => void;
  toggleBookmark: (slug: string) => void;
  setLessonNote: (slug: string, note: string) => void;
  setLastVisited: (slug: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isShortcutsOpen: boolean;
  setIsShortcutsOpen: (open: boolean) => void;
}

const STORAGE_KEY = 'kb_learning_progress_v1';
const THEME_KEY = 'kb_theme';

const defaultProgress: LearningProgress = {
  completedLessons: [],
  completedExperiments: {},
  quizAnswers: {},
  bookmarks: [],
  notes: {},
  lastVisitedSlug: null,
};

const LearningContext = createContext<LearningContextValue | null>(null);

function loadInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore storage failures
  }
  return 'light';
}

function loadInitialProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      completedExperiments: parsed.completedExperiments ?? {},
      quizAnswers: parsed.quizAnswers ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      notes: parsed.notes ?? {},
      lastVisitedSlug: typeof parsed.lastVisitedSlug === 'string' ? parsed.lastVisitedSlug : null,
    };
  } catch {
    return defaultProgress;
  }
}

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(loadInitialTheme);
  const [progress, setProgress] = useState<LearningProgress>(loadInitialProgress);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [recentlyCompletedExp, setRecentlyCompletedExp] = useState<{
    lessonSlug: string;
    experimentId: string;
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleLessonComplete = useCallback((slug: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(slug);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((s) => s !== slug)
          : [...prev.completedLessons, slug],
      };
    });
  }, []);

  const markExperimentDone = useCallback((lessonSlug: string, experimentId: string) => {
    setProgress((prev) => {
      const current = prev.completedExperiments[lessonSlug] ?? [];
      const exists = current.includes(experimentId);
      const updated = exists
        ? current.filter((id) => id !== experimentId)
        : [...current, experimentId];
      return {
        ...prev,
        completedExperiments: {
          ...prev.completedExperiments,
          [lessonSlug]: updated,
        },
      };
    });
  }, []);

  const completeExperiment = useCallback((lessonSlug: string, experimentId: string) => {
    setProgress((prev) => {
      const current = prev.completedExperiments[lessonSlug] ?? [];
      if (current.includes(experimentId)) return prev;
      setRecentlyCompletedExp({ lessonSlug, experimentId });
      setTimeout(() => {
        setRecentlyCompletedExp((cur) =>
          cur?.lessonSlug === lessonSlug && cur?.experimentId === experimentId ? null : cur
        );
      }, 3200);
      return {
        ...prev,
        completedExperiments: {
          ...prev.completedExperiments,
          [lessonSlug]: [...current, experimentId],
        },
      };
    });
  }, []);

  const recordQuizAnswer = useCallback(
    (lessonSlug: string, questionId: string, optionIndex: number) => {
      setProgress((prev) => ({
        ...prev,
        quizAnswers: {
          ...prev.quizAnswers,
          [lessonSlug]: {
            ...(prev.quizAnswers[lessonSlug] ?? {}),
            [questionId]: optionIndex,
          },
        },
      }));
    },
    []
  );

  const resetLessonQuiz = useCallback((lessonSlug: string) => {
    setProgress((prev) => {
      const next = { ...prev.quizAnswers };
      delete next[lessonSlug];
      return { ...prev, quizAnswers: next };
    });
  }, []);

  const toggleBookmark = useCallback((slug: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.includes(slug);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((s) => s !== slug)
          : [...prev.bookmarks, slug],
      };
    });
  }, []);

  const setLessonNote = useCallback((slug: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [slug]: note,
      },
    }));
  }, []);

  const setLastVisited = useCallback((slug: string) => {
    setProgress((prev) =>
      prev.lastVisitedSlug === slug ? prev : { ...prev, lastVisitedSlug: slug }
    );
  }, []);

  return (
    <LearningContext.Provider
      value={{
        theme,
        toggleTheme,
        progress,
        toggleLessonComplete,
        markExperimentDone,
        completeExperiment,
        recentlyCompletedExp,
        recordQuizAnswer,
        resetLessonQuiz,
        toggleBookmark,
        setLessonNote,
        setLastVisited,
        isSearchOpen,
        setIsSearchOpen,
        isShortcutsOpen,
        setIsShortcutsOpen,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
