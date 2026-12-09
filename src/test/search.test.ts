import { describe, expect, it } from 'vitest';
import { searchLessons } from '@/utils/search';
import { systemDesignTrack } from '@/data/systemDesignTrack';

describe('searchLessons', () => {
  it('returns all lessons when query is empty', () => {
    const results = searchLessons('', systemDesignTrack);
    expect(results).toHaveLength(18);
  });

  it('finds relevant lessons by title, tags, or domain terms', () => {
    const raftResults = searchLessons('Raft', systemDesignTrack);
    expect(raftResults[0].lesson.slug).toBe('raft-consensus-leader-election');

    const base62Results = searchLessons('Base62', systemDesignTrack);
    expect(base62Results[0].lesson.slug).toBe('design-url-shortener');
  });
});
