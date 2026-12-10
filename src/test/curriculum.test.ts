import { describe, expect, it } from 'vitest';
import { ALL_TRACKS } from '@/data/tracksRegistry';

describe('KnowledgeBytes multi-course curriculum integrity', () => {
  it('contains seven active tracks with globally unique lessons and simulators', () => {
    expect(ALL_TRACKS.map(t => t.lessons.length)).toEqual([28, 32, 12, 12, 12, 12, 11]);
    const allLessons = ALL_TRACKS.flatMap((t) => t.lessons);
    expect(allLessons).toHaveLength(119);

    const database = ALL_TRACKS.find(t => t.slug === 'database-internals')!;
    expect(database.modules).toHaveLength(4);
    expect(database.lessons.map(l => l.order)).toEqual(Array.from({ length: 11 }, (_, i) => i + 1));
    expect(database.lessons.at(-1)?.slug).toBe('db-recovery');
    for (const track of ALL_TRACKS.slice(4, 6)) {
      expect(track.modules).toHaveLength(5);
      expect(track.lessons.map(l => l.order)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
    }

    const ids = new Set(allLessons.map((l) => l.id));
    const slugs = new Set(allLessons.map((l) => l.slug));
    const sims = new Set(allLessons.map((l) => l.simulatorId));

    expect(ids.size).toBe(allLessons.length);
    expect(slugs.size).toBe(allLessons.length);
    expect(sims.size).toBe(allLessons.length);
  });

  it('every lesson across all tracks has valid modules, 3+ experiments, trade-offs, and 3 valid quiz questions', () => {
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

  it('every DSA lesson defines learning-science fields (analogy, predict prompt, complexity, code blueprints, feynman prompt)', () => {
    const dsaTrack = ALL_TRACKS.find((t) => t.slug === 'dsa');
    expect(dsaTrack).toBeDefined();
    expect(dsaTrack!.modules).toHaveLength(8);
    expect(dsaTrack!.lessons).toHaveLength(28);

    for (const lesson of dsaTrack!.lessons) {
      expect(lesson.everydayAnalogy).toBeDefined();
      expect(lesson.everydayAnalogy!.mapping.length).toBeGreaterThanOrEqual(3);
      expect(lesson.predictPrompt).toBeDefined();
      expect(lesson.predictPrompt!.correctIndex).toBeGreaterThanOrEqual(0);
      expect(lesson.predictPrompt!.correctIndex).toBeLessThan(lesson.predictPrompt!.options.length);
      expect(lesson.complexity).toBeDefined();
      expect(lesson.feynmanPrompt).toBeTruthy();
      expect(lesson.beginnerSummary).toBeTruthy();
      expect(lesson.codeBlueprints?.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('every System Design lesson defines learning-science fields, architecture profiles, and interview blueprints on case studies', () => {
    const sdTrack = ALL_TRACKS.find((t) => t.slug === 'system-design');
    expect(sdTrack).toBeDefined();
    expect(sdTrack!.modules).toHaveLength(8);
    expect(sdTrack!.lessons).toHaveLength(32);
    expect(sdTrack!.lessons.map((l) => l.order)).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));

    for (const lesson of sdTrack!.lessons) {
      expect(lesson.everydayAnalogy).toBeDefined();
      expect(lesson.everydayAnalogy!.mapping.length).toBeGreaterThanOrEqual(3);
      expect(lesson.predictPrompt).toBeDefined();
      expect(lesson.predictPrompt!.correctIndex).toBeGreaterThanOrEqual(0);
      expect(lesson.predictPrompt!.correctIndex).toBeLessThan(lesson.predictPrompt!.options.length);
      expect(lesson.architectureProfile).toBeDefined();
      expect(Object.keys(lesson.glossary ?? {}).length).toBeGreaterThanOrEqual(4);
      expect(lesson.feynmanPrompt).toBeTruthy();
      expect(lesson.beginnerSummary).toBeTruthy();
      expect(lesson.codeBlueprints?.length).toBeGreaterThanOrEqual(2);
      if (lesson.moduleId === 'case-studies' || lesson.moduleId === 'staff-case-studies') {
        expect(lesson.interviewBlueprint).toBeDefined();
        expect(lesson.interviewBlueprint!.staffDeepDives.length).toBeGreaterThanOrEqual(3);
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
