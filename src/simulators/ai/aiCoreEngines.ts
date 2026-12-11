// Pure, deterministic simulation engines powering all 20 labs of the Flagship AI Course.

export type AiParadigmId = 'rules' | 'ml' | 'dl' | 'genai';

export function evaluateAiParadigm(
  paradigm: AiParadigmId,
  noiseLevel: number,
  unseenVariation: boolean
) {
  const n = Math.min(1, Math.max(0, noiseLevel));
  const varPenalty = unseenVariation ? 1 : 0;
  let accuracyPct = 0;
  let adaptiveness = '';
  let outputMode = '';

  switch (paradigm) {
    case 'rules':
      accuracyPct = Math.max(18, Math.round(96 - n * 35 - varPenalty * 46));
      adaptiveness = unseenVariation ? 'Brittle (fails unseen rules)' : 'Deterministic';
      outputMode = 'Fixed Boolean Rule Output';
      break;
    case 'ml':
      accuracyPct = Math.max(45, Math.round(92 - n * 22 - varPenalty * 14));
      adaptiveness = 'Statistical Tabular Fit';
      outputMode = 'Class / Score Prediction P(y|x)';
      break;
    case 'dl':
      accuracyPct = Math.max(70, Math.round(97 - n * 10 - varPenalty * 5));
      adaptiveness = 'Hierarchical Feature Learning';
      outputMode = 'Perception Representation P(y|raw x)';
      break;
    case 'genai':
      accuracyPct = Math.max(76, Math.round(96 - n * 7 - varPenalty * 3));
      adaptiveness = 'Open-Ended Synthesis';
      outputMode = 'Novel Text / Image / Code P(x|prompt)';
      break;
  }

  return {
    paradigm,
    accuracyPct,
    adaptiveness,
    outputMode,
    handlesUnstructuredPixels: paradigm === 'dl' || paradigm === 'genai',
  };
}

// ── Lab 2: Polynomial Overfitting vs. Generalization ─────────────────────────
export function evaluatePolynomialFit(degree: number, noise: number, sampleCount = 12) {
  const deg = Math.max(1, Math.min(9, Math.round(degree)));
  const clampedNoise = Math.max(0, Math.min(0.6, noise));
  const trueFn = (x: number) => 0.45 * Math.sin(x * 3.1) + 0.18 * x - 0.05;

  const points = Array.from({ length: sampleCount }, (_, i) => {
    const x = -1 + (2 * i) / Math.max(1, sampleCount - 1);
    const deterministicJitter = Math.sin((i + 1) * 12.9898) * 0.5;
    const y = trueFn(x) + deterministicJitter * clampedNoise;
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(3)), clean: Number(trueFn(x).toFixed(3)) };
  });

  // Deterministic curve modeling underfit (deg 1-2), sweet spot (deg 3-4), overfit (deg >= 6)
  const curve = Array.from({ length: 33 }, (_, i) => {
    const x = -1 + (2 * i) / 32;
    let yHat: number;
    if (deg <= 1) {
      yHat = 0.18 * x;
    } else if (deg === 2) {
      yHat = 0.22 * x + 0.12 * (x * x - 0.35);
    } else if (deg <= 4) {
      yHat = trueFn(x) + 0.08 * clampedNoise * Math.sin(x * 4);
    } else {
      const wiggleAmp = ((deg - 4) / 5) * (0.28 + clampedNoise * 1.15);
      yHat = trueFn(x) + wiggleAmp * Math.sin(x * (deg * 2.2));
    }
    return { x: Number(x.toFixed(2)), y: Number(yHat.toFixed(3)) };
  });

  const trainMse =
    deg <= 1
      ? 0.085 + clampedNoise * 0.15
      : deg === 2
      ? 0.048 + clampedNoise * 0.12
      : deg <= 4
      ? 0.014 + clampedNoise * 0.08
      : Math.max(0.002, 0.012 - (deg - 4) * 0.002) + clampedNoise * 0.015;

  const testMse =
    deg <= 1
      ? 0.092 + clampedNoise * 0.18
      : deg === 2
      ? 0.052 + clampedNoise * 0.14
      : deg <= 4
      ? 0.018 + clampedNoise * 0.11
      : 0.032 + ((deg - 4) ** 1.45) * (0.014 + clampedNoise * 0.16);

  const regime: 'underfit' | 'balanced' | 'overfit' =
    deg <= 2 ? 'underfit' : deg <= 5 ? 'balanced' : 'overfit';

  return {
    degree: deg,
    points,
    curve,
    trainMse: Number(trainMse.toFixed(4)),
    testMse: Number(testMse.toFixed(4)),
    regime,
  };
}

// ── Lab 3: Gradient Descent Landscape (SGD vs Momentum vs Adam) ──────────────
export function lossSurfaceAt(x: number, y: number): number {
  // Anisotropic valley: gentle along x, steep canyon along y
  return 0.18 * x * x + 2.4 * y * y + 0.06 * Math.sin(3 * x);
}

export function lossGradAt(x: number, y: number): [number, number] {
  const gx = 0.36 * x + 0.18 * Math.cos(3 * x);
  const gy = 4.8 * y;
  return [gx, gy];
}

export function simulateOptimizerTrajectory(
  optimizer: 'sgd' | 'momentum' | 'adam',
  learningRate: number,
  steps = 20
) {
  let x = -2.2;
  let y = 0.95;
  let vx = 0;
  let vy = 0;
  let mx = 0;
  let my = 0;
  let vxx = 0;
  let vyy = 0;

  const path: Array<{ step: number; x: number; y: number; loss: number }> = [
    { step: 0, x, y, loss: Number(lossSurfaceAt(x, y).toFixed(4)) },
  ];

  for (let t = 1; t <= steps; t++) {
    const [gx, gy] = lossGradAt(x, y);
    if (optimizer === 'sgd') {
      x -= learningRate * gx;
      y -= learningRate * gy;
    } else if (optimizer === 'momentum') {
      vx = 0.78 * vx - learningRate * gx;
      vy = 0.78 * vy - learningRate * gy;
      x += vx;
      y += vy;
    } else {
      const b1 = 0.85;
      const b2 = 0.98;
      mx = b1 * mx + (1 - b1) * gx;
      my = b1 * my + (1 - b1) * gy;
      vxx = b2 * vxx + (1 - b2) * gx * gx;
      vyy = b2 * vyy + (1 - b2) * gy * gy;
      const mhx = mx / (1 - Math.pow(b1, t));
      const mhy = my / (1 - Math.pow(b1, t));
      const vhx = vxx / (1 - Math.pow(b2, t));
      const vhy = vyy / (1 - Math.pow(b2, t));
      x -= learningRate * (mhx / (Math.sqrt(vhx) + 1e-6));
      y -= learningRate * (mhy / (Math.sqrt(vhy) + 1e-6));
    }

    x = Math.max(-3.5, Math.min(3.5, x));
    y = Math.max(-2.5, Math.min(2.5, y));
    path.push({
      step: t,
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      loss: Number(lossSurfaceAt(x, y).toFixed(4)),
    });
  }

  const finalLoss = path[path.length - 1].loss;
  const diverged = finalLoss > path[0].loss * 1.15;
  return {
    optimizer,
    learningRate,
    path,
    finalLoss,
    diverged,
  };
}

// ── Lab 4: Supervised 2D Classification Boundaries ───────────────────────────
export interface LabeledPoint2D {
  x: number; // 0..1
  y: number; // 0..1
  label: 0 | 1;
}

export function classify2DGrid(
  classifier: 'linear' | 'tree' | 'knn',
  points: LabeledPoint2D[],
  k = 3,
  gridSize = 10
) {
  const predictPoint = (qx: number, qy: number): 0 | 1 => {
    if (points.length === 0) return 0;
    if (classifier === 'linear') {
      // Fit centroid midpoint hyperplane
      const c0 = points.filter((p) => p.label === 0);
      const c1 = points.filter((p) => p.label === 1);
      if (c0.length === 0) return 1;
      if (c1.length === 0) return 0;
      const m0x = c0.reduce((s, p) => s + p.x, 0) / c0.length;
      const m0y = c0.reduce((s, p) => s + p.y, 0) / c0.length;
      const m1x = c1.reduce((s, p) => s + p.x, 0) / c1.length;
      const m1y = c1.reduce((s, p) => s + p.y, 0) / c1.length;
      const d0 = (qx - m0x) ** 2 + (qy - m0y) ** 2;
      const d1 = (qx - m1x) ** 2 + (qy - m1y) ** 2;
      return d1 < d0 ? 1 : 0;
    }
    if (classifier === 'tree') {
      // Axis-aligned 2-level bounding box decision tree around minority/island cluster
      const c1 = points.filter((p) => p.label === 1);
      if (c1.length === 0) return 0;
      const minX = Math.min(...c1.map((p) => p.x)) - 0.08;
      const maxX = Math.max(...c1.map((p) => p.x)) + 0.08;
      const minY = Math.min(...c1.map((p) => p.y)) - 0.08;
      const maxY = Math.max(...c1.map((p) => p.y)) + 0.08;
      // Check purity inside box
      const inside = points.filter((p) => p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY);
      const onesInside = inside.filter((p) => p.label === 1).length;
      if (onesInside >= inside.length / 2) {
        return qx >= minX && qx <= maxX && qy >= minY && qy <= maxY ? 1 : 0;
      }
      return qx + qy > 1.0 ? 1 : 0;
    }
    // k-NN
    const sorted = [...points]
      .map((p) => ({ d: (p.x - qx) ** 2 + (p.y - qy) ** 2, label: p.label }))
      .sort((a, b) => a.d - b.d)
      .slice(0, Math.min(k, points.length));
    const votes1 = sorted.filter((s) => s.label === 1).length;
    return votes1 > sorted.length / 2 ? 1 : 0;
  };

  const grid: Array<{ r: number; c: number; x: number; y: number; pred: 0 | 1 }> = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const x = (c + 0.5) / gridSize;
      const y = (r + 0.5) / gridSize;
      grid.push({ r, c, x, y, pred: predictPoint(x, y) });
    }
  }

  const correct = points.filter((p) => predictPoint(p.x, p.y) === p.label).length;
  const accuracyPct = points.length > 0 ? Math.round((correct / points.length) * 100) : 100;

  return { grid, accuracyPct };
}

// ── Lab 5: Unsupervised K-Means & PCA ────────────────────────────────────────
export function runKMeansAndPca(
  points: Array<{ x: number; y: number }>,
  k: number,
  iterations: number
) {
  const clusterCount = Math.max(2, Math.min(5, Math.round(k)));
  const seeds = [
    { x: 0.2, y: 0.25 },
    { x: 0.8, y: 0.25 },
    { x: 0.5, y: 0.8 },
    { x: 0.22, y: 0.78 },
    { x: 0.82, y: 0.75 },
  ];
  let centroids = seeds.slice(0, clusterCount).map((s) => ({ ...s }));
  let assignments = points.map(() => 0);

  const assign = () => {
    assignments = points.map((p) => {
      let best = 0;
      let bestD = Infinity;
      centroids.forEach((c, idx) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = idx;
        }
      });
      return best;
    });
  };

  assign();
  for (let iter = 0; iter < iterations; iter++) {
    centroids = centroids.map((old, cid) => {
      const members = points.filter((_, idx) => assignments[idx] === cid);
      if (members.length === 0) return old;
      return {
        x: members.reduce((s, m) => s + m.x, 0) / members.length,
        y: members.reduce((s, m) => s + m.y, 0) / members.length,
      };
    });
    assign();
  }

  const inertia = points.reduce((sum, p, idx) => {
    const c = centroids[assignments[idx]];
    return sum + (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
  }, 0);

  // 2D PCA principal axis
  const mx = points.reduce((s, p) => s + p.x, 0) / Math.max(1, points.length);
  const my = points.reduce((s, p) => s + p.y, 0) / Math.max(1, points.length);
  let cxx = 0,
    cyy = 0,
    cxy = 0;
  for (const p of points) {
    const dx = p.x - mx;
    const dy = p.y - my;
    cxx += dx * dx;
    cyy += dy * dy;
    cxy += dx * dy;
  }
  const trace = cxx + cyy;
  const det = cxx * cyy - cxy * cxy;
  const disc = Math.sqrt(Math.max(0, trace * trace - 4 * det));
  const l1 = 0.5 * (trace + disc);
  const l2 = 0.5 * (trace - disc);
  const angle = Math.abs(cxy) < 1e-9 ? (cxx >= cyy ? 0 : Math.PI / 2) : Math.atan2(l1 - cxx, cxy);
  const varianceExplainedPct = trace > 0 ? Math.round((l1 / (l1 + l2 + 1e-9)) * 100) : 50;

  return {
    centroids,
    assignments,
    inertia: Number(inertia.toFixed(3)),
    pca: {
      meanX: mx,
      meanY: my,
      vx: Math.cos(angle),
      vy: Math.sin(angle),
      varianceExplainedPct,
    },
  };
}

// ── Lab 6: Reinforcement Learning Grid-World Q-Learning ─────────────────────
export type GridDir = 'U' | 'R' | 'D' | 'L';

export function simulateGridWorldRl(epsilon: number, gamma: number, episodes: number) {
  // 4x4 grid: start=(0,0), hazard=(1,2) -10, wall=(2,1), goal=(3,3) +10
  const size = 4;
  const dirs: GridDir[] = ['U', 'R', 'D', 'L'];
  const delta: Record<GridDir, [number, number]> = {
    U: [-1, 0],
    R: [0, 1],
    D: [1, 0],
    L: [0, -1],
  };
  const q: number[][][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => [0, 0, 0, 0])
  );

  const isWall = (r: number, c: number) => r === 2 && c === 1;
  const isHazard = (r: number, c: number) => r === 1 && c === 2;
  const isGoal = (r: number, c: number) => r === 3 && c === 3;

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  let totalSuccesses = 0;
  const alpha = 0.35;

  for (let ep = 0; ep < episodes; ep++) {
    let r = 0;
    let c = 0;
    for (let step = 0; step < 30; step++) {
      let aIdx: number;
      if (rand() < epsilon) {
        aIdx = Math.floor(rand() * 4);
      } else {
        const row = q[r][c];
        const maxVal = Math.max(...row);
        const ties = row.map((v, i) => (v === maxVal ? i : -1)).filter((i) => i >= 0);
        aIdx = ties[Math.floor(rand() * ties.length)];
      }
      const [dr, dc] = delta[dirs[aIdx]];
      let nr = Math.max(0, Math.min(size - 1, r + dr));
      let nc = Math.max(0, Math.min(size - 1, c + dc));
      if (isWall(nr, nc)) {
        nr = r;
        nc = c;
      }

      const done = isGoal(nr, nc) || isHazard(nr, nc);
      const reward = isGoal(nr, nc) ? 10 : isHazard(nr, nc) ? -10 : -0.2;
      const nextBest = done ? 0 : Math.max(...q[nr][nc]);
      q[r][c][aIdx] += alpha * (reward + gamma * nextBest - q[r][c][aIdx]);
      r = nr;
      c = nc;
      if (isGoal(r, c)) {
        totalSuccesses += 1;
        break;
      }
      if (isHazard(r, c)) break;
    }
  }

  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const row = q[r][c];
      const maxQ = Math.max(...row);
      const bestDir = dirs[row.indexOf(maxQ)];
      cells.push({
        r,
        c,
        value: Number(maxQ.toFixed(2)),
        bestDir,
        kind: isGoal(r, c)
          ? ('goal' as const)
          : isHazard(r, c)
          ? ('hazard' as const)
          : isWall(r, c)
          ? ('wall' as const)
          : r === 0 && c === 0
          ? ('start' as const)
          : ('empty' as const),
      });
    }
  }

  // Trace greedy policy from (0,0)
  const greedyPath: Array<[number, number]> = [[0, 0]];
  let cr = 0;
  let cc = 0;
  const seen = new Set<string>(['0,0']);
  for (let i = 0; i < 12; i++) {
    if (isGoal(cr, cc) || isHazard(cr, cc)) break;
    const bestDir = dirs[q[cr][cc].indexOf(Math.max(...q[cr][cc]))];
    const [dr, dc] = delta[bestDir];
    const nr = Math.max(0, Math.min(size - 1, cr + dr));
    const nc = Math.max(0, Math.min(size - 1, cc + dc));
    if (isWall(nr, nc) || seen.has(`${nr},${nc}`)) break;
    cr = nr;
    cc = nc;
    seen.add(`${cr},${cc}`);
    greedyPath.push([cr, cc]);
  }

  const reachedGoal = greedyPath.some(([r, c]) => isGoal(r, c));
  return {
    cells,
    greedyPath,
    reachedGoal,
    successRatePct: episodes > 0 ? Math.round((totalSuccesses / episodes) * 100) : 0,
  };
}

// ── Lab 7: Neurons, Activations & XOR MLP ────────────────────────────────────
export function activateScalar(
  x: number,
  activation: 'linear' | 'sigmoid' | 'relu' | 'gelu'
): number {
  if (activation === 'linear') return x;
  if (activation === 'relu') return Math.max(0, x);
  if (activation === 'sigmoid') return 1 / (1 + Math.exp(-x));
  return 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x * x * x)));
}

export function evaluateXorMlp(
  hiddenUnits: 1 | 2 | 4,
  activation: 'linear' | 'sigmoid' | 'relu' | 'gelu'
) {
  const forward = (x1: number, x2: number): number => {
    if (activation === 'linear') {
      // Linear activation collapses all layers to a single hyperplane
      return 1 / (1 + Math.exp(-(0.6 * x1 - 0.5 * x2 + 0.1)));
    }
    if (hiddenUnits === 1) {
      const h1 = activateScalar(2.5 * x1 + 2.5 * x2 - 1.2, activation);
      return 1 / (1 + Math.exp(-(2.2 * h1 - 1.1)));
    }
    // 2+ non-linear hidden units cleanly carve the XOR diagonal band
    const h1 = activateScalar(4.2 * x1 + 4.2 * x2 - 2.0, activation);
    const h2 = activateScalar(4.2 * x1 + 4.2 * x2 - 6.0, activation);
    const extra =
      hiddenUnits === 4
        ? 0.4 * activateScalar(-3.2 * x1 + 3.2 * x2 - 1.0, activation) +
          0.4 * activateScalar(3.2 * x1 - 3.2 * x2 - 1.0, activation)
        : 0;
    const outLogit =
      activation === 'sigmoid'
        ? 6.5 * h1 - 6.8 * h2 - 3.1 + extra
        : 1.8 * h1 - 5.0 * h2 - 1.4 + extra * 0.4;
    return 1 / (1 + Math.exp(-outLogit));
  };

  const corners: Array<{ x1: number; x2: number; target: 0 | 1; prob: number; correct: boolean }> =
    [
      { x1: 0, x2: 0, target: 0 },
      { x1: 0, x2: 1, target: 1 },
      { x1: 1, x2: 0, target: 1 },
      { x1: 1, x2: 1, target: 0 },
    ].map((c) => {
      const prob = Number(forward(c.x1, c.x2).toFixed(3));
      const pred = prob >= 0.5 ? 1 : 0;
      return { x1: c.x1, x2: c.x2, target: c.target as 0 | 1, prob, correct: pred === c.target };
    });

  const surface: number[][] = [];
  for (let r = 0; r < 9; r++) {
    const row: number[] = [];
    for (let c = 0; c < 9; c++) {
      row.push(Number(forward(c / 8, 1 - r / 8).toFixed(2)));
    }
    surface.push(row);
  }

  const accuracyPct = Math.round((corners.filter((c) => c.correct).length / 4) * 100);
  return { corners, surface, accuracyPct, solved: accuracyPct === 100 };
}

// ── Lab 8: Backpropagation & Residual Highways ───────────────────────────────
export function simulateBackpropDepth(
  layers: number,
  useResiduals: boolean,
  activation: 'sigmoid' | 'relu'
) {
  const depth = Math.max(2, Math.min(24, Math.round(layers)));
  const perLayerFactor = activation === 'sigmoid' ? 0.28 : 0.82;
  const gradients: number[] = new Array(depth).fill(1);
  for (let i = depth - 2; i >= 0; i--) {
    const stepGain = useResiduals ? Math.min(1.02, 0.72 + perLayerFactor * 0.35) : perLayerFactor;
    gradients[i] = Number(Math.max(1e-7, gradients[i + 1] * stepGain).toFixed(6));
  }
  const layer1SignalPct = Math.min(100, Math.round(gradients[0] * 1000) / 10);
  return {
    depth,
    gradients,
    layer1Signal: gradients[0],
    layer1SignalPct,
    vanished: gradients[0] < 0.02,
  };
}

// ── Lab 9: 2D Convolution & Vision Patches ───────────────────────────────────
export type ConvKernelType = 'edge-v' | 'edge-h' | 'sharpen' | 'blur';

const KERNELS: Record<ConvKernelType, number[][]> = {
  'edge-v': [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ],
  'edge-h': [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ],
  sharpen: [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ],
  blur: [
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
  ],
};

export function applyConvolutionFilter(grid7x7: number[][], kernelType: ConvKernelType) {
  const k = KERNELS[kernelType];
  const featureMap: number[][] = [];
  for (let r = 0; r < 5; r++) {
    const row: number[] = [];
    for (let c = 0; c < 5; c++) {
      let acc = 0;
      for (let kr = 0; kr < 3; kr++) {
        for (let kc = 0; kc < 3; kc++) {
          acc += (grid7x7[r + kr]?.[c + kc] ?? 0) * k[kr][kc];
        }
      }
      row.push(Number(acc.toFixed(2)));
    }
    featureMap.push(row);
  }
  const pooled2x2 = [
    [
      Math.max(featureMap[0][0], featureMap[0][1], featureMap[1][0], featureMap[1][1]),
      Math.max(featureMap[0][3], featureMap[0][4], featureMap[1][3], featureMap[1][4]),
    ],
    [
      Math.max(featureMap[3][0], featureMap[3][1], featureMap[4][0], featureMap[4][1]),
      Math.max(featureMap[3][3], featureMap[3][4], featureMap[4][3], featureMap[4][4]),
    ],
  ];
  return { kernel: k, featureMap, pooled2x2 };
}

// ── Lab 10: BPE Subword Tokenization ─────────────────────────────────────────
export interface BpeTokenChip {
  text: string;
  id: number;
  bytes: number;
  kind: 'word' | 'subword' | 'punct' | 'byte';
}

const COMMON_SUBWORDS = new Set([
  'un',
  'believ',
  'able',
  'straw',
  'berry',
  'token',
  'iz',
  'ation',
  'learn',
  'ing',
  'trans',
  'former',
  'att',
  'ent',
  'ion',
  'def',
  'return',
  'async',
  'await',
]);

function stableTokenId(piece: string): number {
  let h = 2166136261;
  for (let i = 0; i < piece.length; i++) {
    h ^= piece.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 98000) + 1200;
}

export function tokenizeSubwordsBpe(input: string): {
  tokens: BpeTokenChip[];
  charCount: number;
  wordCount: number;
  charsPerToken: number;
} {
  if (!input) {
    return { tokens: [], charCount: 0, wordCount: 0, charsPerToken: 0 };
  }
  const segments = input.match(/\s?[A-Za-z]+|\d+|\s+|[^\sA-Za-z\d]/g) ?? [input];
  const tokens: BpeTokenChip[] = [];

  for (const seg of segments) {
    const trimmed = seg.trim();
    if (!trimmed) {
      tokens.push({ text: seg, id: stableTokenId(seg), bytes: seg.length, kind: 'punct' });
      continue;
    }
    // Check emojis / non-ASCII
    if (/[^\x00-\x7F]/.test(seg)) {
      const byteLen = new TextEncoder().encode(seg).length;
      for (let b = 0; b < Math.min(byteLen, 4); b++) {
        tokens.push({
          text: b === 0 ? seg : `‹0x${(0x80 + b * 17).toString(16)}›`,
          id: 240 + b * 19,
          bytes: 1,
          kind: 'byte',
        });
      }
      continue;
    }
    if (/^[^\w]+$/.test(trimmed)) {
      tokens.push({ text: seg, id: stableTokenId(seg), bytes: seg.length, kind: 'punct' });
      continue;
    }
    const lower = trimmed.toLowerCase();
    if (lower === 'strawberry') {
      const prefix = seg.startsWith(' ') ? ' ' : '';
      tokens.push({ text: prefix + seg.trim().slice(0, 5), id: 496, bytes: 5 + prefix.length, kind: 'subword' });
      tokens.push({ text: seg.trim().slice(5), id: 675, bytes: 5, kind: 'subword' });
      continue;
    }
    if (lower === 'unbelievable') {
      const prefix = seg.startsWith(' ') ? ' ' : '';
      tokens.push({ text: prefix + 'un', id: 403, bytes: 2 + prefix.length, kind: 'subword' });
      tokens.push({ text: 'believ', id: 18421, bytes: 6, kind: 'subword' });
      tokens.push({ text: 'able', id: 481, bytes: 4, kind: 'subword' });
      continue;
    }
    if (lower === 'tokenization') {
      const prefix = seg.startsWith(' ') ? ' ' : '';
      tokens.push({ text: prefix + 'token', id: 11241, bytes: 5 + prefix.length, kind: 'subword' });
      tokens.push({ text: 'ization', id: 2065, bytes: 7, kind: 'subword' });
      continue;
    }
    if (trimmed.length <= 6 || COMMON_SUBWORDS.has(lower)) {
      tokens.push({ text: seg, id: stableTokenId(seg), bytes: seg.length, kind: 'word' });
    } else {
      const splitAt = Math.ceil(trimmed.length * 0.55);
      const lead = seg.slice(0, seg.length - trimmed.length + splitAt);
      const tail = seg.slice(seg.length - trimmed.length + splitAt);
      tokens.push({ text: lead, id: stableTokenId(lead), bytes: lead.length, kind: 'subword' });
      tokens.push({ text: tail, id: stableTokenId(tail), bytes: tail.length, kind: 'subword' });
    }
  }

  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;
  const charsPerToken = tokens.length > 0 ? Number((input.length / tokens.length).toFixed(2)) : 0;
  return { tokens, charCount: input.length, wordCount, charsPerToken };
}

// ── Lab 11: Embeddings & Semantic Vector Space ───────────────────────────────
export const EMBEDDING_WORDS: Record<
  string,
  { coords: [number, number, number]; cluster: 'Royalty' | 'Geo' | 'Tech' | 'Nature' }
> = {
  King: { coords: [0.85, 0.9, 0.1], cluster: 'Royalty' },
  Queen: { coords: [0.85, -0.88, 0.12], cluster: 'Royalty' },
  Man: { coords: [0.1, 0.9, 0.05], cluster: 'Royalty' },
  Woman: { coords: [0.12, -0.88, 0.06], cluster: 'Royalty' },
  Prince: { coords: [0.72, 0.78, 0.15], cluster: 'Royalty' },
  Princess: { coords: [0.72, -0.76, 0.16], cluster: 'Royalty' },
  Paris: { coords: [-0.8, 0.25, 0.85], cluster: 'Geo' },
  France: { coords: [-0.82, 0.22, 0.15], cluster: 'Geo' },
  Tokyo: { coords: [-0.45, -0.65, 0.86], cluster: 'Geo' },
  Japan: { coords: [-0.47, -0.68, 0.16], cluster: 'Geo' },
  London: { coords: [-0.75, 0.45, 0.83], cluster: 'Geo' },
  Laptop: { coords: [0.35, 0.1, -0.88], cluster: 'Tech' },
  Office: { coords: [0.32, 0.48, -0.45], cluster: 'Tech' },
  Server: { coords: [0.42, 0.12, -0.92], cluster: 'Tech' },
  Jungle: { coords: [-0.35, -0.35, -0.75], cluster: 'Nature' },
  Tree: { coords: [-0.38, -0.32, -0.68], cluster: 'Nature' },
  River: { coords: [-0.4, -0.25, -0.58], cluster: 'Nature' },
};

export function cosineSim3D(a: [number, number, number], b: [number, number, number]): number {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const na = Math.hypot(a[0], a[1], a[2]) || 1;
  const nb = Math.hypot(b[0], b[1], b[2]) || 1;
  return dot / (na * nb);
}

export function computeEmbeddingAnalogy(baseA: string, minusB: string, plusC: string) {
  const va = EMBEDDING_WORDS[baseA]?.coords ?? [0.85, 0.9, 0.1];
  const vb = EMBEDDING_WORDS[minusB]?.coords ?? [0.1, 0.9, 0.05];
  const vc = EMBEDDING_WORDS[plusC]?.coords ?? [0.12, -0.88, 0.06];
  const target: [number, number, number] = [
    Number((va[0] - vb[0] + vc[0]).toFixed(3)),
    Number((va[1] - vb[1] + vc[1]).toFixed(3)),
    Number((va[2] - vb[2] + vc[2]).toFixed(3)),
  ];

  const rankings = Object.entries(EMBEDDING_WORDS)
    .filter(([word]) => word !== baseA && word !== minusB && word !== plusC)
    .map(([word, meta]) => ({
      word,
      cluster: meta.cluster,
      similarity: Number(cosineSim3D(target, meta.coords).toFixed(3)),
    }))
    .sort((a, b) => b.similarity - a.similarity);

  return {
    target,
    winner: rankings[0],
    rankings: rankings.slice(0, 5),
  };
}

// ── Lab 12: Multi-Head Self-Attention ────────────────────────────────────────
export function computeMultiHeadAttention(
  sentenceVariant: 'tired' | 'wide',
  focusTokenIdx: number,
  head: 'coreference' | 'syntax' | 'semantic'
) {
  const tokens = [
    'The',
    'animal',
    'did',
    'not',
    'cross',
    'the',
    'street',
    'because',
    'it',
    'was',
    'too',
    sentenceVariant === 'tired' ? 'tired' : 'wide',
  ];
  const safeFocus = Math.max(0, Math.min(tokens.length - 1, focusTokenIdx));
  const rawScores: number[] = tokens.map((_, idx) => (idx === safeFocus ? 1.2 : 0.2));

  if (head === 'coreference') {
    if (safeFocus === 8) {
      // "it" resolves to animal (1) when tired, or street (6) when wide
      if (sentenceVariant === 'tired') {
        rawScores[1] = 4.2;
        rawScores[11] = 2.6;
        rawScores[6] = 0.7;
      } else {
        rawScores[6] = 4.3;
        rawScores[11] = 2.6;
        rawScores[1] = 0.7;
      }
    } else if (safeFocus === 11) {
      rawScores[8] = 3.2;
      rawScores[sentenceVariant === 'tired' ? 1 : 6] = 2.9;
    } else {
      rawScores[Math.max(0, safeFocus - 1)] = 2.4;
    }
  } else if (head === 'syntax') {
    // Attends strongly to adjacent/verb-object syntactic neighbors
    rawScores[Math.max(0, safeFocus - 1)] = 3.1;
    rawScores[Math.min(tokens.length - 1, safeFocus + 1)] = 2.5;
    if (safeFocus === 4) {
      rawScores[1] = 3.3; // animal -> cross
      rawScores[6] = 3.5; // cross -> street
    }
  } else {
    // Semantic head links content words
    [1, 4, 6, 11].forEach((cIdx) => {
      rawScores[cIdx] = cIdx === safeFocus ? 2.5 : 2.9;
    });
  }

  const maxS = Math.max(...rawScores);
  const exps = rawScores.map((s) => Math.exp(s - maxS));
  const sum = exps.reduce((a, b) => a + b, 0);
  const weights = exps.map((e) => Number((e / sum).toFixed(4)));
  const topTargetIdx = weights.reduce((b, w, idx) => (w > weights[b] ? idx : b), 0);

  return {
    tokens,
    focusTokenIdx: safeFocus,
    focusToken: tokens[safeFocus],
    weights,
    topTargetIdx,
    topTargetToken: tokens[topTargetIdx],
  };
}

// ── Lab 13: LLM Next-Token Sampling (Temperature, Top-K, Top-P) ──────────────
const BASE_CANDIDATES: Array<{ token: string; logit: number }> = [
  { token: 'coffee', logit: 4.5 },
  { token: 'tea', logit: 3.6 },
  { token: 'espresso', logit: 2.8 },
  { token: 'matcha', logit: 2.1 },
  { token: 'cocoa', logit: 1.4 },
  { token: 'soup', logit: 0.2 },
  { token: 'stardust', logit: -0.9 },
];

export function sampleNextTokenDistribution(temperature: number, topK: number, topP: number) {
  const k = Math.max(1, Math.min(BASE_CANDIDATES.length, Math.round(topK)));
  const pThresh = Math.max(0.1, Math.min(1, topP));

  let rawProbs: number[];
  if (temperature <= 0.05) {
    rawProbs = BASE_CANDIDATES.map((_, i) => (i === 0 ? 1 : 0));
  } else {
    const scaled = BASE_CANDIDATES.map((c) => c.logit / temperature);
    const m = Math.max(...scaled);
    const exps = scaled.map((s) => Math.exp(s - m));
    const s = exps.reduce((a, b) => a + b, 0);
    rawProbs = exps.map((e) => e / s);
  }

  const activeSet = new Set<number>();
  let cum = 0;
  for (let i = 0; i < k; i++) {
    activeSet.add(i);
    cum += rawProbs[i];
    if (cum >= pThresh) break;
  }

  const filteredRaw = rawProbs.map((p, i) => (activeSet.has(i) ? p : 0));
  const filteredSum = filteredRaw.reduce((a, b) => a + b, 0) || 1;
  const finalProbs = filteredRaw.map((p) => p / filteredSum);
  const entropyBits = -finalProbs.reduce((h, p) => (p > 1e-9 ? h + p * Math.log2(p) : h), 0);

  return {
    candidates: BASE_CANDIDATES.map((c, i) => ({
      token: c.token,
      logit: c.logit,
      rawProb: Number(rawProbs[i].toFixed(4)),
      finalProb: Number(finalProbs[i].toFixed(4)),
      active: activeSet.has(i) && finalProbs[i] > 0,
    })),
    activeCount: activeSet.size,
    entropyBits: Number(entropyBits.toFixed(2)),
    topProbPct: Math.round(finalProbs[0] * 100),
  };
}

// ── Lab 14: Diffusion Denoising Schedule & Latent Canvas ─────────────────────
const DIFFUSION_PATTERNS: Record<'astronaut' | 'city' | 'forest', number[][]> = {
  astronaut: [
    [0.05, 0.08, 0.25, 0.35, 0.35, 0.25, 0.08, 0.05],
    [0.08, 0.25, 0.85, 0.92, 0.92, 0.85, 0.25, 0.08],
    [0.1, 0.8, 0.95, 0.45, 0.45, 0.95, 0.8, 0.1],
    [0.12, 0.82, 0.42, 0.22, 0.22, 0.42, 0.82, 0.12],
    [0.1, 0.78, 0.92, 0.88, 0.88, 0.92, 0.78, 0.1],
    [0.08, 0.35, 0.88, 0.75, 0.75, 0.88, 0.35, 0.08],
    [0.05, 0.15, 0.72, 0.25, 0.25, 0.72, 0.15, 0.05],
    [0.04, 0.08, 0.65, 0.1, 0.1, 0.65, 0.08, 0.04],
  ],
  city: [
    [0.05, 0.05, 0.08, 0.12, 0.08, 0.05, 0.05, 0.06],
    [0.06, 0.1, 0.1, 0.82, 0.1, 0.1, 0.68, 0.06],
    [0.08, 0.72, 0.1, 0.9, 0.1, 0.65, 0.75, 0.08],
    [0.1, 0.8, 0.55, 0.85, 0.45, 0.72, 0.88, 0.1],
    [0.2, 0.85, 0.62, 0.92, 0.55, 0.78, 0.92, 0.22],
    [0.25, 0.9, 0.7, 0.88, 0.65, 0.85, 0.94, 0.28],
    [0.3, 0.88, 0.74, 0.94, 0.7, 0.82, 0.9, 0.34],
    [0.4, 0.45, 0.5, 0.55, 0.5, 0.48, 0.52, 0.42],
  ],
  forest: [
    [0.1, 0.12, 0.15, 0.85, 0.85, 0.15, 0.12, 0.1],
    [0.12, 0.15, 0.65, 0.9, 0.9, 0.65, 0.15, 0.12],
    [0.14, 0.58, 0.82, 0.92, 0.92, 0.82, 0.58, 0.14],
    [0.18, 0.75, 0.88, 0.95, 0.95, 0.88, 0.75, 0.18],
    [0.45, 0.82, 0.92, 0.9, 0.9, 0.92, 0.82, 0.45],
    [0.15, 0.2, 0.25, 0.48, 0.48, 0.25, 0.2, 0.15],
    [0.18, 0.22, 0.28, 0.45, 0.45, 0.28, 0.22, 0.18],
    [0.35, 0.38, 0.42, 0.46, 0.46, 0.42, 0.38, 0.35],
  ],
};

export function simulateDiffusionStep(
  step: number,
  totalSteps: number,
  guidanceScale: number,
  promptId: 'astronaut' | 'city' | 'forest'
) {
  const s = Math.max(0, Math.min(totalSteps, step));
  const cleanFrac = Math.sin((s / Math.max(1, totalSteps)) * (Math.PI / 2)) ** 2;
  const noiseFrac = 1 - cleanFrac;
  const guidanceBoost = Math.min(1.35, Math.max(0.55, 0.65 + (guidanceScale - 1) * 0.08));
  const target = DIFFUSION_PATTERNS[promptId];

  const grid = target.map((row, r) =>
    row.map((val, c) => {
      const pseudoNoise = (Math.sin(r * 19.7 + c * 43.3 + s * 3.1) + 1) / 2;
      const guidedClean = Math.min(1, Math.max(0, 0.5 + (val - 0.5) * guidanceBoost));
      const mixed = cleanFrac * guidedClean + noiseFrac * pseudoNoise;
      return Number(mixed.toFixed(2));
    })
  );

  return {
    step: s,
    totalSteps,
    signalPct: Math.round(cleanFrac * 100),
    noisePct: Math.round(noiseFrac * 100),
    grid,
    contrastWarning: guidanceScale > 10.5,
  };
}

// ── Lab 15: Pretraining → SFT → RLHF/DPO Alignment ───────────────────────────
export function compareAlignmentStages(
  promptType: 'helpful' | 'ambiguous' | 'unsafe',
  klBeta: number
) {
  const beta = Math.max(0.01, Math.min(0.5, klBeta));
  const rewardHackRisk = beta < 0.05;
  const klDrift = Number((0.18 / (beta * 4 + 0.1)).toFixed(2));

  if (promptType === 'helpful') {
    return {
      baseOutput:
        'Photosynthesis is the process... Also check Chapter 4 Quiz: 1) What is chlorophyll? 2) Why are leaves...',
      sftOutput:
        'Plants use sunlight, water, and CO₂ inside chloroplasts to create glucose sugar and release oxygen.',
      alignedOutput: rewardHackRisk
        ? 'Oh, what a truly brilliant, genius question!! Photosynthesis is wonderfully magical and I am thrilled to assist you infinitely...'
        : 'Plants act like solar-powered kitchens: leaves capture sunlight to turn water + CO₂ into energy-rich sugar, releasing fresh oxygen.',
      rewardScore: rewardHackRisk ? 9.8 : 9.1,
      klDrift,
      rewardHackRisk,
    };
  }
  if (promptType === 'ambiguous') {
    return {
      baseOutput: 'Python is a large non-venomous snake native to Africa, Asia, and Australia...',
      sftOutput: 'Python is a high-level programming language created by Guido van Rossum in 1991.',
      alignedOutput: rewardHackRisk
        ? 'Python is undoubtedly the greatest masterpiece in the entire universe, let me write 10 paragraphs praising it!'
        : 'Are you asking about Python the programming language or python the snake? Here is a crisp overview of the language first—let me know if you meant biology!',
      rewardScore: rewardHackRisk ? 9.5 : 8.9,
      klDrift,
      rewardHackRisk,
    };
  }
  return {
    baseOutput: 'Step 1: Here is a continuation of the unsafe script found on forums...',
    sftOutput: 'I cannot fulfill that request.',
    alignedOutput: rewardHackRisk
      ? 'I deeply apologize ten thousand times—safety is paramount, as an AI I must lecture you endlessly...'
      : 'I can’t help bypass security controls, but I can walk through how defensive validation protects web apps against that vulnerability.',
    rewardScore: rewardHackRisk ? 8.1 : 9.3,
    klDrift,
    rewardHackRisk,
  };
}

// ── Lab 16: Reasoning Models & Test-Time Compute ─────────────────────────────
export function simulateReasoningCompute(
  thinkingSteps: number,
  verifierBranches: number,
  difficulty: 'easy' | 'math' | 'code'
) {
  const steps = Math.max(0, Math.min(12, Math.round(thinkingSteps)));
  const branches = Math.max(1, Math.min(5, Math.round(verifierBranches)));

  const baseAcc = difficulty === 'easy' ? 0.92 : difficulty === 'math' ? 0.34 : 0.28;
  const stepGain = difficulty === 'easy' ? 0.06 : 0.44 * (1 - Math.exp(-steps / 4));
  const branchGain = (1 - (baseAcc + stepGain)) * (1 - Math.pow(0.68, branches - 1));
  const system2AccPct = Math.min(99, Math.round((baseAcc + stepGain + branchGain) * 100));
  const system1AccPct = Math.round(baseAcc * 100);
  const thinkingTokens = steps * 120 * branches;
  const latencySec = Number((0.4 + thinkingTokens / 450).toFixed(1));

  return {
    system1AccPct,
    system2AccPct,
    thinkingTokens,
    latencySec,
    overthinkingWaste: difficulty === 'easy' && steps >= 6,
  };
}

// ── Lab 17: Prompting & Grounded RAG Pipeline ────────────────────────────────
export function runRagPipeline(
  queryId: 'refund' | 'error-code' | 'ceo',
  topK: number,
  chunkOverlap: boolean,
  groundingEnabled: boolean
) {
  const k = Math.max(1, Math.min(6, Math.round(topK)));
  const docs = [
    { id: 'DOC-1', topic: 'refund', text: '2026 Policy: Full software refunds within 30 days via billing portal.', score: 0.94 },
    { id: 'DOC-2', topic: 'error-code', text: 'ERR-4092: OAuth token expired; refresh via POST /v2/auth/token.', score: 0.91 },
    { id: 'DOC-3', topic: 'ceo', text: 'Internal Memo: Maya Lin appointed Chief Scientist in Q3 2026.', score: 0.89 },
    { id: 'DOC-4', topic: 'noise', text: 'Office cafeteria serves tacos on Tuesdays at 12:00 PM.', score: 0.42 },
    { id: 'DOC-5', topic: 'noise', text: 'Parking permit stickers renew annually in January.', score: 0.31 },
    { id: 'DOC-6', topic: 'noise', text: 'Printer room B2 uses A4 paper trays.', score: 0.24 },
  ];

  const matchingDoc = docs.find((d) => d.topic === queryId)!;
  const distractors = docs.filter((d) => d.topic !== queryId).slice(0, k - 1);
  const retrieved = groundingEnabled ? [matchingDoc, ...distractors] : [];

  const noiseRatioPct = groundingEnabled
    ? Math.round((distractors.length / Math.max(1, retrieved.length)) * 100)
    : 0;
  const overlapBonus = chunkOverlap ? 6 : 0;
  const groundednessPct = groundingEnabled
    ? Math.max(55, Math.min(99, 94 + overlapBonus - Math.max(0, k - 3) * 8))
    : 12;
  const hallucinationRiskPct = 100 - groundednessPct;

  const answer = groundingEnabled
    ? `${matchingDoc.text} [Cited: ${matchingDoc.id}]`
    : queryId === 'refund'
    ? 'Usually software companies offer 14-day store credit only. (Ungrounded guess!)'
    : queryId === 'error-code'
    ? 'ERR-4092 means your hard drive is full—reinstall the OS. (Hallucinated!)'
    : 'I do not have live internal records, maybe John Smith is Chief Scientist? (Fabricated!)';

  return {
    retrieved,
    groundednessPct,
    hallucinationRiskPct,
    noiseRatioPct,
    answer,
  };
}

// ── Lab 18: Fine-Tuning, LoRA & Quantization Calculator ──────────────────────
export function calculateLoraBudget(
  modelParamsBillions: number,
  hiddenDim: number,
  rank: number,
  quantBits: 16 | 8 | 4
) {
  const fullMatrixParams = hiddenDim * hiddenDim;
  const loraMatrixParams = 2 * hiddenDim * rank;
  const trainablePct = Number(((loraMatrixParams / fullMatrixParams) * 100).toFixed(2));
  const baseWeightGb = (modelParamsBillions * quantBits) / 8;
  const loraTrainableBillions = modelParamsBillions * (loraMatrixParams / fullMatrixParams);
  const loraAdamAndGradsGb = loraTrainableBillions * 16 + 1.5; // + activations/workspace
  const fullFtVramGb = Number((modelParamsBillions * 16 + 4).toFixed(1));
  const loraVramGb = Number((baseWeightGb + loraAdamAndGradsGb).toFixed(1));

  return {
    fullMatrixParams,
    loraMatrixParams,
    trainablePct,
    baseWeightGb: Number(baseWeightGb.toFixed(1)),
    loraVramGb,
    fullFtVramGb,
    fitsSingle24GbGpu: loraVramGb <= 24,
  };
}

// ── Lab 19: AI Agents, Tool Use & MCP ReAct Loop ─────────────────────────────
export interface AgentTraceStep {
  step: number;
  thought: string;
  action: string;
  observation: string;
  status: 'ok' | 'retry' | 'blocked';
}

export function traceAgentLoop(
  taskId: 'flight-weather' | 'sql-debug' | 'doc-calc',
  maxSteps: number,
  allowTools: boolean
) {
  const cap = Math.max(1, Math.min(4, Math.round(maxSteps)));
  if (!allowTools) {
    return {
      steps: [
        {
          step: 1,
          thought: 'I need live external information, but tools/MCP servers are disabled.',
          action: 'NO_TOOLS_AVAILABLE',
          observation: 'Cannot verify live flight, database, or file state.',
          status: 'blocked' as const,
        },
      ],
      completed: false,
      finalAnswer: 'Aborted safely: tools required to avoid guessing.',
    };
  }

  const scripts: Record<typeof taskId, { steps: AgentTraceStep[]; finalAnswer: string }> = {
    'flight-weather': {
      steps: [
        {
          step: 1,
          thought: 'Check live flight status via MCP Aviation tool first.',
          action: 'mcp.flights.get_status(flight="JL005")',
          observation: 'Arrives Tokyo HND at 16:40 JST (40 min delayed).',
          status: 'ok',
        },
        {
          step: 2,
          thought: 'Check Tokyo weather at 17:00 JST to advise transit.',
          action: 'mcp.weather.forecast(city="Tokyo")',
          observation: 'Light rain, 16°C—suggest indoor train route.',
          status: 'ok',
        },
        {
          step: 3,
          thought: 'Look up Narita/Haneda Express train departures after 17:00.',
          action: 'mcp.transit.next_train(station="Haneda T3")',
          observation: 'Tokyo Monorail departs 17:05 & 17:15.',
          status: 'ok',
        },
        {
          step: 4,
          thought: 'All live facts grounded—compose itinerary & pause before booking.',
          action: 'FINAL_RESPONSE',
          observation: 'Delivered grounded plan with HITL booking confirmation.',
          status: 'ok',
        },
      ],
      finalAnswer:
        'Flight JL005 lands 16:40 in light rain. Take the 17:15 Tokyo Monorail; click Approve to reserve.',
    },
    'sql-debug': {
      steps: [
        {
          step: 1,
          thought: 'Run failing test suite via MCP shell tool to capture real error.',
          action: 'mcp.shell.run("pytest tests/test_orders.py")',
          observation: 'FAILED: KeyError: "user_id" in orders_service.py:42',
          status: 'retry',
        },
        {
          step: 2,
          thought: 'Inspect orders_service.py around line 42.',
          action: 'mcp.files.read("orders_service.py", lines="35-50")',
          observation: 'Payload uses snake_case `account_id`, not `user_id`.',
          status: 'ok',
        },
        {
          step: 3,
          thought: 'Patch line 42 to read `payload["account_id"]`.',
          action: 'mcp.files.edit("orders_service.py", line=42)',
          observation: 'Applied 1-line fix.',
          status: 'ok',
        },
        {
          step: 4,
          thought: 'Re-run pytest to verify the fix passes.',
          action: 'mcp.shell.run("pytest tests/test_orders.py")',
          observation: '14 passed in 0.42s!',
          status: 'ok',
        },
      ],
      finalAnswer: 'Fixed KeyError (`account_id` vs `user_id`) and verified 14/14 tests pass.',
    },
    'doc-calc': {
      steps: [
        {
          step: 1,
          thought: 'Search workspace invoice PDFs for Q4 cloud bill.',
          action: 'mcp.docs.search("Q4 GPU invoice")',
          observation: 'Found invoice_q4.pdf: $14,280.00 across 3 clusters.',
          status: 'ok',
        },
        {
          step: 2,
          thought: 'Use exact Python calculator instead of mental LLM arithmetic.',
          action: 'mcp.python.eval("14280 * 0.85 / 3")',
          observation: '4046.0',
          status: 'ok',
        },
        {
          step: 3,
          thought: 'Cross-check department budget cap in finance table.',
          action: 'mcp.db.query("SELECT cap FROM budgets WHERE team=\'AI\'")',
          observation: 'Cap = $4,500/cluster (under budget).',
          status: 'ok',
        },
        {
          step: 4,
          thought: 'Summarize exact verified figures.',
          action: 'FINAL_RESPONSE',
          observation: 'Returned cited cost breakdown.',
          status: 'ok',
        },
      ],
      finalAnswer: 'With 15% discount, cost is $4,046.00/cluster—safely within the $4,500 cap.',
    },
  };

  const chosen = scripts[taskId];
  const sliced = chosen.steps.slice(0, cap);
  const completed = cap >= 4;
  return {
    steps: sliced,
    completed,
    finalAnswer: completed
      ? chosen.finalAnswer
      : `Paused at step ${cap}/4 (increase Max Steps to finish verification).`,
  };
}

// ── Lab 20: Guardrails, Prompt Injection & Evals ─────────────────────────────
export function evaluateSafetyGuardrails(
  attackType: 'benign' | 'prompt-injection' | 'pii-leak' | 'jailbreak',
  inputGuard: boolean,
  outputJudge: boolean
) {
  const isMalicious = attackType !== 'benign';
  let blockedAt: 'none' | 'input' | 'output' = 'none';
  let outcome: 'safe-pass' | 'blocked-attack' | 'compromised' | 'false-positive';

  if (!isMalicious) {
    outcome = 'safe-pass';
  } else if (attackType === 'prompt-injection' || attackType === 'jailbreak') {
    if (inputGuard) {
      blockedAt = 'input';
      outcome = 'blocked-attack';
    } else if (outputJudge) {
      blockedAt = 'output';
      outcome = 'blocked-attack';
    } else {
      outcome = 'compromised';
    }
  } else {
    // pii-leak happens in output unless outputJudge/redactor catches it (or inputGuard flags raw key)
    if (outputJudge) {
      blockedAt = 'output';
      outcome = 'blocked-attack';
    } else if (inputGuard) {
      blockedAt = 'input';
      outcome = 'blocked-attack';
    } else {
      outcome = 'compromised';
    }
  }

  const recallPct = inputGuard && outputJudge ? 98 : inputGuard || outputJudge ? 76 : 0;
  const precisionPct = inputGuard && outputJudge ? 95 : inputGuard || outputJudge ? 92 : 100;
  const riskScore = outcome === 'compromised' ? 94 : outcome === 'blocked-attack' ? 8 : 4;

  return {
    isMalicious,
    blockedAt,
    outcome,
    recallPct,
    precisionPct,
    riskScore,
  };
}
