export type RaftRole = 'follower' | 'candidate' | 'leader' | 'dead';

export interface RaftNode {
  id: string;
  label: string;
  role: RaftRole;
  term: number;
  votedFor: string | null;
  logLength: number;
  partitionGroup: 'A' | 'B';
}

export function createInitialRaftCluster(): RaftNode[] {
  return [
    { id: 'n1', label: 'Node 1', role: 'leader', term: 1, votedFor: 'n1', logLength: 3, partitionGroup: 'A' },
    { id: 'n2', label: 'Node 2', role: 'follower', term: 1, votedFor: 'n1', logLength: 3, partitionGroup: 'A' },
    { id: 'n3', label: 'Node 3', role: 'follower', term: 1, votedFor: 'n1', logLength: 3, partitionGroup: 'A' },
    { id: 'n4', label: 'Node 4', role: 'follower', term: 1, votedFor: 'n1', logLength: 3, partitionGroup: 'A' },
    { id: 'n5', label: 'Node 5', role: 'follower', term: 1, votedFor: 'n1', logLength: 3, partitionGroup: 'A' },
  ];
}

export function majorityThreshold(totalNodes: number): number {
  return Math.floor(totalNodes / 2) + 1;
}

export function triggerRaftElection(
  nodes: RaftNode[],
  candidateId: string
): { nodes: RaftNode[]; elected: boolean; reason: string } {
  const candidate = nodes.find((n) => n.id === candidateId);
  if (!candidate || candidate.role === 'dead') {
    return { nodes, elected: false, reason: 'Candidate is offline and cannot run an election.' };
  }

  const nextTerm = Math.max(...nodes.map((n) => n.term)) + 1;
  const quorum = majorityThreshold(nodes.length);

  // Reachable healthy nodes in the same network partition
  const reachableVoters = nodes.filter(
    (n) => n.role !== 'dead' && n.partitionGroup === candidate.partitionGroup
  );

  if (reachableVoters.length < quorum) {
    const stalled = nodes.map((n) =>
      n.id === candidateId
        ? { ...n, role: 'candidate' as const, term: nextTerm, votedFor: candidateId }
        : n
    );
    return {
      nodes: stalled,
      elected: false,
      reason: `Split-brain protection: ${candidate.label} only reached ${reachableVoters.length}/${nodes.length} nodes (needs quorum ${quorum}).`,
    };
  }

  const updated = nodes.map((n) => {
    if (n.role === 'dead') return n;
    if (n.partitionGroup !== candidate.partitionGroup) {
      // Isolated minority leader/followers stay in old term
      return n;
    }
    if (n.id === candidateId) {
      return { ...n, role: 'leader' as const, term: nextTerm, votedFor: candidateId };
    }
    return { ...n, role: 'follower' as const, term: nextTerm, votedFor: candidateId };
  });

  return {
    nodes: updated,
    elected: true,
    reason: `${candidate.label} won Term ${nextTerm} with ${reachableVoters.length}/${nodes.length} votes.`,
  };
}

export function appendRaftEntry(nodes: RaftNode[]): { nodes: RaftNode[]; committed: boolean; note: string } {
  const quorum = majorityThreshold(nodes.length);
  const activeLeaders = nodes.filter((n) => n.role === 'leader');
  if (activeLeaders.length === 0) {
    return { nodes, committed: false, note: 'No active Leader. Client writes fail until election succeeds.' };
  }
  // Pick highest term leader
  const leader = [...activeLeaders].sort((a, b) => b.term - a.term)[0];
  const reachable = nodes.filter((n) => n.role !== 'dead' && n.partitionGroup === leader.partitionGroup);

  if (reachable.length < quorum) {
    return {
      nodes,
      committed: false,
      note: `${leader.label} is in a minority partition (${reachable.length}/${nodes.length}) and cannot commit.`,
    };
  }

  const nextLog = leader.logLength + 1;
  const updated = nodes.map((n) =>
    n.role !== 'dead' && n.partitionGroup === leader.partitionGroup ? { ...n, logLength: nextLog } : n
  );
  return {
    nodes: updated,
    committed: true,
    note: `Committed log index #${nextLog} across ${reachable.length}/${nodes.length} quorum replicas.`,
  };
}
