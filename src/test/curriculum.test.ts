import { describe, expect, it } from 'vitest';
import { systemDesignTrack } from '@/data/systemDesignTrack';

describe('System Design curriculum integrity', () => {
  it('contains 5 modules and 18 lessons with unique ids, slugs, and simulatorIds', () => {
    expect(systemDesignTrack.modules).toHaveLength(5);
    expect(systemDesignTrack.lessons).toHaveLength(18);

    const ids = new Set(systemDesignTrack.lessons.map((l) => l.id));
    const slugs = new Set(systemDesignTrack.lessons.map((l) => l.slug));
    const sims = new Set(systemDesignTrack.lessons.map((l) => l.simulatorId));

    expect(ids.size).toBe(18);
    expect(slugs.size).toBe(18);
    expect(sims.size).toBe(18);
  });

  it('every lesson has 3 valid quiz questions, experiments, trade-offs, and valid moduleId', () => {
    const moduleIds = new Set(systemDesignTrack.modules.map((m) => m.id));
    for (const lesson of systemDesignTrack.lessons) {
      expect(moduleIds.has(lesson.moduleId)).toBe(true);
      expect(lesson.experiments.length).toBeGreaterThanOrEqual(3);
      expect(lesson.tradeOffs.length).toBeGreaterThanOrEqual(2);
      expect(lesson.productionCases.length).toBeGreaterThanOrEqual(2);
      expect(lesson.quiz).toHaveLength(3);
      for (const q of lesson.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('all graph edges reference existing lesson slugs', () => {
    const slugs = new Set(systemDesignTrack.lessons.map((l) => l.slug));
    for (const edge of systemDesignTrack.graphEdges) {
      expect(slugs.has(edge.from)).toBe(true);
      expect(slugs.has(edge.to)).toBe(true);
    }
  });
});
