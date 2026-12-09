import { describe, expect, it } from 'vitest';
import { ALL_TRACKS } from '@/data/tracksRegistry';

describe('KnowledgeBytes multi-course curriculum integrity', () => {
  it('contains System Design (18 lessons) and Computer Hardware (12 lessons) with unique ids, slugs, and simulatorIds', () => {
    expect(ALL_TRACKS).toHaveLength(2);
    const allLessons = ALL_TRACKS.flatMap((t) => t.lessons);
    expect(allLessons).toHaveLength(30);

    const ids = new Set(allLessons.map((l) => l.id));
    const slugs = new Set(allLessons.map((l) => l.slug));
    const sims = new Set(allLessons.map((l) => l.simulatorId));

    expect(ids.size).toBe(30);
    expect(slugs.size).toBe(30);
    expect(sims.size).toBe(30);
  });

  it('every lesson across all tracks has valid modules, 3 experiments, trade-offs, and 3 valid quiz questions', () => {
    for (const track of ALL_TRACKS) {
      const moduleIds = new Set(track.modules.map((m) => m.id));
      for (const lesson of track.lessons) {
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
    }
  });

  it('every hardware lesson defines rich 3D anatomy and sub-parts, and all graph edges match slugs', () => {
    const hwTrack = ALL_TRACKS.find((t) => t.slug === 'computer-hardware');
    expect(hwTrack).toBeDefined();
    for (const lesson of hwTrack!.lessons) {
      expect(lesson.hardwareAnatomy).toBeDefined();
      expect(lesson.hardwareAnatomy!.subParts.length).toBeGreaterThanOrEqual(4);
      expect(lesson.hardwareAnatomy!.failureSymptoms.length).toBeGreaterThanOrEqual(3);
    }

    for (const track of ALL_TRACKS) {
      const slugs = new Set(track.lessons.map((l) => l.slug));
      for (const edge of track.graphEdges) {
        expect(slugs.has(edge.from)).toBe(true);
        expect(slugs.has(edge.to)).toBe(true);
      }
    }
  });
});
