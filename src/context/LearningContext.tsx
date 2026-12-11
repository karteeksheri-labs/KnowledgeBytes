import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  computeStudyStreak,
  getLocalDateKey,
  isCardDue,
  scheduleSrsReview,
  type ReviewRating,
  type SrsCardState,
} from '@/utils/spacedRepetition';

export type Theme = 'light' | 'dark';
export type ConfidenceLevel = 'guessing' | 'unsure' | 'certain';
export type LearningDepth = 'beginner' | 'full';

export interface LearningProgress {
  completedLessons: string[];
  completedExperiments: Record<string, string[]>;
  quizAnswers: Record<string, Record<string, number>>;
  quizConfidence: Record<string, Record<string, ConfidenceLevel>>;
  predictAnswers: Record<string, number>;
  srsCards: Record<string, SrsCardState>;
  learningDepth: LearningDepth;
  trackDepthOverrides: Record<string, LearningDepth>;
  dailyActivity: Record<string, number>;
  bookmarks: string[];
  notes: Record<string, string>;
  lastVisitedSlug: string | null;
  lastVisitedTrackSlug: string | null;
}

interface LearningContextValue {
  theme: Theme;
  toggleTheme: () => void;
  progress: LearningProgress;
  toggleLessonComplete: (slug: string) => void;
  markExperimentDone: (lessonSlug: string, experimentId: string) => void;
  completeExperiment: (lessonSlug: string, experimentId: string) => void;
  recentlyCompletedExp: { lessonSlug: string; experimentId: string } | null;
  recordQuizAnswer: (lessonSlug: string, questionId: string, optionIndex: number, isCorrect?: boolean) => void;
  recordQuizConfidence: (lessonSlug: string, questionId: string, confidence: ConfidenceLevel) => void;
  resetLessonQuiz: (lessonSlug: string) => void;
  recordPrediction: (lessonSlug: string, optionIndex: number) => void;
  rateFlashcard: (slug: string, rating: ReviewRating) => void;
  setLearningDepth: (depth: LearningDepth) => void;
  getEffectiveDepth: (trackSlug?: string, trackDefault?: LearningDepth) => LearningDepth;
  setTrackLearningDepth: (depth: LearningDepth, trackSlug?: string) => void;
  toggleBookmark: (slug: string) => void;
  setLessonNote: (slug: string, note: string) => void;
  setLastVisited: (slug: string, trackSlug?: string) => void;
  currentStreakDays: number;
  todayActions: number;
  dailyGoal: number;
  dueCardSlugs: string[];
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isShortcutsOpen: boolean;
  setIsShortcutsOpen: (open: boolean) => void;
}

const STORAGE_KEY_V2 = 'kb_learning_progress_v2';
const LEGACY_STORAGE_KEY_V1 = 'kb_learning_progress_v1';
const THEME_KEY = 'kb_theme';
const DAILY_GOAL = 5;

const defaultProgress: LearningProgress = {
  completedLessons: [],
  completedExperiments: {},
  quizAnswers: {},
  quizConfidence: {},
  predictAnswers: {},
  srsCards: {},
  learningDepth: 'full',
  trackDepthOverrides: {},
  dailyActivity: {},
  bookmarks: [],
  notes: {},
  lastVisitedSlug: null,
  lastVisitedTrackSlug: null,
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

function parseProgressPayload(raw: string): LearningProgress {
  const parsed = JSON.parse(raw) as Partial<LearningProgress>;
  return {
    completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
    completedExperiments: parsed.completedExperiments ?? {},
    quizAnswers: parsed.quizAnswers ?? {},
    quizConfidence: parsed.quizConfidence ?? {},
    predictAnswers: parsed.predictAnswers ?? {},
    srsCards: parsed.srsCards ?? {},
    learningDepth: parsed.learningDepth === 'beginner' ? 'beginner' : 'full',
    trackDepthOverrides: parsed.trackDepthOverrides ?? {},
    dailyActivity: parsed.dailyActivity ?? {},
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    notes: parsed.notes ?? {},
    lastVisitedSlug: typeof parsed.lastVisitedSlug === 'string' ? parsed.lastVisitedSlug : null,
    lastVisitedTrackSlug:
      typeof parsed.lastVisitedTrackSlug === 'string' ? parsed.lastVisitedTrackSlug : null,
  };
}

function loadInitialProgress(): LearningProgress {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) return parseProgressPayload(rawV2);

    const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = parseProgressPayload(rawV1);
      // Seed SM-2 cards for previously completed lessons so spaced repetition works right away
      const now = Date.now();
      const seededSrs: Record<string, SrsCardState> = {};
      for (const slug of migrated.completedLessons) {
        seededSrs[slug] = scheduleSrsReview(undefined, 2, now - 25 * 60 * 60 * 1000);
      }
      return { ...migrated, srsCards: seededSrs };
    }
  } catch {
    // ignore
  }
  return defaultProgress;
}

function incrementTodayActivity(prev: Record<string, number>): Record<string, number> {
  const today = getLocalDateKey();
  return {
    ...prev,
    [today]: (prev[today] ?? 0) + 1,
  };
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
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(progress));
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
      const nextCompleted = exists
        ? prev.completedLessons.filter((s) => s !== slug)
        : [...prev.completedLessons, slug];

      let nextSrs = prev.srsCards;
      if (!exists && !prev.srsCards[slug]) {
        nextSrs = {
          ...prev.srsCards,
          [slug]: scheduleSrsReview(undefined, 2, Date.now()),
        };
      }

      return {
        ...prev,
        completedLessons: nextCompleted,
        srsCards: nextSrs,
        dailyActivity: exists ? prev.dailyActivity : incrementTodayActivity(prev.dailyActivity),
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
        dailyActivity: exists ? prev.dailyActivity : incrementTodayActivity(prev.dailyActivity),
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
        dailyActivity: incrementTodayActivity(prev.dailyActivity),
      };
    });
  }, []);

  const recordQuizAnswer = useCallback(
    (lessonSlug: string, questionId: string, optionIndex: number, isCorrect?: boolean) => {
      setProgress((prev) => {
        const confidence = prev.quizConfidence[lessonSlug]?.[questionId];
        let nextSrs = prev.srsCards;
        // High-confidence error (hypercorrection) schedules immediate spaced review
        if (isCorrect === false && confidence === 'certain') {
          nextSrs = {
            ...prev.srsCards,
            [lessonSlug]: scheduleSrsReview(prev.srsCards[lessonSlug], 0, Date.now() - 15 * 60 * 1000),
          };
        }

        return {
          ...prev,
          quizAnswers: {
            ...prev.quizAnswers,
            [lessonSlug]: {
              ...(prev.quizAnswers[lessonSlug] ?? {}),
              [questionId]: optionIndex,
            },
          },
          srsCards: nextSrs,
          dailyActivity: incrementTodayActivity(prev.dailyActivity),
        };
      });
    },
    []
  );

  const recordQuizConfidence = useCallback(
    (lessonSlug: string, questionId: string, confidence: ConfidenceLevel) => {
      setProgress((prev) => ({
        ...prev,
        quizConfidence: {
          ...prev.quizConfidence,
          [lessonSlug]: {
            ...(prev.quizConfidence[lessonSlug] ?? {}),
            [questionId]: confidence,
          },
        },
      }));
    },
    []
  );

  const resetLessonQuiz = useCallback((lessonSlug: string) => {
    setProgress((prev) => {
      const next = { ...prev.quizAnswers };
      const nextConf = { ...prev.quizConfidence };
      delete next[lessonSlug];
      delete nextConf[lessonSlug];
      return { ...prev, quizAnswers: next, quizConfidence: nextConf };
    });
  }, []);

  const recordPrediction = useCallback((lessonSlug: string, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      predictAnswers: {
        ...prev.predictAnswers,
        [lessonSlug]: optionIndex,
      },
      dailyActivity: incrementTodayActivity(prev.dailyActivity),
    }));
  }, []);

  const rateFlashcard = useCallback((slug: string, rating: ReviewRating) => {
    setProgress((prev) => ({
      ...prev,
      srsCards: {
        ...prev.srsCards,
        [slug]: scheduleSrsReview(prev.srsCards[slug], rating, Date.now()),
      },
      dailyActivity: incrementTodayActivity(prev.dailyActivity),
    }));
  }, []);

  const setLearningDepth = useCallback((learningDepth: LearningDepth) => {
    setProgress((prev) => ({ ...prev, learningDepth }));
  }, []);

  const getEffectiveDepth = useCallback(
    (trackSlug?: string, trackDefault?: LearningDepth): LearningDepth => {
      if (trackSlug && progress.trackDepthOverrides[trackSlug]) {
        return progress.trackDepthOverrides[trackSlug];
      }
      if (trackDefault) return trackDefault;
      return progress.learningDepth;
    },
    [progress.trackDepthOverrides, progress.learningDepth]
  );

  const setTrackLearningDepth = useCallback((depth: LearningDepth, trackSlug?: string) => {
    setProgress((prev) => ({
      ...prev,
      learningDepth: depth,
      trackDepthOverrides: trackSlug
        ? { ...prev.trackDepthOverrides, [trackSlug]: depth }
        : prev.trackDepthOverrides,
    }));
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

  const setLastVisited = useCallback((slug: string, trackSlug?: string) => {
    setProgress((prev) => {
      const nextTrack = trackSlug ?? prev.lastVisitedTrackSlug;
      if (prev.lastVisitedSlug === slug && prev.lastVisitedTrackSlug === nextTrack) return prev;
      return {
        ...prev,
        lastVisitedSlug: slug,
        lastVisitedTrackSlug: nextTrack,
      };
    });
  }, []);

  const todayKey = getLocalDateKey();
  const todayActions = progress.dailyActivity[todayKey] ?? 0;
  const currentStreakDays = useMemo(
    () => computeStudyStreak(progress.dailyActivity, todayKey),
    [progress.dailyActivity, todayKey]
  );

  const dueCardSlugs = useMemo(() => {
    const now = Date.now();
    return Object.entries(progress.srsCards)
      .filter(([, card]) => isCardDue(card, now))
      .map(([slug]) => slug);
  }, [progress.srsCards]);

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
        recordQuizConfidence,
        resetLessonQuiz,
        recordPrediction,
        rateFlashcard,
        setLearningDepth,
        getEffectiveDepth,
        setTrackLearningDepth,
        toggleBookmark,
        setLessonNote,
        setLastVisited,
        currentStreakDays,
        todayActions,
        dailyGoal: DAILY_GOAL,
        dueCardSlugs,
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
