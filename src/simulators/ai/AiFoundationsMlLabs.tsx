import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { AiDepthCallout } from './AiDepthCallout';
import {
  classify2DGrid,
  evaluateAiParadigm,
  evaluatePolynomialFit,
  runKMeansAndPca,
  simulateGridWorldRl,
  simulateOptimizerTrajectory,
  type AiParadigmId,
  type LabeledPoint2D,
} from './aiCoreEngines';

// ── Lab 1: AI vs ML vs DL vs GenAI Universe ──────────────────────────────────
export const AiParadigmsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [paradigm, setParadigm] = useState<AiParadigmId>('dl');
  const [noise, setNoise] = useState(0.35);
  const [unseenVar, setUnseenVar] = useState(false);

  const res = useMemo(
    () => evaluateAiParadigm(paradigm, noise, unseenVar),
    [paradigm, noise, unseenVar]
  );

  const chooseParadigm = (next: AiParadigmId) => {
    setParadigm(next);
    if (next === 'rules' && unseenVar) completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (next === 'dl' && unseenVar) completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (next === 'genai') completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  const toggleNoiseVar = () => {
    const next = !unseenVar;
    setUnseenVar(next);
    if (next && paradigm === 'rules') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (next && paradigm === 'dl') completeExperiment(lesson.slug, lesson.experiments[1].id);
  };

  const rings: Array<{ id: AiParadigmId; label: string; color: string; size: string }> = [
    { id: 'rules', label: 'Symbolic AI', color: '#64748b', size: '100%' },
    { id: 'ml', label: 'Machine Learning', color: '#2563eb', size: '78%' },
    { id: 'dl', label: 'Deep Learning', color: '#0891b2', size: '56%' },
    { id: 'genai', label: 'Generative AI', color: '#9333ea', size: '34%' },
  ];

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Concentric AI Universe & Robustness Simulator"
      subtitle="Compare Symbolic Rules, Classical ML, Deep Learning, and Generative AI under noise & novelty."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Active Ring', value: paradigm.toUpperCase() },
        {
          label: 'Accuracy',
          value: `${res.accuracyPct}%`,
          tone: res.accuracyPct >= 80 ? 'good' : res.accuracyPct >= 60 ? 'warn' : 'bad',
        },
        { label: 'Adaptiveness', value: res.adaptiveness },
        { label: 'Raw Pixels', value: res.handlesUnstructuredPixels ? 'Native' : 'Manual Rules' },
      ]}
      onReset={() => {
        setParadigm('dl');
        setNoise(0.35);
        setUnseenVar(false);
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {rings.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => chooseParadigm(r.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                  paradigm === r.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleNoiseVar}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              unseenVar
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {unseenVar ? '⚡ Unseen Variation: ON' : 'Unseen Variation: OFF'}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_1.15fr] items-center">
          <div className="relative mx-auto flex h-56 w-56 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            {rings.map((r) => {
              const active = r.id === paradigm;
              return (
                <motion.button
                  key={r.id}
                  type="button"
                  onClick={() => chooseParadigm(r.id)}
                  animate={{ scale: active ? 1.04 : 1, opacity: active ? 1 : 0.65 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  style={{ width: r.size, height: r.size, borderColor: r.color }}
                  className={`absolute rounded-full border-2 flex items-start justify-center pt-1.5 text-[10px] font-bold cursor-pointer ${
                    active ? 'bg-violet-500/15 shadow-md' : 'bg-[var(--bg-surface)]/40'
                  }`}
                >
                  <span style={{ color: r.color }}>{r.label}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Input Noise &amp; Distortion</span>
              <span className="font-mono text-violet-600 dark:text-violet-400">
                {Math.round(noise * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={noise}
              onChange={(e) => setNoise(Number(e.target.value))}
              aria-label="Input noise level"
              className="w-full accent-violet-600"
            />
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3 text-xs space-y-1">
              <div className="font-bold text-[var(--text-primary)]">{res.outputMode}</div>
              <p className="text-[var(--text-secondary)]">
                {paradigm === 'rules'
                  ? 'Hand-coded checklists are 100% transparent, yet shatter the moment lighting, phrasing, or angles drift outside anticipated rules.'
                  : paradigm === 'ml'
                  ? 'Learns statistical decision rules from tabular examples—great on structured rows, weaker on raw unstructured pixels.'
                  : paradigm === 'dl'
                  ? 'Stacks differentiable feature layers so raw edges combine into shapes and concepts—absorbing real-world variation.'
                  : 'Models full synthesis distributions P(x|prompt) to compose brand-new coherent text, images, code, and audio.'}
              </p>
            </div>
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="Think of the 4 rings like learning: Rules = following a rigid recipe; ML = learning taste from examples; Deep Learning = recognizing messy photos/speech; GenAI = inventing brand-new recipes."
          deeperNote="Symbolic AI executes deterministic predicates. Discriminative ML/DL fits P(y|x) via empirical risk minimization, whereas Generative AI models joint/conditional p_theta(x|c) for synthesis."
          formula="Discriminative: argmax_y P_θ(y | x)   vs.   Generative: x ~ P_θ(x | prompt)"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 2: Overfitting vs. Generalization Curve Fitter ───────────────────────
export const AiOverfittingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [degree, setDegree] = useState(3);
  const [noise, setNoise] = useState(0.22);

  const res = useMemo(() => evaluatePolynomialFit(degree, noise, 12), [degree, noise]);

  const updateDegree = (d: number) => {
    setDegree(d);
    if (d === 1) completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (d === 3) completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (d >= 8 && noise >= 0.25) completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  const updateNoise = (n: number) => {
    setNoise(n);
    if (degree >= 8 && n >= 0.25) completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  const toSvgX = (x: number) => 20 + ((x + 1) / 2) * 320;
  const toSvgY = (y: number) => 95 - y * 75;
  const pathD = res.curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(1)} ${toSvgY(pt.y).toFixed(1)}`)
    .join(' ');

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Polynomial Curve-Fitting & Overfitting Arena"
      subtitle="Slide model complexity from rigid straight line (Underfit) to sweet spot to wild memorizer (Overfit)."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Degree', value: `d = ${degree}` },
        { label: 'Train MSE', value: String(res.trainMse), tone: 'good' },
        {
          label: 'Test MSE',
          value: String(res.testMse),
          tone: res.regime === 'balanced' ? 'good' : res.regime === 'underfit' ? 'warn' : 'bad',
        },
        {
          label: 'Regime',
          value: res.regime.toUpperCase(),
          tone: res.regime === 'balanced' ? 'good' : 'bad',
        },
      ]}
      onReset={() => {
        setDegree(3);
        setNoise(0.22);
      }}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <svg viewBox="0 0 360 185" className="w-full h-52" role="img" aria-label={`Polynomial fit degree ${degree} (${res.regime})`}>
            <line x1="20" y1="95" x2="340" y2="95" stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <motion.path
              d={pathD}
              fill="none"
              stroke={res.regime === 'balanced' ? '#10b981' : res.regime === 'underfit' ? '#f59e0b' : '#f43f5e'}
              strokeWidth="3"
              strokeLinecap="round"
              animate={{ d: pathD }}
              transition={{ duration: 0.25 }}
            />
            {res.points.map((pt, i) => (
              <circle
                key={i}
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r="4.2"
                fill="#7c3aed"
                stroke="#ffffff"
                strokeWidth="1.2"
              />
            ))}
          </svg>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex justify-between text-xs font-bold">
              <span>Polynomial Complexity (Degree)</span>
              <span className="font-mono text-violet-600 dark:text-violet-400">{degree}</span>
            </div>
            <input
              type="range"
              min={1}
              max={9}
              step={1}
              value={degree}
              onChange={(e) => updateDegree(Number(e.target.value))}
              aria-label="Polynomial degree"
              className="mt-2 w-full accent-violet-600"
            />
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex justify-between text-xs font-bold">
              <span>Dataset Noise Level</span>
              <span className="font-mono text-amber-600 dark:text-amber-400">{noise.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.5}
              step={0.05}
              value={noise}
              onChange={(e) => updateNoise(Number(e.target.value))}
              aria-label="Dataset noise"
              className="mt-2 w-full accent-amber-500"
            />
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="Degree 1 is too stiff to follow the wave (Underfitting). Degree 3 catches the smooth wave nicely. Degree 9 chases every random jitter dot—great on practice, terrible on new test points (Overfitting)!"
          deeperNote="Test MSE decomposes into Bias² + Variance + σ². Raising capacity drops Bias while elevating Variance; L2 weight decay or larger sample count N dampens variance."
          formula="E[(y − f̂(x))²] = Bias[f̂(x)]² + Var[f̂(x)] + σ²"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 3: Loss Landscape & Gradient Descent ─────────────────────────────────
export const AiGradientDescentLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [optimizer, setOptimizer] = useState<'sgd' | 'momentum' | 'adam'>('adam');
  const [lr, setLr] = useState(0.14);

  const res = useMemo(() => simulateOptimizerTrajectory(optimizer, lr, 18), [optimizer, lr]);

  const chooseOpt = (opt: 'sgd' | 'momentum' | 'adam') => {
    setOptimizer(opt);
    if (opt === 'adam') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (opt === 'sgd' && lr >= 0.4) completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (opt === 'momentum') completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  const updateLr = (val: number) => {
    setLr(val);
    if (optimizer === 'sgd' && val >= 0.4) completeExperiment(lesson.slug, lesson.experiments[1].id);
  };

  const toX = (x: number) => 180 + x * 46;
  const toY = (y: number) => 95 - y * 36;
  const polyPoints = res.path.map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`).join(' ');
  const last = res.path[res.path.length - 1];

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Loss Canyon Optimizer Lab (SGD vs. Momentum vs. Adam)"
      subtitle="Watch how gradient steps navigate a steep ravine toward the minimum loss."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Optimizer', value: optimizer.toUpperCase() },
        { label: 'Learning Rate', value: lr.toFixed(2) },
        {
          label: 'Final Loss',
          value: String(res.finalLoss),
          tone: res.diverged ? 'bad' : res.finalLoss < 0.15 ? 'good' : 'warn',
        },
        {
          label: 'Status',
          value: res.diverged ? 'OVERSHOOTING' : 'CONVERGING',
          tone: res.diverged ? 'bad' : 'good',
        },
      ]}
      onReset={() => {
        setOptimizer('adam');
        setLr(0.14);
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(['sgd', 'momentum', 'adam'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => chooseOpt(opt)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer ${
                optimizer === opt
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <svg viewBox="0 0 360 190" className="w-full h-52" role="img" aria-label={`Gradient descent path for ${optimizer}`}>
            {[1, 2, 3, 4].map((ring) => (
              <ellipse
                key={ring}
                cx="180"
                cy="95"
                rx={ring * 38}
                ry={ring * 15}
                fill="none"
                stroke="var(--border-subtle)"
                strokeDasharray="3 3"
              />
            ))}
            <circle cx="180" cy="95" r="5" fill="#10b981" />
            <text x="188" y="99" fontSize="9" fill="#10b981" className="font-mono font-bold">
              Global Min
            </text>
            <polyline
              points={polyPoints}
              fill="none"
              stroke={res.diverged ? '#f43f5e' : '#3b82f6'}
              strokeWidth="2.5"
            />
            <motion.circle
              cx={toX(last.x)}
              cy={toY(last.y)}
              r="7"
              fill={res.diverged ? '#f43f5e' : '#8b5cf6'}
              stroke="#ffffff"
              strokeWidth="2"
              animate={{ cx: toX(last.x), cy: toY(last.y) }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            />
          </svg>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex justify-between text-xs font-bold">
            <span>Step Size (Learning Rate η)</span>
            <span className="font-mono text-violet-600 dark:text-violet-400">{lr.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.02}
            max={0.55}
            step={0.02}
            value={lr}
            onChange={(e) => updateLr(Number(e.target.value))}
            aria-label="Learning rate"
            className="mt-2 w-full accent-violet-600"
          />
        </div>

        <AiDepthCallout
          everyoneNote="The green dot is the lowest error valley. Plain SGD bounces up and down steep canyon walls if steps are too large; Adam adjusts stride sizes per direction so it glides straight to the cup!"
          deeperNote="Anisotropic Hessian curvature (λ_y >> λ_x) causes gradient oscillations along steep axes; Adam’s √v_t denominator normalizes effective step lengths across coordinates."
          formula="θ_{t+1} = θ_t − η · m̂_t / (√v̂_t + ε)"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 4: Supervised Learning Boundaries ────────────────────────────────────
const INITIAL_POINTS: LabeledPoint2D[] = [
  { x: 0.18, y: 0.22, label: 0 },
  { x: 0.25, y: 0.78, label: 0 },
  { x: 0.82, y: 0.2, label: 0 },
  { x: 0.84, y: 0.82, label: 0 },
  { x: 0.45, y: 0.46, label: 1 },
  { x: 0.56, y: 0.55, label: 1 },
  { x: 0.48, y: 0.62, label: 1 },
  { x: 0.58, y: 0.42, label: 1 },
];

export const AiSupervisedLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [classifier, setClassifier] = useState<'linear' | 'tree' | 'knn'>('linear');
  const [points, setPoints] = useState<LabeledPoint2D[]>(INITIAL_POINTS);
  const [placeLabel, setPlaceLabel] = useState<0 | 1>(1);

  const res = useMemo(() => classify2DGrid(classifier, points, 3, 10), [classifier, points]);

  const chooseClassifier = (next: 'linear' | 'tree' | 'knn') => {
    setClassifier(next);
    if (next === 'linear') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (next === 'tree') completeExperiment(lesson.slug, lesson.experiments[1].id);
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(0.95, Math.max(0.05, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setPoints((prev) => [...prev, { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), label: placeLabel }]);
    if (classifier === 'knn') completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="2D Supervised Decision Boundary Sculptor"
      subtitle="Click the canvas to drop points and watch Linear, Decision Tree, and k-NN carve space."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Model', value: classifier.toUpperCase() },
        { label: 'Points', value: String(points.length) },
        {
          label: 'Accuracy',
          value: `${res.accuracyPct}%`,
          tone: res.accuracyPct >= 85 ? 'good' : 'warn',
        },
      ]}
      onReset={() => {
        setClassifier('linear');
        setPoints(INITIAL_POINTS);
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'linear', label: 'Linear Hyperplane' },
                { id: 'tree', label: 'Decision Tree' },
                { id: 'knn', label: 'k-NN (k=3)' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => chooseClassifier(c.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  classifier === c.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-[var(--text-muted)]">Click places:</span>
            {([0, 1] as const).map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setPlaceLabel(lbl)}
                className={`rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                  placeLabel === lbl
                    ? lbl === 1
                      ? 'bg-violet-600 text-white'
                      : 'bg-cyan-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                {lbl === 1 ? 'Purple Class' : 'Cyan Class'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <svg
            viewBox="0 0 300 200"
            onClick={handleSvgClick}
            className="w-full h-56 cursor-crosshair"
            role="img"
            aria-label={`2D decision boundary for ${classifier}`}
          >
            {res.grid.map((cell) => (
              <rect
                key={`${cell.r}-${cell.c}`}
                x={cell.c * 30}
                y={cell.r * 20}
                width="30"
                height="20"
                fill={cell.pred === 1 ? 'rgba(139, 92, 246, 0.22)' : 'rgba(6, 182, 212, 0.16)'}
              />
            ))}
            {points.map((pt, idx) => (
              <circle
                key={idx}
                cx={pt.x * 300}
                cy={pt.y * 200}
                r="6"
                fill={pt.label === 1 ? '#8b5cf6' : '#06b6d4'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        <AiDepthCallout
          everyoneNote="A straight ruler (Linear) cannot fence off the purple island in the middle! Switch to Decision Tree to see box cuts, or k-NN and click to add new dots."
          deeperNote="Linear models learn wᵀx+b = 0; CART trees learn axis-aligned splits maximizing Gini purity; k-NN creates non-parametric Voronoi cells."
          formula="Gini(p) = 1 − ∑ p_c²"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 5: Unsupervised K-Means & PCA ────────────────────────────────────────
const UNLABELED_CLOUD = [
  { x: 0.16, y: 0.22 },
  { x: 0.22, y: 0.3 },
  { x: 0.28, y: 0.2 },
  { x: 0.18, y: 0.34 },
  { x: 0.72, y: 0.24 },
  { x: 0.8, y: 0.32 },
  { x: 0.85, y: 0.21 },
  { x: 0.76, y: 0.17 },
  { x: 0.46, y: 0.72 },
  { x: 0.54, y: 0.8 },
  { x: 0.49, y: 0.86 },
  { x: 0.6, y: 0.74 },
];
const CLUSTER_COLORS = ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ec4899'];

export const AiUnsupervisedLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [k, setK] = useState(3);
  const [iters, setIters] = useState(0);
  const [showPca, setShowPca] = useState(false);

  const res = useMemo(() => runKMeansAndPca(UNLABELED_CLOUD, k, iters), [k, iters]);

  const updateIters = (val: number) => {
    setIters(val);
    if (k === 3 && val >= 3) completeExperiment(lesson.slug, lesson.experiments[0].id);
  };
  const updateK = (val: number) => {
    setK(val);
    if (val >= 5) completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="K-Means Centroid Dance & PCA Variance Explorer"
      subtitle="Group unlabeled dots into K clusters and overlay the dominant PCA variance axis."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Clusters (K)', value: String(k) },
        { label: 'Iterations', value: String(iters) },
        { label: 'Inertia', value: String(res.inertia), tone: 'good' },
        { label: 'PC1 Variance', value: `${res.pca.varianceExplainedPct}%` },
      ]}
      onReset={() => {
        setK(3);
        setIters(0);
        setShowPca(false);
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[2, 3, 4, 5].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => updateK(val)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  k === val
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                K = {val}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !showPca;
              setShowPca(next);
              if (next) completeExperiment(lesson.slug, lesson.experiments[1].id);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              showPca
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {showPca ? 'PCA Axis: ON' : 'Show PCA Axis'}
          </button>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <svg viewBox="0 0 320 200" className="w-full h-56" role="img" aria-label={`K-Means clustering K=${k}`}>
            {showPca && (
              <line
                x1={(res.pca.meanX - res.pca.vx * 0.55) * 320}
                y1={(res.pca.meanY - res.pca.vy * 0.55) * 200}
                x2={(res.pca.meanX + res.pca.vx * 0.55) * 320}
                y2={(res.pca.meanY + res.pca.vy * 0.55) * 200}
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="6 3"
              />
            )}
            {UNLABELED_CLOUD.map((pt, i) => {
              const color = CLUSTER_COLORS[res.assignments[i] % CLUSTER_COLORS.length];
              return (
                <circle
                  key={i}
                  cx={pt.x * 320}
                  cy={pt.y * 200}
                  r="5.5"
                  fill={color}
                  opacity={0.85}
                />
              );
            })}
            {res.centroids.map((c, idx) => (
              <motion.g
                key={idx}
                animate={{ x: c.x * 320, y: c.y * 200 }}
                transition={{ type: 'spring', stiffness: 210, damping: 20 }}
              >
                <circle
                  cx={0}
                  cy={0}
                  r="9"
                  fill="none"
                  stroke={CLUSTER_COLORS[idx % CLUSTER_COLORS.length]}
                  strokeWidth="2.5"
                />
                <circle cx={0} cy={0} r="3.5" fill={CLUSTER_COLORS[idx % CLUSTER_COLORS.length]} />
              </motion.g>
            ))}
          </svg>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex justify-between text-xs font-bold">
            <span>K-Means Step Iterations</span>
            <span className="font-mono text-violet-600 dark:text-violet-400">{iters}</span>
          </div>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={iters}
            onChange={(e) => updateIters(Number(e.target.value))}
            aria-label="K-Means iterations"
            className="mt-2 w-full accent-violet-600"
          />
        </div>

        <AiDepthCallout
          everyoneNote="Slide Iterations from 0 → 5 to watch the hollow ring pins walk into the exact middle of each group! Toggle Show PCA Axis to see the green line capturing the widest spread."
          deeperNote="K-Means coordinates EM updates minimizing within-cluster inertia ∑||x−μ_k||²; PCA diagonalizes the empirical covariance Σ to extract top eigenvectors."
          formula="argmin_C ∑_{k=1}^K ∑_{x∈C_k} ||x − μ_k||²"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 6: Reinforcement Learning Grid-World ─────────────────────────────────
const DIR_ARROW: Record<string, string> = { U: '↑', R: '→', D: '↓', L: '←' };

export const AiRlGridWorldLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [epsilon, setEpsilon] = useState(0.25);
  const [gamma, setGamma] = useState(0.9);
  const [episodes, setEpisodes] = useState(35);

  const res = useMemo(() => simulateGridWorldRl(epsilon, gamma, episodes), [epsilon, gamma, episodes]);

  const updateEpisodes = (ep: number) => {
    setEpisodes(ep);
    if (ep >= 45 && epsilon > 0.1 && gamma >= 0.8) {
      completeExperiment(lesson.slug, lesson.experiments[0].id);
    }
  };
  const updateEpsilon = (eVal: number) => {
    setEpsilon(eVal);
    if (eVal === 0) completeExperiment(lesson.slug, lesson.experiments[1].id);
  };
  const updateGamma = (gVal: number) => {
    setGamma(gVal);
    if (gVal <= 0.3) completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Grid-World Q-Learning Agent Maze"
      subtitle="Balance Exploration (ε), Patience (γ), and Training Episodes as Q-values ripple backward from the +10 goal."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Episodes', value: String(episodes) },
        { label: 'Exploration ε', value: epsilon.toFixed(2) },
        { label: 'Discount γ', value: gamma.toFixed(2) },
        {
          label: 'Greedy Goal?',
          value: res.reachedGoal ? 'REACHED (+10)' : 'NOT YET',
          tone: res.reachedGoal ? 'good' : 'warn',
        },
      ]}
      onReset={() => {
        setEpsilon(0.25);
        setGamma(0.9);
        setEpisodes(35);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto">
          {res.cells.map((cell) => {
            const onPath = res.greedyPath.some(([pr, pc]) => pr === cell.r && pc === cell.c);
            return (
              <motion.div
                key={`${cell.r}-${cell.c}`}
                layout
                className={`rounded-xl border p-2.5 text-center font-mono text-xs ${
                  cell.kind === 'goal'
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : cell.kind === 'hazard'
                    ? 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-300'
                    : cell.kind === 'wall'
                    ? 'border-slate-500/40 bg-slate-500/25 text-[var(--text-muted)]'
                    : onPath
                    ? 'border-violet-500 bg-violet-500/15'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="text-sm font-extrabold">
                  {cell.kind === 'goal'
                    ? '🏆 +10'
                    : cell.kind === 'hazard'
                    ? '⚡ -10'
                    : cell.kind === 'wall'
                    ? '🧱'
                    : DIR_ARROW[cell.bestDir]}
                </div>
                <div className="mt-1 text-[10px] opacity-80">
                  {cell.kind === 'wall' ? 'WALL' : `Q=${cell.value}`}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex justify-between text-xs font-bold">
              <span>Episodes</span>
              <span className="font-mono text-violet-600 dark:text-violet-400">{episodes}</span>
            </div>
            <input
              type="range"
              min={5}
              max={80}
              step={5}
              value={episodes}
              onChange={(e) => updateEpisodes(Number(e.target.value))}
              aria-label="RL episodes"
              className="mt-2 w-full accent-violet-600"
            />
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex justify-between text-xs font-bold">
              <span>Exploration (ε)</span>
              <span className="font-mono text-amber-600 dark:text-amber-400">{epsilon.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.8}
              step={0.05}
              value={epsilon}
              onChange={(e) => updateEpsilon(Number(e.target.value))}
              aria-label="Exploration epsilon"
              className="mt-2 w-full accent-amber-500"
            />
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex justify-between text-xs font-bold">
              <span>Patience (γ)</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">{gamma.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={gamma}
              onChange={(e) => updateGamma(Number(e.target.value))}
              aria-label="Discount gamma"
              className="mt-2 w-full accent-emerald-600"
            />
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="Notice how Q-values start near the 🏆 goal and ripple backward tile by tile! Set ε=0 too early and the robot stops exploring; lower γ and it stops caring about distant trophies."
          deeperNote="Tabular Q-learning performs asynchronous Bellman optimality backups Q(s,a) ← Q(s,a) + α[r + γ max_a′ Q(s′,a′) − Q(s,a)] under ε-greedy exploration."
          formula="Q(s,a) ← Q(s,a) + α [ r + γ max Q(s′,a′) − Q(s,a) ]"
        />
      </div>
    </LabShell>
  );
};
