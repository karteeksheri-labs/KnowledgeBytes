import type { ConceptLesson, Track } from '@/types/course';
import { artificialIntelligenceTrack } from './artificialIntelligenceTrack';
import { dsaTrack } from './dsaTrack';
import { systemDesignTrack } from './systemDesignTrack';
import { computerHardwareTrack } from './computerHardwareTrack';
import { hpcTrack } from './hpcTrack';
import { operatingSystemsTrack } from './operatingSystemsTrack';
import { inferenceTrack } from './inferenceTrack';

import { databaseTrack } from './databaseTrack';

export const ALL_TRACKS: Track[] = [
  artificialIntelligenceTrack,
  dsaTrack,
  systemDesignTrack,
  computerHardwareTrack,
  hpcTrack,
  operatingSystemsTrack,
  inferenceTrack,
  databaseTrack,
];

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
