import { describe, expect, it } from 'vitest';
import { searchAllTracks, searchLessons } from '@/utils/search';
import { systemDesignTrack } from '@/data/systemDesignTrack';
import { ALL_TRACKS } from '@/data/tracksRegistry';

describe('searchLessons & searchAllTracks', () => {
  it('returns all lessons for a single track when query is empty', () => {
    const results = searchLessons('', systemDesignTrack);
    expect(results).toHaveLength(18);
  });

  it('returns all 30 lessons across tracks when query is empty and finds cross-track concepts', () => {
    expect(searchAllTracks('', ALL_TRACKS)).toHaveLength(30);

    const raftResults = searchAllTracks('Raft', ALL_TRACKS);
    expect(raftResults[0].lesson.slug).toBe('raft-consensus-leader-election');
    expect(raftResults[0].track.slug).toBe('system-design');

    const vrmResults = searchAllTracks('VRM', ALL_TRACKS);
    expect(vrmResults.some((r) => r.track.slug === 'computer-hardware')).toBe(true);
  });
});
