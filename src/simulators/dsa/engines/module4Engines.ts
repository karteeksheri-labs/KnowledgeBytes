import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface TreeNodeLayout {
  index: number;
  val: number;
  x: number;
  y: number;
  leftIdx: number | null;
  rightIdx: number | null;
}

export interface TreeTraversalStep extends DsaTraceStep {
  nodes: TreeNodeLayout[];
  activeIndex: number | null;
  visitedIndices: number[];
  output: number[];
  frontier: number[];
  mode: 'preorder' | 'inorder' | 'postorder' | 'bfs';
}

export function buildTreeLayout(values: (number | null)[]): TreeNodeLayout[] {
  const nodes: TreeNodeLayout[] = [];
  const width = 460;
  for (let i = 0; i < values.length; i++) {
    const val = values[i];
    if (val === null || val === undefined) continue;
    const depth = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, depth) - 1;
    const posInLevel = i - levelStart;
    const slots = Math.pow(2, depth);
    const x = Math.round(((posInLevel + 0.5) / slots) * width);
    const y = 36 + depth * 66;
    const leftIdx = 2 * i + 1 < values.length && values[2 * i + 1] !== null ? 2 * i + 1 : null;
    const rightIdx = 2 * i + 2 < values.length && values[2 * i + 2] !== null ? 2 * i + 2 : null;
    nodes.push({ index: i, val, x, y, leftIdx, rightIdx });
  }
  return nodes;
}

export function generateBinaryTreeTraversalSteps(
  values: (number | null)[],
  mode: 'preorder' | 'inorder' | 'postorder' | 'bfs'
): TreeTraversalStep[] {
  const nodes = buildTreeLayout(values);
  const nodeMap = new Map(nodes.map((n) => [n.index, n]));
  const visited: number[] = [];
  const output: number[] = [];
  const steps: TreeTraversalStep[] = [
    {
      nodes,
      activeIndex: null,
      visitedIndices: [],
      output: [],
      frontier: [],
      mode,
      activeLine: 0,
      badge: mode.toUpperCase(),
      variables: { mode },
      narration: `Traverse the binary tree in ${mode.toUpperCase()} order.`,
    },
  ];

  if (mode === 'bfs') {
    const q: number[] = nodes.length > 0 ? [0] : [];
    while (q.length > 0) {
      const idx = q.shift()!;
      const node = nodeMap.get(idx);
      if (!node) continue;
      visited.push(idx);
      output.push(node.val);
      if (node.leftIdx !== null) q.push(node.leftIdx);
      if (node.rightIdx !== null) q.push(node.rightIdx);
      steps.push({
        nodes,
        activeIndex: idx,
        visitedIndices: [...visited],
        output: [...output],
        frontier: q.map((qi) => nodeMap.get(qi)?.val ?? 0),
        mode,
        activeLine: 3,
        badge: `VISIT ${node.val}`,
        variables: { visiting: node.val, queueSize: q.length },
        narration: `Dequeue ${node.val} and enqueue its children onto the FIFO queue.`,
      });
    }
  } else {
    const callStack: number[] = [];
    const dfs = (idx: number | null) => {
      if (idx === null) return;
      const node = nodeMap.get(idx);
      if (!node) return;
      callStack.push(node.val);
      if (mode === 'preorder') {
        visited.push(idx);
        output.push(node.val);
        steps.push({
          nodes,
          activeIndex: idx,
          visitedIndices: [...visited],
          output: [...output],
          frontier: [...callStack],
          mode,
          activeLine: 2,
          badge: `VISIT ${node.val}`,
          variables: { node: node.val, stackDepth: callStack.length },
          narration: `Preorder (Root → Left → Right): visit ${node.val} immediately upon arrival.`,
        });
      }
      dfs(node.leftIdx);
      if (mode === 'inorder') {
        visited.push(idx);
        output.push(node.val);
        steps.push({
          nodes,
          activeIndex: idx,
          visitedIndices: [...visited],
          output: [...output],
          frontier: [...callStack],
          mode,
          activeLine: 3,
          badge: `VISIT ${node.val}`,
          variables: { node: node.val, stackDepth: callStack.length },
          narration: `Inorder (Left → Root → Right): finished left subtree, now visit ${node.val}.`,
        });
      }
      dfs(node.rightIdx);
      if (mode === 'postorder') {
        visited.push(idx);
        output.push(node.val);
        steps.push({
          nodes,
          activeIndex: idx,
          visitedIndices: [...visited],
          output: [...output],
          frontier: [...callStack],
          mode,
          activeLine: 4,
          badge: `VISIT ${node.val}`,
          variables: { node: node.val, stackDepth: callStack.length },
          narration: `Postorder (Left → Right → Root): finished both children, now visit ${node.val}.`,
        });
      }
      callStack.pop();
    };
    if (nodes.length > 0) dfs(0);
  }

  return steps;
}

export interface BstNode {
  val: number;
  height: number;
  left: BstNode | null;
  right: BstNode | null;
}

export function getBstHeight(node: BstNode | null): number {
  return node ? node.height : 0;
}

function updateHeight(node: BstNode): BstNode {
  return {
    ...node,
    height: 1 + Math.max(getBstHeight(node.left), getBstHeight(node.right)),
  };
}

function rotateRight(y: BstNode): BstNode {
  const x = y.left!;
  const T2 = x.right;
  const newY = updateHeight({ ...y, left: T2 });
  return updateHeight({ ...x, right: newY });
}

function rotateLeft(x: BstNode): BstNode {
  const y = x.right!;
  const T2 = y.left;
  const newX = updateHeight({ ...x, right: T2 });
  return updateHeight({ ...y, left: newX });
}

export function insertBstNode(
  root: BstNode | null,
  val: number,
  avlBalance: boolean
): { root: BstNode; rotation?: string } {
  let rotation: string | undefined;

  const insert = (node: BstNode | null): BstNode => {
    if (!node) return { val, height: 1, left: null, right: null };
    let next = { ...node };
    if (val < node.val) {
      next.left = insert(node.left);
    } else if (val > node.val) {
      next.right = insert(node.right);
    } else {
      return next;
    }

    next = updateHeight(next);
    if (!avlBalance) return next;

    const bf = getBstHeight(next.left) - getBstHeight(next.right);
    if (bf > 1 && next.left) {
      if (val < next.left.val) {
        rotation = `Right Rotation (LL) at ${next.val}`;
        return rotateRight(next);
      } else {
        rotation = `Left-Right Rotation (LR) at ${next.val}`;
        next.left = rotateLeft(next.left);
        return rotateRight(next);
      }
    }
    if (bf < -1 && next.right) {
      if (val > next.right.val) {
        rotation = `Left Rotation (RR) at ${next.val}`;
        return rotateLeft(next);
      } else {
        rotation = `Right-Left Rotation (RL) at ${next.val}`;
        next.right = rotateRight(next.right);
        return rotateLeft(next);
      }
    }
    return next;
  };

  return { root: insert(root), rotation };
}

export interface HeapStep extends DsaTraceStep {
  heap: number[];
  activeIndices: number[];
}

export function generateMinHeapInsertSteps(initialHeap: number[], val: number): HeapStep[] {
  const heap = [...initialHeap, val];
  let idx = heap.length - 1;
  const steps: HeapStep[] = [
    {
      heap: [...heap],
      activeIndices: [idx],
      activeLine: 1,
      badge: `PUSH ${val}`,
      variables: { val, idx },
      narration: `Append ${val} to the end of the heap array at index [${idx}]. Now bubble up while smaller than parent.`,
    },
  ];

  while (idx > 0) {
    const parent = Math.floor((idx - 1) / 2);
    if (heap[idx] < heap[parent]) {
      [heap[idx], heap[parent]] = [heap[parent], heap[idx]];
      steps.push({
        heap: [...heap],
        activeIndices: [parent, idx],
        activeLine: 3,
        badge: `BUBBLE UP`,
        variables: { child: heap[parent], swappedWithParent: heap[idx], newIdx: parent },
        narration: `${heap[parent]} < parent ${heap[idx]} → swap index [${idx}] with parent [${parent}].`,
      });
      idx = parent;
    } else {
      break;
    }
  }

  steps.push({
    heap: [...heap],
    activeIndices: [idx],
    activeLine: 4,
    badge: `MIN = ${heap[0]}`,
    variables: { min: heap[0], size: heap.length },
    narration: `Heap property restored! Minimum element ${heap[0]} sits at root [0].`,
  });
  return steps;
}

export function generateMinHeapExtractSteps(initialHeap: number[]): HeapStep[] {
  if (initialHeap.length === 0) return [];
  const heap = [...initialHeap];
  const minVal = heap[0];
  if (heap.length === 1) {
    return [
      {
        heap: [],
        activeIndices: [],
        activeLine: 1,
        badge: `EXTRACTED ${minVal}`,
        variables: { extracted: minVal },
        narration: `Removed the only element ${minVal}.`,
      },
    ];
  }
  heap[0] = heap.pop()!;
  const steps: HeapStep[] = [
    {
      heap: [...heap],
      activeIndices: [0],
      activeLine: 1,
      badge: `POPPED ${minVal}`,
      variables: { extracted: minVal, movedLastToRoot: heap[0] },
      narration: `Popped root min ${minVal} and moved last item (${heap[0]}) to root [0]. Now sift down.`,
    },
  ];

  let idx = 0;
  while (true) {
    const l = 2 * idx + 1;
    const r = 2 * idx + 2;
    let smallest = idx;
    if (l < heap.length && heap[l] < heap[smallest]) smallest = l;
    if (r < heap.length && heap[r] < heap[smallest]) smallest = r;
    if (smallest === idx) break;
    [heap[idx], heap[smallest]] = [heap[smallest], heap[idx]];
    steps.push({
      heap: [...heap],
      activeIndices: [idx, smallest],
      activeLine: 3,
      badge: `SIFT DOWN`,
      variables: { moved: heap[smallest], newParent: heap[idx] },
      narration: `Swapped ${heap[smallest]} down with smaller child ${heap[idx]} at index [${smallest}].`,
    });
    idx = smallest;
  }

  steps.push({
    heap: [...heap],
    activeIndices: [0],
    activeLine: 4,
    badge: `NEW MIN = ${heap[0]}`,
    variables: { extracted: minVal, newMin: heap[0] },
    narration: `Extracted ${minVal} in O(log n). Next min ready at root: ${heap[0]}.`,
  });
  return steps;
}

export interface TrieNode {
  char: string;
  isEnd: boolean;
  children: Record<string, TrieNode>;
}

export function buildTrie(words: string[]): TrieNode {
  const root: TrieNode = { char: 'ROOT', isEnd: false, children: {} };
  for (const raw of words) {
    const w = raw.trim().toLowerCase();
    if (!w) continue;
    let cur = root;
    for (const ch of w) {
      if (!cur.children[ch]) {
        cur.children[ch] = { char: ch, isEnd: false, children: {} };
      }
      cur = cur.children[ch];
    }
    cur.isEnd = true;
  }
  return root;
}

export function queryTriePrefix(root: TrieNode, prefix: string): {
  matchedPath: string[];
  completions: string[];
} {
  const p = prefix.trim().toLowerCase();
  let cur: TrieNode | undefined = root;
  const matchedPath: string[] = [];
  for (const ch of p) {
    if (!cur?.children[ch]) {
      return { matchedPath, completions: [] };
    }
    cur = cur.children[ch];
    matchedPath.push(ch);
  }

  const completions: string[] = [];
  const collect = (node: TrieNode, acc: string) => {
    if (completions.length >= 8) return;
    if (node.isEnd) completions.push(acc);
    for (const k of Object.keys(node.children).sort()) {
      collect(node.children[k], acc + k);
    }
  };
  if (cur) collect(cur, p);
  return { matchedPath, completions };
}

export function computeKmpLps(pattern: string): number[] {
  const lps = new Array<number>(pattern.length).fill(0);
  let len = 0;
  let i = 1;
  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len !== 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }
  return lps;
}

export interface KmpStep extends DsaTraceStep {
  text: string;
  pattern: string;
  lps: number[];
  i: number;
  j: number;
  matches: number[];
  jumpedViaLps: boolean;
}

export function generateKmpSearchSteps(text: string, pattern: string): KmpStep[] {
  if (!pattern) return [];
  const lps = computeKmpLps(pattern);
  const matches: number[] = [];
  const steps: KmpStep[] = [
    {
      text,
      pattern,
      lps,
      i: 0,
      j: 0,
      matches: [],
      jumpedViaLps: false,
      activeLine: 0,
      badge: `LPS [${lps.join(',')}]`,
      variables: { lps: `[${lps.join(',')}]` },
      narration: `Precomputed LPS failure-jump table [${lps.join(', ')}] for "${pattern}". Text pointer i will NEVER move backward!`,
    },
  ];

  let i = 0;
  let j = 0;
  while (i < text.length) {
    if (text[i] === pattern[j]) {
      i += 1;
      j += 1;
      if (j === pattern.length) {
        const start = i - j;
        matches.push(start);
        steps.push({
          text,
          pattern,
          lps,
          i: i - 1,
          j: j - 1,
          matches: [...matches],
          jumpedViaLps: false,
          activeLine: 4,
          badge: `MATCH @ ${start}`,
          variables: { matchIndex: start, nextJ: lps[j - 1] },
          narration: `Full match found at index ${start}! Jump pattern pointer j to lps[${j - 1}] = ${
            lps[j - 1]
          } to find overlapping matches.`,
        });
        j = lps[j - 1];
      } else {
        steps.push({
          text,
          pattern,
          lps,
          i,
          j,
          matches: [...matches],
          jumpedViaLps: false,
          activeLine: 2,
          badge: `CHAR MATCH`,
          variables: { i, j },
          narration: `Matched '${text[i - 1]}' → advance i=${i}, j=${j}.`,
        });
      }
    } else if (j !== 0) {
      const oldJ = j;
      j = lps[j - 1];
      steps.push({
        text,
        pattern,
        lps,
        i,
        j,
        matches: [...matches],
        jumpedViaLps: true,
        activeLine: 5,
        badge: `LPS JUMP ${oldJ}→${j}`,
        variables: { i, oldJ, newJ: j },
        narration: `Mismatch at text[${i}]='${text[i]}' vs pat[${oldJ}]='${pattern[oldJ]}'. Skip re-checking prefix using lps[${
          oldJ - 1
        }] → j = ${j}!`,
      });
    } else {
      i += 1;
      steps.push({
        text,
        pattern,
        lps,
        i,
        j,
        matches: [...matches],
        jumpedViaLps: false,
        activeLine: 6,
        badge: `ADVANCE i=${i}`,
        variables: { i, j },
        narration: `Mismatch at j=0 → advance text pointer i to ${i}.`,
      });
    }
  }

  return steps;
}
