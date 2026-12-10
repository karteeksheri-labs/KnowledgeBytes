import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface NQueensStep extends DsaTraceStep {
  n: number;
  queens: number[]; // queens[row] = col, or -1 if unplaced
  tryingRow: number;
  tryingCol: number | null;
  conflict: boolean;
  solved: boolean;
  backtracks: number;
}

export function generateNQueensSteps(n: number): NQueensStep[] {
  const safeN = Math.max(4, Math.min(6, n));
  const queens = new Array<number>(safeN).fill(-1);
  let backtracks = 0;
  let solved = false;
  const steps: NQueensStep[] = [
    {
      n: safeN,
      queens: [...queens],
      tryingRow: 0,
      tryingCol: null,
      conflict: false,
      solved: false,
      backtracks: 0,
      activeLine: 0,
      badge: `${safeN}×${safeN} BOARD`,
      variables: { N: safeN, backtracks: 0 },
      narration: `Place ${safeN} Queens on a ${safeN}×${safeN} board so none share a row, column, or diagonal.`,
    },
  ];

  const isSafe = (row: number, col: number) => {
    for (let r = 0; r < row; r++) {
      const c = queens[r];
      if (c === col || Math.abs(c - col) === Math.abs(r - row)) return false;
    }
    return true;
  };

  const solve = (row: number): boolean => {
    if (row === safeN) {
      solved = true;
      steps.push({
        n: safeN,
        queens: [...queens],
        tryingRow: row,
        tryingCol: null,
        conflict: false,
        solved: true,
        backtracks,
        activeLine: 1,
        badge: 'SOLVED ✓',
        variables: { backtracks, queens: queens.join(',') },
        narration: `All ${safeN} Queens placed safely with ${backtracks} backtrack(s)!`,
      });
      return true;
    }

    for (let col = 0; col < safeN; col++) {
      if (steps.length > 80) break;
      if (isSafe(row, col)) {
        queens[row] = col;
        steps.push({
          n: safeN,
          queens: [...queens],
          tryingRow: row,
          tryingCol: col,
          conflict: false,
          solved: false,
          backtracks,
          activeLine: 3,
          badge: `PLACE (${row},${col})`,
          variables: { row, col, backtracks },
          narration: `Row ${row}, Col ${col} is safe! Place Queen and recurse to Row ${row + 1}.`,
        });
        if (solve(row + 1)) return true;
        queens[row] = -1;
        backtracks += 1;
        steps.push({
          n: safeN,
          queens: [...queens],
          tryingRow: row,
          tryingCol: col,
          conflict: false,
          solved: false,
          backtracks,
          activeLine: 5,
          badge: `BACKTRACK (${row},${col})`,
          variables: { row, col, backtracks },
          narration: `Dead end after (${row},${col}) → undo Queen and try next column.`,
        });
      } else {
        steps.push({
          n: safeN,
          queens: [...queens],
          tryingRow: row,
          tryingCol: col,
          conflict: true,
          solved: false,
          backtracks,
          activeLine: 2,
          badge: `PRUNE (${row},${col})`,
          variables: { row, col, backtracks },
          narration: `Pruned (${row},${col}) — attacked by an earlier Queen on column or diagonal.`,
        });
      }
    }
    return false;
  };

  solve(0);
  if (!solved && steps.length > 0) {
    // Ensure a valid final solution exists if step cap cut early
    const queensDirect = new Array<number>(safeN).fill(-1);
    const solveQuiet = (r: number): boolean => {
      if (r === safeN) return true;
      for (let c = 0; c < safeN; c++) {
        let ok = true;
        for (let pr = 0; pr < r; pr++) {
          if (queensDirect[pr] === c || Math.abs(queensDirect[pr] - c) === Math.abs(pr - r)) ok = false;
        }
        if (ok) {
          queensDirect[r] = c;
          if (solveQuiet(r + 1)) return true;
          queensDirect[r] = -1;
        }
      }
      return false;
    };
    solveQuiet(0);
    steps.push({
      n: safeN,
      queens: queensDirect,
      tryingRow: safeN,
      tryingCol: null,
      conflict: false,
      solved: true,
      backtracks,
      activeLine: 1,
      badge: 'SOLVED ✓',
      variables: { backtracks, queens: queensDirect.join(',') },
      narration: `Solution found: [${queensDirect.join(', ')}].`,
    });
  }

  return steps;
}

export interface ActivityInterval {
  id: string;
  start: number;
  end: number;
}

export function selectMaxActivitiesGreedy(intervals: ActivityInterval[]): ActivityInterval[] {
  const sorted = [...intervals].sort((a, b) => a.end - b.end || a.start - b.start);
  const chosen: ActivityInterval[] = [];
  let lastEnd = -Infinity;
  for (const act of sorted) {
    if (act.start >= lastEnd) {
      chosen.push(act);
      lastEnd = act.end;
    }
  }
  return chosen;
}

export interface HuffmanCodeEntry {
  char: string;
  freq: number;
  code: string;
}

export function buildHuffmanCodes(text: string): {
  entries: HuffmanCodeEntry[];
  fixedBits: number;
  huffmanBits: number;
} {
  const clean = text || 'ABRACADABRA';
  const freqMap = new Map<string, number>();
  for (const ch of clean) freqMap.set(ch, (freqMap.get(ch) ?? 0) + 1);

  interface HNode {
    char?: string;
    freq: number;
    left?: HNode;
    right?: HNode;
  }

  const pq: HNode[] = Array.from(freqMap.entries()).map(([char, freq]) => ({ char, freq }));
  if (pq.length === 1) {
    const only = pq[0];
    return {
      entries: [{ char: only.char!, freq: only.freq, code: '0' }],
      fixedBits: clean.length * 8,
      huffmanBits: clean.length,
    };
  }

  while (pq.length > 1) {
    pq.sort((a, b) => a.freq - b.freq);
    const left = pq.shift()!;
    const right = pq.shift()!;
    pq.push({ freq: left.freq + right.freq, left, right });
  }

  const entries: HuffmanCodeEntry[] = [];
  const walk = (node: HNode | undefined, prefix: string) => {
    if (!node) return;
    if (node.char !== undefined) {
      entries.push({ char: node.char, freq: node.freq, code: prefix || '0' });
      return;
    }
    walk(node.left, prefix + '0');
    walk(node.right, prefix + '1');
  };
  walk(pq[0], '');
  entries.sort((a, b) => b.freq - a.freq || a.code.length - b.code.length);

  const fixedBitsPerChar = Math.max(1, Math.ceil(Math.log2(Math.max(2, entries.length))));
  const fixedBits = clean.length * fixedBitsPerChar;
  const huffmanBits = entries.reduce((sum, e) => sum + e.freq * e.code.length, 0);
  return { entries, fixedBits, huffmanBits };
}
