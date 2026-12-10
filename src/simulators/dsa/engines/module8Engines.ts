import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface RecursionTreeInfo {
  naiveCalls: number;
  memoCalls: number;
  callCounts: Record<number, number>;
  ways: number;
}

export function analyzeStairsDp(n: number): RecursionTreeInfo {
  const safeN = Math.max(1, Math.min(12, n));
  const callCounts: Record<number, number> = {};
  let naiveCalls = 0;

  const naive = (k: number): number => {
    naiveCalls += 1;
    callCounts[k] = (callCounts[k] ?? 0) + 1;
    if (k <= 1) return 1;
    return naive(k - 1) + naive(k - 2);
  };
  const ways = naive(safeN);
  const memoCalls = safeN + 1;
  return { naiveCalls, memoCalls, callCounts, ways };
}

export interface CoinChangeStep extends DsaTraceStep {
  dp: number[]; // Infinity represented as 9999
  coins: number[];
  amount: number;
  currentAmt: number;
  chosenCoin: number | null;
}

export function generateCoinChangeSteps(coins: number[], amount: number): CoinChangeStep[] {
  const INF = 9999;
  const dp = new Array<number>(amount + 1).fill(INF);
  dp[0] = 0;

  const steps: CoinChangeStep[] = [
    {
      dp: [...dp],
      coins,
      amount,
      currentAmt: 0,
      chosenCoin: null,
      activeLine: 0,
      badge: 'dp[0] = 0',
      variables: { amount, coins: coins.join(',') },
      narration: `Base case: 0 coins needed to make amount 0. Build dp[1..${amount}] bottom-up using coins [${coins.join(', ')}].`,
    },
  ];

  for (let a = 1; a <= amount; a++) {
    let bestCoin: number | null = null;
    for (const c of coins) {
      if (a - c >= 0 && dp[a - c] + 1 < dp[a]) {
        dp[a] = dp[a - c] + 1;
        bestCoin = c;
      }
    }
    steps.push({
      dp: [...dp],
      coins,
      amount,
      currentAmt: a,
      chosenCoin: bestCoin,
      activeLine: bestCoin !== null ? 3 : 4,
      badge: dp[a] >= INF ? `dp[${a}] = ∞` : `dp[${a}] = ${dp[a]}`,
      variables: {
        a,
        bestCoin: bestCoin ?? 'none',
        fromSubproblem: bestCoin !== null ? `dp[${a - bestCoin}] + 1` : 'unreachable',
      },
      narration:
        bestCoin !== null
          ? `Amount ${a}: use coin ${bestCoin} + optimal dp[${a - bestCoin}] (${dp[a - bestCoin]}) → min ${dp[a]} coin(s).`
          : `Amount ${a}: cannot be formed with available coins.`,
    });
  }

  return steps;
}

export interface KnapsackItem {
  name: string;
  weight: number;
  value: number;
}

export function solveKnapsack(
  items: KnapsackItem[],
  capacity: number
): { dp: number[][]; maxValue: number; chosenItems: string[] } {
  const n = items.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(capacity + 1).fill(0)
  );

  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];
      if (weight <= w) {
        dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weight] + value);
      }
    }
  }

  const chosenItems: string[] = [];
  let rem = capacity;
  for (let i = n; i >= 1; i--) {
    if (dp[i][rem] !== dp[i - 1][rem]) {
      chosenItems.unshift(items[i - 1].name);
      rem -= items[i - 1].weight;
    }
  }

  return { dp, maxValue: dp[n][capacity], chosenItems };
}

export function solveLcs(a: string, b: string): { dp: number[][]; length: number; subsequence: string } {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  let i = m;
  let j = n;
  const chars: string[] = [];
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      chars.unshift(a[i - 1]);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }

  return { dp, length: dp[m][n], subsequence: chars.join('') };
}

export function solveEditDistance(a: string, b: string): { dp: number[][]; distance: number } {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return { dp, distance: dp[m][n] };
}
