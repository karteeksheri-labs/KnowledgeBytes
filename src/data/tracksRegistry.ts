import type { ConceptLesson, Track } from '@/types/course';
import { dsaTrack } from './dsaTrack';
import { systemDesignTrack, upcomingTracks } from './systemDesignTrack';
import { computerHardwareTrack } from './computerHardwareTrack';
import { hpcTrack } from './hpcTrack';

export const ALL_TRACKS: Track[] = [dsaTrack, systemDesignTrack, computerHardwareTrack, hpcTrack];

export { upcomingTracks };

export function getTrackBySlug(slug: string): Track | undefined {
  return ALL_TRACKS.find((t) => t.slug === slug);
}

export function getTrackLessonBySlug(
  trackSlug: string,
  lessonSlug: string
): { track: Track; lesson: ConceptLesson } | undefined {
  const track = getTrackBySlug(trackSlug);
  if (!track) return undefined;
  const lesson = track.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  return { track, lesson };
}

export function getModuleForTrack(track: Track, moduleId: string) {
  return track.modules.find((m) => m.id === moduleId);
}
