export interface ReplicaNodeState {
  id: string;
  label: string;
  version: number;
  value: string;
  lagMs: number;
  healthy: boolean;
}

export interface QuorumWriteResult {
  success: boolean;
  acks: number;
  requiredW: number;
  nodes: ReplicaNodeState[];
  note: string;
}

export interface QuorumReadResult {
  value: string;
  version: number;
  isStale: boolean;
  strongQuorumGuaranteed: boolean;
  respondedNodes: number;
  repairedNodes: string[];
  nodes: ReplicaNodeState[];
}

export function isStrongQuorum(n: number, w: number, r: number): boolean {
  return w + r > n;
}

export function performQuorumWrite(
  nodes: ReplicaNodeState[],
  w: number,
  value: string,
  latestGlobalVersion: number
): QuorumWriteResult {
  const nextVersion = latestGlobalVersion + 1;
  const healthyNodes = nodes.filter((n) => n.healthy);

  if (healthyNodes.length < w) {
    return {
      success: false,
      acks: healthyNodes.length,
      requiredW: w,
      nodes,
      note: `Write rejected: only ${healthyNodes.length} healthy replicas available, need W=${w}.`,
    };
  }

  // Write succeeds on first W healthy replicas immediately; remaining healthy replicas receive async update only if lagMs < 400
  let acks = 0;
  const updated = nodes.map((n) => {
    if (!n.healthy) return n;
    if (acks < w) {
      acks += 1;
      return { ...n, version: nextVersion, value };
    }
    if (n.lagMs <= 250) {
      return { ...n, version: nextVersion, value };
    }
    // Simulated async replication lag leaves this node temporarily behind
    return n;
  });

  return {
    success: true,
    acks,
    requiredW: w,
    nodes: updated,
    note: `Committed v${nextVersion} ("${value}") with ${acks}/${nodes.length} sync ACKs.`,
  };
}

export function performQuorumRead(
  nodes: ReplicaNodeState[],
  r: number,
  latestGlobalVersion: number,
  enableReadRepair: boolean
): QuorumReadResult {
  const healthyNodes = nodes.filter((n) => n.healthy);
  // Pick R healthy nodes; simulate worst-case slowest/lagged selection first when possible so learners can observe stale reads when W+R <= N
  const ordered = [...healthyNodes].sort((a, b) => a.version - b.version);
  const sampled = ordered.slice(0, Math.min(r, ordered.length));

  if (sampled.length === 0) {
    return {
      value: 'UNAVAILABLE',
      version: 0,
      isStale: true,
      strongQuorumGuaranteed: isStrongQuorum(nodes.length, 1, r),
      respondedNodes: 0,
      repairedNodes: [],
      nodes,
    };
  }

  const newestInSample = sampled.reduce((best, cur) => (cur.version > best.version ? cur : best), sampled[0]);
  const isStale = newestInSample.version < latestGlobalVersion;
  const repairedNodes: string[] = [];

  const updatedNodes = enableReadRepair
    ? nodes.map((n) => {
        if (n.healthy && sampled.some((s) => s.id === n.id) && n.version < newestInSample.version) {
          repairedNodes.push(n.label);
          return { ...n, version: newestInSample.version, value: newestInSample.value };
        }
        return n;
      })
    : nodes;

  return {
    value: newestInSample.value,
    version: newestInSample.version,
    isStale,
    strongQuorumGuaranteed: sampled.length >= r && !isStale,
    respondedNodes: sampled.length,
    repairedNodes,
    nodes: updatedNodes,
  };
}
