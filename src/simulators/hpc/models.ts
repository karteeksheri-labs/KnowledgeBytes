export function scheduleIterations(policy: number, heavyCost: number) {
  const threads: { iteration: number; cost: number; start: number }[][] = [[], [], [], []];
  const totals = [0, 0, 0, 0];
  for (let i = 0; i < 12; i++) {
    let owner = Math.floor(i / 3);
    if (policy === 1) owner = i % 4;
    if (policy === 2) owner = totals.indexOf(Math.min(...totals));
    const cost = i < 4 ? heavyCost : 1;
    threads[owner].push({ iteration: i, cost, start: totals[owner] });
    totals[owner] += cost;
  }
  return { threads, totals };
}

export function collectiveRound(preset: number, round: number) {
  const values: (number | null)[] = Array.from({ length: 8 }, (_, i) => preset === 0 ? (i === 0 ? 1 : null) : i + 1);
  let transfers: [number, number][] = [];
  for (let r = 1; r <= round; r++) {
    const reducing = preset !== 0 && r <= 3;
    const stride = reducing ? 2 ** (3 - r) : 2 ** ((r - 1) % 3);
    transfers = [];
    for (let low = 0; low < stride; low++) {
      const high = low + stride;
      if (reducing) {
        values[low] = values[low]! + values[high]!;
        values[high] = null;
        transfers.push([high, low]);
      } else {
        values[high] = values[low];
        transfers.push([low, high]);
      }
    }
  }
  return { values, transfers };
}

export const plateWidth = 16;
export const plateHeight = 12;

export function solvePlate(ranks: number, steps: number) {
  const width = plateWidth / ranks;
  // The padding column on each side belongs to a neighbor or a fixed wall.
  const pitch = width + 2;
  let strips = Array.from({ length: ranks }, () => new Float64Array(plateHeight * pitch));
  for (let t = 0; t < steps; t++) {
    for (let r = 0; r < ranks; r++) {
      for (let y = 0; y < plateHeight; y++) {
        const row = y * pitch;
        strips[r][row] = r === 0 ? 100 : strips[r - 1][row + width];
        strips[r][row + width + 1] = r === ranks - 1 ? 0 : strips[r + 1][row + 1];
      }
    }
    strips = strips.map(old => {
      const next = new Float64Array(old.length);
      for (let y = 0; y < plateHeight; y++) {
        for (let x = 1; x <= width; x++) {
          const i = y * pitch + x;
          const north = y === 0 ? 0 : old[i - pitch];
          const south = y === plateHeight - 1 ? 0 : old[i + pitch];
          next[i] = old[i] + 0.2 * (old[i-1] + old[i+1] + north + south - 4 * old[i]);
        }
      }
      return next;
    });
  }
  return Array.from({ length: plateHeight }, (_, y) =>
    Array.from({ length: plateWidth }, (_, x) => strips[Math.floor(x / width)][y * pitch + x % width + 1])
  );
}
