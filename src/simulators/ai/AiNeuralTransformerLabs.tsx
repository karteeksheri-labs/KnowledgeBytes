import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { AiDepthCallout } from './AiDepthCallout';
import {
  applyConvolutionFilter,
  computeEmbeddingAnalogy,
  computeMultiHeadAttention,
  evaluateXorMlp,
  simulateBackpropDepth,
  tokenizeSubwordsBpe,
  type ConvKernelType,
} from './aiCoreEngines';

// ── Lab 7: Neurons, Activations & XOR MLP ────────────────────────────────────
export const AiMlpXorLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [hiddenUnits, setHiddenUnits] = useState<1 | 2 | 4>(2);
  const [activation, setActivation] = useState<'linear' | 'sigmoid' | 'relu' | 'gelu'>('relu');

  const res = useMemo(() => evaluateXorMlp(hiddenUnits, activation), [hiddenUnits, activation]);

  const chooseAct = (act: 'linear' | 'sigmoid' | 'relu' | 'gelu') => {
    setActivation(act);
    if (act === 'linear') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (act === 'relu' && hiddenUnits >= 2) completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (act === 'gelu' && hiddenUnits >= 2) completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Interactive MLP XOR Boundary & Activation Lab"
      subtitle="See why Linear layers collapse and how ReLU/GELU hidden neurons fold space to solve XOR."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Hidden Units', value: String(hiddenUnits) },
        { label: 'Activation', value: activation.toUpperCase() },
        {
          label: 'XOR Accuracy',
          value: `${res.accuracyPct}%`,
          tone: res.solved ? 'good' : 'bad',
        },
        { label: 'Status', value: res.solved ? 'SOLVED' : 'FAILS XOR', tone: res.solved ? 'good' : 'bad' },
      ]}
      onReset={() => {
        setHiddenUnits(2);
        setActivation('relu');
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['linear', 'sigmoid', 'relu', 'gelu'] as const).map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => chooseAct(act)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer ${
                  activation === act
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {act}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-[var(--text-muted)]">Hidden Neurons:</span>
            {([1, 2, 4] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setHiddenUnits(u)}
                className={`rounded-md px-2.5 py-1 font-mono font-bold cursor-pointer ${
                  hiddenUnits === u
                    ? 'bg-cyan-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_1fr] items-center">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="grid grid-cols-9 gap-0.5 aspect-square max-w-[210px] mx-auto">
              {res.surface.flatMap((row, r) =>
                row.map((prob, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="rounded-[2px] transition-colors"
                    style={{
                      backgroundColor:
                        prob >= 0.5
                          ? `rgba(139, 92, 246, ${0.25 + (prob - 0.5) * 1.2})`
                          : `rgba(6, 182, 212, ${0.25 + (0.5 - prob) * 1.2})`,
                    }}
                  />
                ))
              )}
            </div>
          </div>

          <div className="space-y-2">
            {res.corners.map((c) => (
              <div
                key={`${c.x1}-${c.x2}`}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs ${
                  c.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <span>
                  ({c.x1}, {c.x2}) → Target <strong>{c.target}</strong>
                </span>
                <span className="font-bold">
                  P={c.prob.toFixed(2)} {c.correct ? '✓' : '✗'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="XOR means 'different = purple, same = cyan'. One straight line (Linear) always misses a corner! Turn on ReLU or GELU with 2+ neurons to fold space cleanly."
          deeperNote="Piecewise-linear ReLU creates folded hyperplane polytopes; GELU weights inputs smoothly by standard normal CDF Φ(x)."
          formula="h = GELU(W₁x + b₁)   |   ŷ = σ(W₂h + b₂)"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 8: Backpropagation & Residual Highways ───────────────────────────────
export const AiBackpropLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [layers, setLayers] = useState(18);
  const [useResiduals, setUseResiduals] = useState(false);
  const [activation, setActivation] = useState<'sigmoid' | 'relu'>('sigmoid');

  const res = useMemo(
    () => simulateBackpropDepth(layers, useResiduals, activation),
    [layers, useResiduals, activation]
  );

  const checkGoals = (d: number, r: boolean, a: 'sigmoid' | 'relu') => {
    if (d >= 16 && !r && a === 'sigmoid') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (d >= 16 && r) completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (!r && a === 'relu') completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Backpropagation & Residual Skip Highway Tracer"
      subtitle="Trace backward gradient magnitude from the final loss back to Layer 1 across depth."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Depth', value: `${layers} Layers` },
        { label: 'Skip Highway', value: useResiduals ? 'ON (+x)' : 'OFF' },
        {
          label: 'Layer 1 Signal',
          value: `${res.layer1SignalPct}%`,
          tone: res.vanished ? 'bad' : 'good',
        },
      ]}
      onReset={() => {
        setLayers(18);
        setUseResiduals(false);
        setActivation('sigmoid');
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(['sigmoid', 'relu'] as const).map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => {
                  setActivation(act);
                  checkGoals(layers, useResiduals, act);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer ${
                  activation === act
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {act}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !useResiduals;
              setUseResiduals(next);
              checkGoals(layers, next, activation);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              useResiduals
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            {useResiduals ? '🛣️ Residual Highways (+x): ON' : 'Residual Highways: OFF'}
          </button>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-end gap-1.5 h-36">
            {res.gradients.map((g, idx) => {
              const heightPct = Math.max(4, Math.min(100, Math.round(g * 100)));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <motion.div
                    className={`w-full rounded-t ${
                      g < 0.05 ? 'bg-rose-500' : g < 0.3 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.25 }}
                  />
                  <span className="font-mono text-[9px] text-[var(--text-muted)]">L{idx + 1}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
            <span>← Early Input Layers</span>
            <span>Output Loss Gradient (100%) →</span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex justify-between text-xs font-bold">
            <span>Network Depth (Layers)</span>
            <span className="font-mono text-cyan-600 dark:text-cyan-400">{layers}</span>
          </div>
          <input
            type="range"
            min={4}
            max={24}
            step={2}
            value={layers}
            onChange={(e) => {
              const d = Number(e.target.value);
              setLayers(d);
              checkGoals(d, useResiduals, activation);
            }}
            aria-label="Network depth"
            className="mt-2 w-full accent-cyan-600"
          />
        </div>

        <AiDepthCallout
          everyoneNote="Red bars near L1 mean the learning signal faded to silence! Toggle Residual Highways (+x) ON to watch learning reach every layer cleanly."
          deeperNote="Because d/dx [F(x)+x] = F′(x) + I, residual connections supply an unimpeded additive gradient path across arbitrary layer depth."
          formula="∂L/∂x₀ = (∂L/∂x_L) · ∏ (I + ∂F_l/∂x_l)"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 9: Computer Vision CNN & ViT Patches ───────────────────────────────
const PRESET_GRID_7X7 = [
  [0, 0, 1, 1, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [0, 1, 1, 0, 1, 1, 0],
  [0, 1, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

export const AiVisionCnnLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [grid, setGrid] = useState<number[][]>(PRESET_GRID_7X7);
  const [kernelType, setKernelType] = useState<ConvKernelType>('edge-v');
  const [vitView, setVitView] = useState(false);

  const res = useMemo(() => applyConvolutionFilter(grid, kernelType), [grid, kernelType]);

  const chooseKernel = (k: ConvKernelType) => {
    setKernelType(k);
    if (k === 'edge-v') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (k === 'edge-h') completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (k === 'blur') completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  const togglePixel = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? (v ? 0 : 1) : v)) : row))
    );
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Interactive Pixel Pad, 3×3 Convolution & ViT Patch Lab"
      subtitle="Click pixels to draw, apply sliding CNN kernels, and compare ViT global patches."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Active Kernel', value: kernelType.toUpperCase() },
        { label: 'Feature Map', value: '5×5 Grid' },
        { label: 'MaxPool Peak', value: String(Math.max(...res.pooled2x2.flat())) },
      ]}
      onReset={() => {
        setGrid(PRESET_GRID_7X7);
        setKernelType('edge-v');
        setVitView(false);
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'edge-v', label: 'Vertical Edge' },
                { id: 'edge-h', label: 'Horizontal Edge' },
                { id: 'sharpen', label: 'Sharpen' },
                { id: 'blur', label: 'Box Blur' },
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => chooseKernel(k.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  kernelType === k.id
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setVitView((v) => !v);
              completeExperiment(lesson.slug, lesson.experiments[2].id);
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
              vitView
                ? 'bg-violet-600 text-white border-violet-600'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {vitView ? 'ViT Patch Tokens: ON' : 'ViT Patch Attention'}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3 items-center">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
              7×7 Input Pixels (Click to Draw)
            </div>
            <div className="grid grid-cols-7 gap-1 max-w-[168px] mx-auto">
              {grid.flatMap((row, r) =>
                row.map((val, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => togglePixel(r, c)}
                    aria-label={`Pixel ${r},${c}`}
                    className={`h-5 w-5 rounded-xs border cursor-pointer ${
                      val ? 'bg-slate-900 dark:bg-white border-cyan-500' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                    }`}
                  />
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
              3×3 Kernel Weights
            </div>
            <div className="grid grid-cols-3 gap-1 max-w-[130px] mx-auto font-mono text-[11px] font-bold">
              {res.kernel.flat().map((w, idx) => (
                <div
                  key={idx}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1.5"
                >
                  {Number.isInteger(w) ? w : w.toFixed(1)}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
              {vitView ? 'ViT Global Patch Map' : '5×5 Feature Map Output'}
            </div>
            <div className="grid grid-cols-5 gap-1 max-w-[155px] mx-auto font-mono text-[9px] font-bold">
              {res.featureMap.flatMap((row, r) =>
                row.map((val, c) => {
                  const intensity = Math.min(1, Math.abs(val) / 3);
                  return (
                    <div
                      key={`${r}-${c}`}
                      className="flex h-6 items-center justify-center rounded-xs border border-[var(--border-subtle)]"
                      style={{
                        backgroundColor:
                          val > 0
                            ? `rgba(16, 185, 129, ${0.15 + intensity * 0.7})`
                            : val < 0
                            ? `rgba(244, 63, 94, ${0.15 + intensity * 0.7})`
                            : 'transparent',
                      }}
                    >
                      {Math.round(val * 10) / 10}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="Click squares on the 7×7 drawing pad! Flat areas give 0 under edge filters, while edges light up bright green or rose."
          deeperNote="Each 5×5 feature cell is the Frobenius inner product ⟨I[r:r+3, c:c+3], K⟩. ViT instead slices images into non-overlapping P×P patch tokens for global self-attention."
          formula="FeatureMap[r,c] = ∑_{i,j} Input[r+i, c+j] · Kernel[i,j]"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 10: BPE Subword Tokenizer ────────────────────────────────────────────
const TOKEN_PRESETS = [
  { id: 'strawberry', label: 'Strawberry & Unbelievable', text: 'Count every r in unbelievable strawberry!' },
  { id: 'code', label: 'Python Code', text: 'def attention(q, k): return softmax(q @ k)' },
  { id: 'emoji', label: 'Emoji & Multilingual', text: 'AI rocket 🚀 tokenization is fast!' },
];
const CHIP_COLORS = [
  'border-violet-500/50 bg-violet-500/15 text-violet-800 dark:text-violet-200',
  'border-cyan-500/50 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200',
  'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
  'border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-200',
];

export const AiTokenizerLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [text, setText] = useState(TOKEN_PRESETS[0].text);

  const res = useMemo(() => tokenizeSubwordsBpe(text), [text]);

  const pickPreset = (presetId: string, presetText: string) => {
    setText(presetText);
    if (presetId === 'strawberry') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (presetId === 'code') completeExperiment(lesson.slug, lesson.experiments[1].id);
    if (presetId === 'emoji') completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Live BPE Subword Tokenizer & Token ID Inspector"
      subtitle="Type anything or test presets to see how AI chops text, code, and emojis into numbered chips."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Token Count', value: String(res.tokens.length), tone: 'good' },
        { label: 'Characters', value: String(res.charCount) },
        { label: 'Chars / Token', value: String(res.charsPerToken) },
        { label: 'Words', value: String(res.wordCount) },
      ]}
      onReset={() => setText(TOKEN_PRESETS[0].text)}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {TOKEN_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => pickPreset(p.id, p.text)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold hover:border-violet-500 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Text to tokenize"
          placeholder="Type any sentence, word, or code..."
          className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-xs"
        />

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-2 font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
            Token Chips + Integer IDs
          </div>
          <div className="flex flex-wrap gap-1.5">
            {res.tokens.map((tok, i) => (
              <motion.span
                key={`${i}-${tok.id}-${tok.text}`}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`inline-flex flex-col rounded-lg border px-2 py-1 font-mono text-xs ${
                  CHIP_COLORS[i % CHIP_COLORS.length]
                }`}
              >
                <span className="font-bold whitespace-pre">{tok.text.replace(/ /g, '·')}</span>
                <span className="text-[9px] opacity-75">#{tok.id}</span>
              </motion.span>
            ))}
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="Notice how 'unbelievable' splits into `un` + `believ` + `able`, and 'strawberry' splits into `straw` + `berry`! That’s why AI reads chunks, not individual letters."
          deeperNote="Byte-Pair Encoding greedily merges frequent adjacent byte pairs into a fixed 50K–128K vocabulary while guaranteeing zero <UNK> failures via UTF-8 byte fallback."
        />
      </div>
    </LabShell>
  );
};

// ── Lab 11: Embeddings & Semantic Vector Space ───────────────────────────────
const ANALOGY_PRESETS = [
  { id: 'royalty', label: 'King − Man + Woman', a: 'King', b: 'Man', c: 'Woman' },
  { id: 'geo', label: 'Paris − France + Japan', a: 'Paris', b: 'France', c: 'Japan' },
  { id: 'nature', label: 'Laptop − Office + Jungle', a: 'Laptop', b: 'Office', c: 'Jungle' },
];

export const AiEmbeddingsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [presetIdx, setPresetIdx] = useState(0);
  const p = ANALOGY_PRESETS[presetIdx];
  const res = useMemo(() => computeEmbeddingAnalogy(p.a, p.b, p.c), [p]);

  const selectPreset = (idx: number) => {
    setPresetIdx(idx);
    completeExperiment(lesson.slug, lesson.experiments[idx]?.id ?? lesson.experiments[0].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Semantic Vector Space & Word Analogy Compass"
      subtitle="Perform geometric arithmetic on meaning coordinates (`A − B + C`) and inspect nearest cosine neighbors."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Query', value: `${p.a} − ${p.b} + ${p.c}` },
        { label: 'Top Match', value: res.winner.word, tone: 'good' },
        { label: 'Cosine Sim', value: String(res.winner.similarity), tone: 'good' },
      ]}
      onReset={() => setPresetIdx(0)}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {ANALOGY_PRESETS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(idx)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                presetIdx === idx
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <div className="font-mono text-xs font-bold text-[var(--text-primary)]">
            Resultant Coordinates: [{res.target.join(', ')}] → Nearest Neighbors:
          </div>
          {res.rankings.map((item, idx) => (
            <div key={item.word} className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className={idx === 0 ? 'font-extrabold text-emerald-600 dark:text-emerald-400' : ''}>
                  #{idx + 1} {item.word} ({item.cluster})
                </span>
                <span>{item.similarity.toFixed(3)}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <motion.div
                  className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-500' : 'bg-violet-500/70'}`}
                  animate={{ width: `${Math.max(4, Math.round(((item.similarity + 1) / 2) * 100))}%` }}
                  transition={{ duration: 0.25 }}
                />
              </div>
            </div>
          ))}
        </div>

        <AiDepthCallout
          everyoneNote="Words with related meanings live in the same neighborhood! Subtracting 'Man' and adding 'Woman' shifts 'King' along the gender direction straight onto 'Queen'."
          deeperNote="Normalized dot product cos(θ) = (u·v)/(||u|| ||v||) evaluates angular alignment independent of norm."
          formula="v_target = v_King − v_Man + v_Woman   →   argmax_w cos(v_target, v_w)"
        />
      </div>
    </LabShell>
  );
};

// ── Lab 12: Self-Attention & Multi-Head Arcs ───────────────────────────────
export const AiAttentionLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [variant, setVariant] = useState<'tired' | 'wide'>('tired');
  const [focusIdx, setFocusIdx] = useState(8); // "it"
  const [head, setHead] = useState<'coreference' | 'syntax' | 'semantic'>('coreference');

  const res = useMemo(
    () => computeMultiHeadAttention(variant, focusIdx, head),
    [variant, focusIdx, head]
  );

  const selectVariant = (v: 'tired' | 'wide') => {
    setVariant(v);
    if (v === 'tired' && focusIdx === 8) completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (v === 'wide' && focusIdx === 8) completeExperiment(lesson.slug, lesson.experiments[1].id);
  };

  const selectToken = (idx: number) => {
    setFocusIdx(idx);
    if (idx === 8 && variant === 'tired') completeExperiment(lesson.slug, lesson.experiments[0].id);
    if (idx === 8 && variant === 'wide') completeExperiment(lesson.slug, lesson.experiments[1].id);
  };

  const selectHead = (h: 'coreference' | 'syntax' | 'semantic') => {
    setHead(h);
    completeExperiment(lesson.slug, lesson.experiments[2].id);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Multi-Head Self-Attention Spotlight Inspector"
      subtitle="Click any word (especially 'it') and toggle the final adjective to watch attention arcs jump."
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Focus Token', value: `"${res.focusToken}"` },
        { label: 'Top Attended', value: `"${res.topTargetToken}"`, tone: 'good' },
        { label: 'Head Role', value: head.toUpperCase() },
      ]}
      onReset={() => {
        setVariant('tired');
        setFocusIdx(8);
        setHead('coreference');
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => selectVariant('tired')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                variant === 'tired'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              "...because it was too tired"
            </button>
            <button
              type="button"
              onClick={() => selectVariant('wide')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                variant === 'wide'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              "...because it was too wide"
            </button>
          </div>

          <div className="flex gap-1.5">
            {(['coreference', 'syntax', 'semantic'] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => selectHead(h)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold capitalize cursor-pointer ${
                  head === h
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {h} Head
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <svg viewBox="0 0 600 95" className="w-full h-24" role="img" aria-label={`Attention arcs from ${res.focusToken}`}>
            {res.tokens.map((_, idx) => {
              const w = res.weights[idx];
              const x1 = 25 + focusIdx * 49;
              const x2 = 25 + idx * 49;
              const mid = (x1 + x2) / 2;
              const archH = Math.max(12, Math.abs(x2 - x1) * 0.25);
              return (
                <motion.path
                  key={idx}
                  d={`M ${x1} 82 Q ${mid} ${82 - archH} ${x2} 82`}
                  fill="none"
                  stroke={idx === res.topTargetIdx ? '#10b981' : '#8b5cf6'}
                  strokeWidth={1 + w * 10}
                  animate={{ opacity: Math.max(0.08, w * 2.2) }}
                  transition={{ duration: 0.2 }}
                />
              );
            })}
          </svg>

          <div className="flex flex-wrap gap-1.5 justify-center">
            {res.tokens.map((tok, idx) => {
              const weightPct = Math.round(res.weights[idx] * 100);
              const isFocus = idx === focusIdx;
              return (
                <button
                  key={`${idx}-${tok}`}
                  type="button"
                  onClick={() => selectToken(idx)}
                  className={`rounded-lg border px-2.5 py-1.5 text-center font-mono text-xs cursor-pointer transition-all ${
                    isFocus
                      ? 'border-violet-600 bg-violet-600 text-white font-bold'
                      : idx === res.topTargetIdx
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60'
                  }`}
                >
                  <div>{tok}</div>
                  <div className="text-[9px] opacity-80">{weightPct}%</div>
                </button>
              );
            })}
          </div>
        </div>

        <AiDepthCallout
          everyoneNote="Click 'it', then flip the last word between 'tired' and 'wide'. One tiny word flips the green spotlight from 'animal' straight onto 'street'!"
          deeperNote="Each head computes softmax((QW_q)(KW_k)ᵀ / √d_k) V to route context across tokens in O(1) sequential hops."
          formula="Attention(Q,K,V) = softmax(QKᵀ / √d_k) V"
        />
      </div>
    </LabShell>
  );
};
