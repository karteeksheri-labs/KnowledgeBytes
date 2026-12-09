import type { ConceptLesson, Track } from '@/types/course';

export interface SearchResultItem {
  lesson: ConceptLesson;
  moduleTitle: string;
  score: number;
}

export function searchLessons(query: string, track: Track): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  const moduleMap = new Map(track.modules.map((m) => [m.id, m.title]));

  if (!q) {
    return track.lessons.map((lesson) => ({
      lesson,
      moduleTitle: moduleMap.get(lesson.moduleId) ?? '',
      score: 1,
    }));
  }

  const scored: SearchResultItem[] = [];
  for (const lesson of track.lessons) {
    const moduleTitle = moduleMap.get(lesson.moduleId) ?? '';
    let score = 0;

    if (lesson.title.toLowerCase().includes(q)) score += 10;
    if (lesson.subtitle.toLowerCase().includes(q)) score += 5;
    if (lesson.tags.some((t) => t.toLowerCase().includes(q))) score += 8;
    if (lesson.mentalModel.toLowerCase().includes(q)) score += 4;
    if (moduleTitle.toLowerCase().includes(q)) score += 3;
    if (
      lesson.sections.some(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.paragraphs.some((p) => p.toLowerCase().includes(q))
      )
    ) {
      score += 2;
    }

    if (score > 0) {
      scored.push({ lesson, moduleTitle, score });
    }
  }

  return scored.sort((a, b) => b.score - a.score || a.lesson.order - b.lesson.order);
}
