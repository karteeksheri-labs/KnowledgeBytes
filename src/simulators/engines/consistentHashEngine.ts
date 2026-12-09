export interface RingNode {
  id: string;
  label: string;
  color: string;
}

export interface VirtualNodePoint {
  nodeId: string;
  label: string;
  vnodeIndex: number;
  angle: number; // 0 - 360
  color: string;
}

export interface RingKeyItem {
  key: string;
  angle: number;
  assignedNodeId: string;
}

export function hashToAngle(input: string): number {
  // FNV-1a 32-bit hash mapped cleanly to [0, 360)
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const unsigned = hash >>> 0;
  return Number(((unsigned % 36000) / 100).toFixed(2));
}

export function buildVirtualRing(nodes: RingNode[], virtualNodesPerPhysical: number): VirtualNodePoint[] {
  const vnodes: VirtualNodePoint[] = [];
  const count = Math.max(1, virtualNodesPerPhysical);
  for (const node of nodes) {
    for (let i = 0; i < count; i++) {
      vnodes.push({
        nodeId: node.id,
        label: node.label,
        vnodeIndex: i,
        angle: hashToAngle(`${node.id}#vn${i}`),
        color: node.color,
      });
    }
  }
  return vnodes.sort((a, b) => a.angle - b.angle);
}

export function findTargetNode(angle: number, ring: VirtualNodePoint[]): VirtualNodePoint | null {
  if (ring.length === 0) return null;
  for (const vnode of ring) {
    if (vnode.angle >= angle) return vnode;
  }
  return ring[0]; // wrap around 360 -> 0
}

export function assignKeysToRing(keys: string[], ring: VirtualNodePoint[]): RingKeyItem[] {
  return keys.map((key) => {
    const angle = hashToAngle(key);
    const target = findTargetNode(angle, ring);
    return {
      key,
      angle,
      assignedNodeId: target ? target.nodeId : '',
    };
  });
}

export function computeLoadDistribution(
  nodes: RingNode[],
  assignments: RingKeyItem[]
): { counts: Record<string, number>; stdDev: number } {
  const counts: Record<string, number> = {};
  for (const n of nodes) counts[n.id] = 0;
  for (const a of assignments) {
    if (a.assignedNodeId in counts) counts[a.assignedNodeId] += 1;
  }
  if (nodes.length === 0) return { counts, stdDev: 0 };
  const vals = Object.values(counts);
  const mean = vals.reduce((acc, v) => acc + v, 0) / vals.length;
  const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
  return { counts, stdDev: Number(Math.sqrt(variance).toFixed(2)) };
}
