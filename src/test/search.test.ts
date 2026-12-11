import { describe, expect, it } from 'vitest';
import { searchAllTracks, searchLessons } from '@/utils/search';
import { systemDesignTrack } from '@/data/systemDesignTrack';
import { ALL_TRACKS } from '@/data/tracksRegistry';

describe('searchLessons & searchAllTracks', () => {
  it('returns all lessons for a single track when query is empty', () => {
    const results = searchLessons('', systemDesignTrack);
    expect(results).toHaveLength(32);
  });

  it('returns all 147 lessons across tracks when query is empty and finds cross-track concepts', () => {
    expect(searchAllTracks('', ALL_TRACKS)).toHaveLength(147);

    expect(searchAllTracks('Write skew', ALL_TRACKS)[0].lesson.slug).toBe('db-isolation');
    expect(searchAllTracks('Buffer frame', ALL_TRACKS)[0].lesson.slug).toBe('db-buffers');
    expect(searchAllTracks('Page split', ALL_TRACKS).some(hit => hit.lesson.slug === 'db-btree')).toBe(true);
    expect(searchAllTracks('Page LSN', ALL_TRACKS)[0].lesson.slug).toBe('db-recovery');
    expect(searchAllTracks('NUMA', ALL_TRACKS)[0].lesson.slug).toBe('hpc-opt-numa');
    expect(searchAllTracks('NUMA', ALL_TRACKS).some(hit => hit.lesson.slug === 'hpc-locality')).toBe(true);
    expect(searchAllTracks('High Performance Computing', ALL_TRACKS)).toHaveLength(20);

    expect(searchAllTracks('PagedAttention', ALL_TRACKS)[0].lesson.slug).toBe('ai-pages');
    expect(searchAllTracks('Round robin', ALL_TRACKS).some(hit => hit.lesson.slug === 'os-schedule')).toBe(true);

    const raftResults = searchAllTracks('Raft', ALL_TRACKS);
    expect(raftResults[0].lesson.slug).toBe('raft-consensus-leader-election');
    expect(raftResults[0].track.slug).toBe('system-design');

    const vrmResults = searchAllTracks('VRM', ALL_TRACKS);
    expect(vrmResults.some((r) => r.track.slug === 'computer-hardware')).toBe(true);

    const dijkstraResults = searchAllTracks('Dijkstra', ALL_TRACKS);
    expect(dijkstraResults[0].lesson.slug).toBe('dijkstra-astar-bellman-ford');
    expect(dijkstraResults[0].track.slug).toBe('dsa');

    const knapsackResults = searchAllTracks('Knapsack', ALL_TRACKS);
    expect(knapsackResults[0].lesson.slug).toBe('dp-knapsack-lcs-edit-distance');

    expect(searchAllTracks('Fencing Token', ALL_TRACKS)[0].lesson.slug).toBe(
      'logical-clocks-snowflake-distributed-locks'
    );
    expect(searchAllTracks('Double-Entry Ledger', ALL_TRACKS)[0].lesson.slug).toBe(
      'design-payments-ledger'
    );
    expect(searchAllTracks('HNSW', ALL_TRACKS)[0].lesson.slug).toBe(
      'full-text-search-vector-indexes'
    );
    expect(searchAllTracks('GPUDirect RDMA', ALL_TRACKS)[0].lesson.slug).toBe('hpc-opt-comm');
    expect(searchAllTracks('AoSoA', ALL_TRACKS)[0].lesson.slug).toBe('hpc-opt-layout');
    expect(searchAllTracks('Bank Conflict', ALL_TRACKS)[0].lesson.slug).toBe('hpc-opt-gpu-mem');
    expect(searchAllTracks('GRPO', ALL_TRACKS).some(hit => hit.lesson.slug === 'reasoning-models-test-time-compute')).toBe(true);
    expect(searchAllTracks('Model Context Protocol', ALL_TRACKS).some(hit => hit.lesson.slug === 'ai-agents-tool-use-mcp')).toBe(true);
  });
});
