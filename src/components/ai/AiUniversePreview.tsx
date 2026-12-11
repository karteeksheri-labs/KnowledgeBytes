import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import {
  sampleNextTokenDistribution,
  tokenizeSubwordsBpe,
} from '@/simulators/ai/aiCoreEngines';

const PROMPTS = [
  { id: 'coffee', label: 'Daily Chat', text: 'After lunch I love a warm cup of' },
  { id: 'strawberry', label: 'Subword Puzzle', text: 'Count every r in unbelievable strawberry' },
  { id: 'code', label: 'Python Code', text: 'def neural_step(x, w): return' },
];

export const AiUniversePreview: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [promptIdx, setPromptIdx] = useState(0);
  const [temperature, setTemperature] = useState(0.7);
  const currentPrompt = PROMPTS[promptIdx];

  const tokRes = useMemo(() => tokenizeSubwordsBpe(currentPrompt.text), [currentPrompt.text]);
  const sampleRes = useMemo(
    () => sampleNextTokenDistribution(temperature, 5, 0.92),
    [temperature]
  );

  return (
    <div
      className={
        compact
          ? 'bg-lab-grid p-5 space-y-4'
          : 'grid h-full items-center gap-5 rounded-2xl border border-[var(--border-subtle)] bg-lab-grid p-5 sm:p-6 md:grid-cols-[0.9fr_1.35fr]'
      }
    >
      {!compact && (
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            <Sparkles className="h-3.5 w-3.5" /> Interactive AI Pipeline Preview
          </div>
          <h2 className="font-editorial text-3xl text-[var(--text-primary)]">
            From text to tokens to next word
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Pick a prompt and drag Temperature to watch an AI chop words into subword tokens and weigh candidate next words live.
          </p>
          <Link
            to="/courses/artificial-intelligence/explore-3d"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline"
          >
            Launch 3D AI Latent Space <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <div className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {PROMPTS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPromptIdx(idx)}
                className={`rounded-md border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                  promptIdx === idx
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
            {tokRes.tokens.length} Tokens · T={temperature.toFixed(1)}
          </span>
        </div>

        {/* Live Token Chips */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="mb-1.5 font-mono text-[9px] font-bold uppercase text-[var(--text-muted)]">
            1. BPE Subword Tokens
          </div>
          <div className="flex flex-wrap gap-1">
            {tokRes.tokens.map((t, i) => (
              <motion.span
                key={`${promptIdx}-${i}-${t.id}`}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded border border-violet-500/35 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold"
              >
                {t.text.replace(/ /g, '·')}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Live Next-Token Odds */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] font-bold uppercase text-[var(--text-muted)]">
              2. Next-Token Probabilities
            </span>
            <label className="flex items-center gap-2 text-[10px] font-bold">
              <span>Temp</span>
              <input
                type="range"
                min={0}
                max={1.6}
                step={0.2}
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                aria-label="Preview temperature"
                className="w-20 accent-violet-600"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {sampleRes.candidates.slice(0, 3).map((c) => (
              <div
                key={c.token}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-2 py-1.5 font-mono text-[11px]"
              >
                <div className="flex justify-between">
                  <strong className="truncate">{c.token}</strong>
                  <span className="text-violet-600 dark:text-violet-400">
                    {Math.round(c.finalProb * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
