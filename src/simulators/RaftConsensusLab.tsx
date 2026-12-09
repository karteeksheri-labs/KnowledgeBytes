import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas, type TopologyEdge } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  appendRaftEntry,
  createInitialRaftCluster,
  majorityThreshold,
  triggerRaftElection,
  type RaftNode,
} from './engines/raftEngine';
import { Crown, GitBranch, Plus, Skull, RefreshCw } from 'lucide-react';

export const RaftConsensusLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [nodes, setNodes] = useState<RaftNode[]>(createInitialRaftCluster);
  const [partitioned, setPartitioned] = useState(false);
  const [statusText, setStatusText] = useState(
    '5-node Raft cluster healthy (Term 1, Node 1 is Leader). Kill the leader or split the network!'
  );

  const leader = nodes.find((n) => n.role === 'leader');
  const maxTerm = Math.max(...nodes.map((n) => n.term));
  const quorum = majorityThreshold(nodes.length);

  const killLeader = () => {
    if (!leader) {
      setStatusText('No active Leader to kill. Run an election on a healthy follower.');
      return;
    }
    setNodes((prev) =>
      prev.map((n) => (n.id === leader.id ? { ...n, role: 'dead' } : n))
    );
    setStatusText(`Killed ${leader.label}! Heartbeats stopped — click "Run Election (Group A)" to elect a new leader.`);
  };

  const runElection = (preferredGroup?: 'A' | 'B') => {
    const candidate =
      nodes.find(
        (n) =>
          n.role !== 'dead' &&
          n.role !== 'leader' &&
          (preferredGroup ? n.partitionGroup === preferredGroup : true)
      ) ?? nodes.find((n) => n.role !== 'dead');

    if (!candidate) return;
    const res = triggerRaftElection(nodes, candidate.id);
    setNodes(res.nodes);
    if (res.elected && maxTerm >= 1) completeExperiment(lesson.slug, 'exp-raft-1');
    if (!res.elected && partitioned) completeExperiment(lesson.slug, 'exp-raft-2');
    setStatusText(res.reason);
  };

  const togglePartition = () => {
    const nextPart = !partitioned;
    setPartitioned(nextPart);
    if (nextPart) {
      // Split: n1, n2 in minority Group B (2 nodes); n3, n4, n5 in majority Group A (3 nodes)
      setNodes((prev) =>
        prev.map((n, idx) => ({
          ...n,
          partitionGroup: idx < 2 ? 'B' : 'A',
        }))
      );
      setStatusText(
        'Network Partitioned: Group A (Nodes 3,4,5 = quorum 3) vs Group B (Nodes 1,2 = minority 2).'
      );
    } else {
      // Heal partition & sync logs to highest committed
      const highestLog = Math.max(...nodes.map((n) => n.logLength));
      setNodes((prev) =>
        prev.map((n) => ({
          ...n,
          partitionGroup: 'A',
          logLength: n.role === 'dead' ? n.logLength : highestLog,
          term: maxTerm,
          role: n.role === 'dead' ? 'dead' : n.id === leader?.id ? 'leader' : 'follower',
        }))
      );
      setStatusText('Partition healed! Minority nodes caught up to latest Term and log index.');
    }
  };

  const appendLog = () => {
    const res = appendRaftEntry(nodes);
    setNodes(res.nodes);
    if (res.committed && partitioned) completeExperiment(lesson.slug, 'exp-raft-3');
    setStatusText(res.note);
  };

  const reviveNode = (id: string) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, role: 'follower', term: maxTerm } : n))
    );
    setStatusText(`Revived ${id.toUpperCase()} as Follower.`);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Raft Consensus & Leader Election Simulator"
      subtitle="Kill leaders, split the 5-node cluster into 2 vs. 3 partitions, and verify quorum commit safety"
      experiments={lesson.experiments}
      onReset={() => {
        setNodes(createInitialRaftCluster());
        setPartitioned(false);
        setStatusText('Reset 5-node Raft cluster to Term 1.');
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Current Term', value: `Term ${maxTerm}` },
        {
          label: 'Active Leader',
          value: leader ? leader.label : 'NONE (Electing)',
          tone: leader ? 'good' : 'warn',
        },
        { label: 'Quorum Required', value: `${quorum} / ${nodes.length} nodes` },
        {
          label: 'Network',
          value: partitioned ? 'Split (3 vs 2)' : 'Connected',
          tone: partitioned ? 'warn' : 'good',
        },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={killLeader}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 cursor-pointer"
          >
            <Skull className="h-3.5 w-3.5" /> Kill Leader
          </button>

          <button
            type="button"
            onClick={() => runElection('A')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <Crown className="h-3.5 w-3.5" /> Run Election (Group A)
          </button>

          {partitioned && (
            <button
              type="button"
              onClick={() => runElection('B')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
            >
              Try Election in Minority (Group B)
            </button>
          )}

          <button
            type="button"
            onClick={appendLog}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Append Log Entry
          </button>

          <button
            type="button"
            onClick={togglePartition}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <GitBranch className="h-3.5 w-3.5" />
            {partitioned ? 'Heal Partition' : 'Partition (2 vs 3)'}
          </button>
        </div>

        <TopologyCanvas
          height={220}
          viewBoxHeight={230}
          ariaLabel="5-node Raft consensus heartbeat and partition topology"
          nodes={nodes.map((n, idx) => {
            const coords = [
              { x: 380, y: 40 },
              { x: 600, y: 95 },
              { x: 520, y: 185 },
              { x: 240, y: 185 },
              { x: 160, y: 95 },
            ][idx];
            return {
              id: n.id,
              x: coords.x,
              y: coords.y,
              label: `${n.label}${n.role === 'leader' ? ' 👑' : ''}`,
              sublabel: `T${n.term} · Log #${n.logLength}`,
              status:
                n.role === 'dead'
                  ? 'offline'
                  : n.role === 'leader'
                  ? 'healthy'
                  : n.role === 'candidate'
                  ? 'warn'
                  : 'accent',
              badge: partitioned ? `Grp ${n.partitionGroup}` : undefined,
            };
          })}
          edges={
            leader
              ? nodes
                  .filter((n) => n.id !== leader.id)
                  .map((n): TopologyEdge => {
                    const reachable =
                      n.role !== 'dead' && n.partitionGroup === leader.partitionGroup;
                    return {
                      from: leader.id,
                      to: n.id,
                      active: reachable,
                      dashed: !reachable,
                      tone: reachable ? 'success' : 'error',
                    };
                  })
              : []
          }
        />

        <div className="grid gap-3 sm:grid-cols-5">
          {nodes.map((node) => (
            <div
              key={node.id}
              className={`rounded-xl border-2 p-3 transition-all ${
                node.role === 'dead'
                  ? 'border-rose-500/40 bg-rose-500/5 opacity-55'
                  : node.role === 'leader'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : node.role === 'candidate'
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{node.label}</span>
                {partitioned && (
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      node.partitionGroup === 'A'
                        ? 'bg-blue-500/15 text-blue-600'
                        : 'bg-amber-500/15 text-amber-600'
                    }`}
                  >
                    Grp {node.partitionGroup}
                  </span>
                )}
              </div>

              <div className="mt-2 font-mono text-xs font-bold uppercase">
                {node.role === 'leader' && '👑 LEADER'}
                {node.role === 'follower' && 'FOLLOWER'}
                {node.role === 'candidate' && 'CANDIDATE (STUCK)'}
                {node.role === 'dead' && '💀 DEAD'}
              </div>

              <div className="mt-1 text-[11px] font-mono text-[var(--text-secondary)]">
                Term: {node.term} · Log: #{node.logLength}
              </div>

              {node.role === 'dead' && (
                <button
                  type="button"
                  onClick={() => reviveNode(node.id)}
                  className="mt-2 inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" /> Revive
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};
