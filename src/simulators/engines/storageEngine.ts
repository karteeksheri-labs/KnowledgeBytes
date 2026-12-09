export interface BTreeNode {
  id: string;
  keys: number[];
  children: BTreeNode[];
}

export interface LsmState {
  memTable: number[];
  memTableLimit: number;
  sstables: number[][];
  compactions: number;
  writeAmplification: number;
  diskPagesReadForPointLookup: number;
}

export function insertIntoBTree(root: BTreeNode, key: number, maxKeys = 3): BTreeNode {
  const clone = structuredClone(root) as BTreeNode;

  function insertRec(node: BTreeNode): { promoted?: number; right?: BTreeNode } {
    if (node.children.length === 0) {
      if (!node.keys.includes(key)) {
        node.keys.push(key);
        node.keys.sort((a, b) => a - b);
      }
    } else {
      let idx = 0;
      while (idx < node.keys.length && key > node.keys[idx]) idx++;
      const res = insertRec(node.children[idx]);
      if (res.promoted !== undefined && res.right) {
        node.keys.splice(idx, 0, res.promoted);
        node.children.splice(idx + 1, 0, res.right);
      }
    }

    if (node.keys.length > maxKeys) {
      const mid = Math.floor(node.keys.length / 2);
      const promoted = node.keys[mid];
      const right: BTreeNode = {
        id: `n-${Math.random().toString(36).slice(2, 7)}`,
        keys: node.keys.slice(mid + 1),
        children: node.children.length > 0 ? node.children.slice(mid + 1) : [],
      };
      node.keys = node.keys.slice(0, mid);
      node.children = node.children.length > 0 ? node.children.slice(0, mid + 1) : [];
      return { promoted, right };
    }
    return {};
  }

  const rootRes = insertRec(clone);
  if (rootRes.promoted !== undefined && rootRes.right) {
    return {
      id: `root-${Math.random().toString(36).slice(2, 7)}`,
      keys: [rootRes.promoted],
      children: [clone, rootRes.right],
    };
  }
  return clone;
}

export function createInitialLsmState(memTableLimit = 4): LsmState {
  return {
    memTable: [],
    memTableLimit,
    sstables: [],
    compactions: 0,
    writeAmplification: 1,
    diskPagesReadForPointLookup: 1,
  };
}

export function insertIntoLsm(state: LsmState, key: number): LsmState {
  const memTable = state.memTable.includes(key)
    ? [...state.memTable]
    : [...state.memTable, key].sort((a, b) => a - b);

  let sstables = state.sstables.map((t) => [...t]);
  let compactions = state.compactions;

  if (memTable.length >= state.memTableLimit) {
    sstables = [memTable, ...sstables];
    const flushedMem: number[] = [];
    if (sstables.length >= 4) {
      const merged = Array.from(new Set(sstables.flat())).sort((a, b) => a - b);
      sstables = [merged];
      compactions += 1;
    }
    return {
      memTable: flushedMem,
      memTableLimit: state.memTableLimit,
      sstables,
      compactions,
      writeAmplification: Number((1 + compactions * 0.65).toFixed(2)),
      diskPagesReadForPointLookup: Math.max(1, sstables.length),
    };
  }

  return {
    ...state,
    memTable,
    diskPagesReadForPointLookup: Math.max(1, sstables.length),
  };
}
