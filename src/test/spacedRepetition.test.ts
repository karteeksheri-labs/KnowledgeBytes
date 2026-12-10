import { describe, expect, it } from 'vitest';
import {
  computeStudyStreak,
  formatIntervalPreview,
  getMemoryStrength,
  getRecommendedNextLesson,
  isCardDue,
  scheduleSrsReview,
} from '@/utils/spacedRepetition';
import { dsaTrack } from '@/data/dsaTrack';

describe('SM-2 Spaced Repetition & Cognitive Helpers', () => {
  it('progresses intervals on Good/Easy and resets on Again while clamping easeFactor >= 1.3', () => {
    const t0 = 1_700_000_000_000;
    const c1 = scheduleSrsReview(undefined, 2, t0);
    expect(c1.intervalDays).toBe(1);
    expect(c1.repetitions).toBe(1);
    expect(isCardDue(c1, t0)).toBe(false);
    expect(isCardDue(c1, t0 + 25 * 3600 * 1000)).toBe(true);

    const c2 = scheduleSrsReview(c1, 2, t0);
    expect(c2.intervalDays).toBe(3);

    const c3 = scheduleSrsReview(c2, 3, t0);
    expect(c3.intervalDays).toBeGreaterThan(3);
    expect(c3.easeFactor).toBeGreaterThan(2.5);

    let lapsed = c3;
    for (let i = 0; i < 10; i++) {
      lapsed = scheduleSrsReview(lapsed, 0, t0);
    }
    expect(lapsed.intervalDays).toBe(0);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it('computes Ebbinghaus memory decay over elapsed days and formats previews', () => {
    const t0 = 1_700_000_000_000;
    const card = scheduleSrsReview(undefined, 2, t0);
    expect(getMemoryStrength(undefined, t0)).toBe(0);
    expect(getMemoryStrength(card, t0)).toBe(100);
    expect(getMemoryStrength(card, t0 + 3 * 86_400_000)).toBeLessThan(30);

    expect(formatIntervalPreview(undefined, 0)).toBe('10m');
    expect(formatIntervalPreview(undefined, 1)).toBe('12h');
    expect(formatIntervalPreview(undefined, 2)).toBe('1d');
    expect(formatIntervalPreview(undefined, 3)).toBe('4d');
  });

  it('computes consecutive study streak ending today or yesterday', () => {
    expect(
      computeStudyStreak(
        { '2026-12-08': 2, '2026-12-09': 4, '2026-12-10': 1 },
        '2026-12-10'
      )
    ).toBe(3);

    expect(
      computeStudyStreak(
        { '2026-12-08': 2, '2026-12-09': 4 },
        '2026-12-10'
      )
    ).toBe(2);

    expect(computeStudyStreak({ '2026-12-07': 2 }, '2026-12-10')).toBe(0);
  });

  it('selects ZPD recommended next lesson respecting prerequisite graph edges', () => {
    const first = getRecommendedNextLesson(dsaTrack, [], {});
    expect(first.slug).toBe('big-o-time-space-complexity');

    const afterBigO = getRecommendedNextLesson(dsaTrack, ['big-o-time-space-complexity'], {});
    expect(afterBigO.slug).toBe('bit-manipulation-binary-math');
  });
});
