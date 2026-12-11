import type { ConceptLesson, Track } from '@/types/course';
import { AI_TERMINOLOGY_ENTRIES } from '@/data/ai/aiTerminologyData';

export interface SearchResultItem {
  track: Track;
  lesson: ConceptLesson;
  moduleTitle: string;
  score: number;
}

export function searchLessons(query: string, track: Track): SearchResultItem[] {
  return searchAllTracks(query, [track]);
}

export function searchAllTracks(query: string, tracks: Track[]): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  const results: SearchResultItem[] = [];

  for (const track of tracks) {
    const moduleMap = new Map(track.modules.map((m) => [m.id, m.title]));
    for (const lesson of track.lessons) {
      const moduleTitle = moduleMap.get(lesson.moduleId) ?? '';
      if (!q) {
        results.push({ track, lesson, moduleTitle, score: 1 });
        continue;
      }

      let score = 0;
      if (lesson.title.toLowerCase().includes(q)) score += 10;
      if (lesson.subtitle.toLowerCase().includes(q)) score += 5;
      if (lesson.tags.some((t) => t.toLowerCase().includes(q))) score += 8;
      if (lesson.mentalModel.toLowerCase().includes(q)) score += 4;
      if (lesson.everydayAnalogy?.title.toLowerCase().includes(q)) score += 4;
      if (lesson.beginnerSummary?.toLowerCase().includes(q)) score += 3;
      if (
        lesson.glossary &&
        Object.entries(lesson.glossary).some(
          ([term, def]) => term.toLowerCase().includes(q) || def.toLowerCase().includes(q)
        )
      ) {
        score += 5;
      }
      if (
        lesson.visualTechniques?.some(
          (vt) =>
            vt.name.toLowerCase().includes(q) ||
            vt.bottleneck.toLowerCase().includes(q) ||
            vt.visualExplanation.toLowerCase().includes(q)
        )
      ) {
        score += 5;
      }
      if (moduleTitle.toLowerCase().includes(q)) score += 3;
      if (track.shortTitle.toLowerCase().includes(q) || track.title.toLowerCase().includes(q)) score += 3;
      if (
        lesson.hardwareAnatomy?.subParts.some(
          (sp) =>
            sp.name.toLowerCase().includes(q) || sp.role.toLowerCase().includes(q)
        )
      ) {
        score += 4;
      }
      if (
        lesson.sections.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.paragraphs.some((p) => p.toLowerCase().includes(q))
        )
      ) {
        score += 2;
      }

      if (
        score === 0 &&
        track.id === 'artificial-intelligence' &&
        AI_TERMINOLOGY_ENTRIES.some(
          (entry) =>
            entry.lessonSlug === lesson.slug &&
            (entry.term.toLowerCase().includes(q) ||
              (entry.acronymExpansion?.toLowerCase().includes(q) ?? false) ||
              entry.plainEnglish.toLowerCase().includes(q) ||
              entry.deepTechnical.toLowerCase().includes(q))
        )
      ) {
        score += 1;
      }

      if (score > 0) {
        results.push({ track, lesson, moduleTitle, score });
      }
    }
  }

  return results.sort((a, b) => b.score - a.score || a.lesson.order - b.lesson.order);
}
