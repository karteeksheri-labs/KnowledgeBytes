import { describe, expect, it } from 'vitest';
import { ALL_TRACKS } from '@/data/tracksRegistry';
import { AI_TERMINOLOGY_CATEGORIES, AI_TERMINOLOGY_ENTRIES } from '@/data/ai/aiTerminologyData';

describe('KnowledgeBytes multi-course curriculum integrity', () => {
  it('contains eight active tracks with globally unique lessons and simulators', () => {
    expect(ALL_TRACKS.map(t => t.lessons.length)).toEqual([20, 28, 32, 12, 20, 12, 12, 11]);
    const allLessons = ALL_TRACKS.flatMap((t) => t.lessons);
    expect(allLessons).toHaveLength(147);

    const database = ALL_TRACKS.find(t => t.slug === 'database-internals')!;
    expect(database.modules).toHaveLength(4);
    expect(database.lessons.map(l => l.order)).toEqual(Array.from({ length: 11 }, (_, i) => i + 1));
    expect(database.lessons.at(-1)?.slug).toBe('db-recovery');
    for (const slug of ['operating-systems', 'distributed-ai-infra'] as const) {
      const track = ALL_TRACKS.find(t => t.slug === slug)!;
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

  it('every lesson across all tracks has valid modules, 3+ experiments, trade-offs, 3 valid unique quiz questions, and full learning-science parity', () => {
    for (const track of ALL_TRACKS) {
      const moduleIds = new Set(track.modules.map((m) => m.id));
      for (const lesson of track.lessons) {
        const ctx = `${track.slug}/${lesson.slug}`;
        expect(moduleIds.has(lesson.moduleId), ctx).toBe(true);
        expect(lesson.beginnerSummary?.trim().length, ctx).toBeGreaterThan(0);
        expect(lesson.mentalModel?.trim().length, ctx).toBeGreaterThan(0);
        expect(lesson.everydayAnalogy, ctx).toBeDefined();
        expect(lesson.everydayAnalogy!.mapping.length, ctx).toBeGreaterThanOrEqual(3);
        expect(lesson.predictPrompt, ctx).toBeDefined();
        expect(lesson.predictPrompt!.correctIndex, ctx).toBeGreaterThanOrEqual(0);
        expect(lesson.predictPrompt!.correctIndex, ctx).toBeLessThan(lesson.predictPrompt!.options.length);
        expect(lesson.predictPrompt!.reveal?.trim().length, ctx).toBeGreaterThan(0);
        expect(Object.keys(lesson.glossary ?? {}).length, ctx).toBeGreaterThanOrEqual(4);
        expect(lesson.feynmanPrompt?.trim().length, ctx).toBeGreaterThan(0);
        expect(lesson.codeBlueprints?.length, ctx).toBeGreaterThanOrEqual(2);
        expect(lesson.sections.length, ctx).toBeGreaterThanOrEqual(2);
        expect(lesson.sections.some((s) => Boolean(s.callout)), ctx).toBe(true);
        expect(lesson.experiments.length, ctx).toBeGreaterThanOrEqual(3);
        expect(lesson.tradeOffs.length, ctx).toBeGreaterThanOrEqual(2);
        expect(lesson.productionCases.length, ctx).toBeGreaterThanOrEqual(2);
        expect(lesson.quiz, ctx).toHaveLength(3);
        for (const q of lesson.quiz) {
          expect(q.options.length, ctx).toBeGreaterThanOrEqual(3);
          expect(new Set(q.options).size, ctx).toBe(q.options.length);
          expect(q.correctIndex, ctx).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex, ctx).toBeLessThan(q.options.length);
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

  it('every HPC Module 5 optimization lesson defines 4 visual Before/After technique cards and full learning-science fields', () => {
    const hpcTrack = ALL_TRACKS.find((t) => t.slug === 'high-performance-computing');
    expect(hpcTrack).toBeDefined();
    expect(hpcTrack!.modules).toHaveLength(5);
    expect(hpcTrack!.lessons).toHaveLength(20);
    expect(hpcTrack!.lessons.map((l) => l.order)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));

    const optLessons = hpcTrack!.lessons.filter((l) => l.moduleId === 'hpc-optimization');
    expect(optLessons).toHaveLength(8);
    const schematics = new Set<string>();
    for (const lesson of optLessons) {
      expect(lesson.everydayAnalogy).toBeDefined();
      expect(lesson.everydayAnalogy!.mapping.length).toBeGreaterThanOrEqual(3);
      expect(lesson.predictPrompt).toBeDefined();
      expect(lesson.feynmanPrompt).toBeTruthy();
      expect(lesson.codeBlueprints?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.visualTechniques).toHaveLength(4);
      for (const vt of lesson.visualTechniques!) {
        schematics.add(vt.schematic);
      }
    }
    expect(schematics.size).toBe(32);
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

  it('validates the flagship Artificial Intelligence track and 180+ term AI Terminology Encyclopedia', () => {
    const aiTrack = ALL_TRACKS.find((t) => t.slug === 'artificial-intelligence');
    expect(aiTrack).toBeDefined();
    expect(aiTrack!.modules).toHaveLength(7);
    expect(aiTrack!.lessons).toHaveLength(20);
    expect(aiTrack!.lessons.map((l) => l.order)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(aiTrack!.defaultDepth).toBe('beginner');
    expect(aiTrack!.has3DExplorer).toBe(true);

    const aiSlugs = new Set(aiTrack!.lessons.map((l) => l.slug));
    expect(AI_TERMINOLOGY_ENTRIES.length).toBeGreaterThanOrEqual(180);

    const seenTerms = new Set<string>();
    const coveredCats = new Set<string>();
    for (const entry of AI_TERMINOLOGY_ENTRIES) {
      expect(entry.plainEnglish.trim().length).toBeGreaterThan(10);
      expect(entry.deepTechnical.trim().length).toBeGreaterThan(10);
      expect(aiSlugs.has(entry.lessonSlug), entry.term).toBe(true);
      expect(seenTerms.has(entry.term.toLowerCase()), entry.term).toBe(false);
      seenTerms.add(entry.term.toLowerCase());
      coveredCats.add(entry.category);
    }
    for (const cat of AI_TERMINOLOGY_CATEGORIES) {
      expect(coveredCats.has(cat)).toBe(true);
    }
  });
});
