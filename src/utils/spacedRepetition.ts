import type { ConceptLesson, Track } from '@/types/course';

export type ReviewRating = 0 | 1 | 2 | 3; // 0 = Again, 1 = Hard, 2 = Good, 3 = Easy

export interface SrsCardState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastReviewedAt: number;
  lastRating: ReviewRating;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const TEN_MIN_MS = 10 * 60 * 1000;
const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

/**
 * Schedules the next spaced-repetition review using an SM-2 inspired algorithm.
 */
export function scheduleSrsReview(
  prev: SrsCardState | undefined,
  rating: ReviewRating,
  now = Date.now()
): SrsCardState {
  const prevEf = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;

  let easeFactor = prevEf;
  let intervalDays = prevInterval;
  let repetitions = prevReps;
  let nextReviewAt = now;

  if (rating === 0) {
    // Again: reset streak and schedule quick 10-minute re-test
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((prevEf - 0.2).toFixed(2)));
    nextReviewAt = now + TEN_MIN_MS;
  } else if (rating === 1) {
    // Hard: modest growth or 12h for brand-new card
    repetitions = Math.max(1, prevReps);
    intervalDays = prevReps === 0 ? 0.5 : Math.max(1, Math.round(prevInterval * 1.2));
    easeFactor = Math.max(1.3, Number((prevEf - 0.15).toFixed(2)));
    nextReviewAt = now + (intervalDays === 0.5 ? TWELVE_HOURS_MS : intervalDays * DAY_MS);
  } else if (rating === 2) {
    // Good: standard SM-2 progression
    if (prevReps === 0) {
      intervalDays = 1;
    } else if (prevReps === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.max(2, Math.round(prevInterval * prevEf));
    }
    repetitions = prevReps + 1;
    nextReviewAt = now + intervalDays * DAY_MS;
  } else {
    // Easy: accelerated spacing + ease bonus
    if (prevReps === 0) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(4, Math.round(Math.max(prevInterval, 1) * prevEf * 1.3));
    }
    repetitions = prevReps + 1;
    easeFactor = Math.min(3.0, Number((prevEf + 0.15).toFixed(2)));
    nextReviewAt = now + intervalDays * DAY_MS;
  }

  return {
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewAt,
    lastReviewedAt: now,
    lastRating: rating,
  };
}

/**
 * Estimates current memory retention (0–100%) using an Ebbinghaus exponential decay curve.
 */
export function getMemoryStrength(card: SrsCardState | undefined, now = Date.now()): number {
  if (!card) return 0;
  const elapsedDays = Math.max(0, (now - card.lastReviewedAt) / DAY_MS);
  const stabilityDays = Math.max(1, card.intervalDays * 1.4);
  const retention = Math.exp(-elapsedDays / stabilityDays);
  return Math.max(5, Math.min(100, Math.round(retention * 100)));
}

/**
 * Returns true if the card has been introduced and is due for review at `now`.
 */
export function isCardDue(card: SrsCardState | undefined, now = Date.now()): boolean {
  if (!card) return false;
  return card.nextReviewAt <= now;
}

/**
 * Formats the next scheduled interval for UI rating buttons (e.g. "10m", "12h", "1d", "4d").
 */
export function formatIntervalPreview(
  prev: SrsCardState | undefined,
  rating: ReviewRating
): string {
  const simulated = scheduleSrsReview(prev, rating, 0);
  if (simulated.intervalDays === 0) return '10m';
  if (simulated.intervalDays < 1) return `${Math.round(simulated.intervalDays * 24)}h`;
  return `${simulated.intervalDays}d`;
}

/**
 * Zone of Proximal Development (ZPD) recommender:
 * Picks the earliest incomplete lesson whose prerequisite incoming edges are all satisfied,
 * falling back to the earliest incomplete lesson or the first lesson in the track.
 */
export function getRecommendedNextLesson(
  track: Track,
  completedSlugs: string[],
  srsCards: Record<string, SrsCardState>
): ConceptLesson {
  const completedSet = new Set(completedSlugs);
  const sortedLessons = [...track.lessons].sort((a, b) => a.order - b.order);

  // Build prerequisite map from graphEdges
  const prereqMap = new Map<string, string[]>();
  for (const edge of track.graphEdges) {
    const list = prereqMap.get(edge.to) ?? [];
    list.push(edge.from);
    prereqMap.set(edge.to, list);
  }

  const readyIncomplete = sortedLessons.filter((lesson) => {
    if (completedSet.has(lesson.slug)) return false;
    const prereqs = prereqMap.get(lesson.slug) ?? [];
    return prereqs.every((p) => completedSet.has(p));
  });

  if (readyIncomplete.length > 0) return readyIncomplete[0];

  const anyIncomplete = sortedLessons.find((l) => !completedSet.has(l.slug));
  if (anyIncomplete) return anyIncomplete;

  // All complete: recommend the completed lesson with the weakest memory strength
  let weakest = sortedLessons[0];
  let lowestStrength = Infinity;
  for (const lesson of sortedLessons) {
    const strength = getMemoryStrength(srsCards[lesson.slug]);
    if (strength < lowestStrength) {
      lowestStrength = strength;
      weakest = lesson;
    }
  }
  return weakest;
}

/**
 * Returns YYYY-MM-DD local date string for tracking daily study momentum.
 */
export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Counts consecutive active days ending today (or yesterday if today hasn't had activity yet).
 */
export function computeStudyStreak(
  dailyActivity: Record<string, number>,
  todayIso = getLocalDateKey()
): number {
  const [y, m, d] = todayIso.split('-').map(Number);
  if (!y || !m || !d) return 0;

  const cursor = new Date(y, m - 1, d);
  const todayCount = dailyActivity[todayIso] ?? 0;

  if (todayCount === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (true) {
    const key = getLocalDateKey(cursor);
    if ((dailyActivity[key] ?? 0) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
