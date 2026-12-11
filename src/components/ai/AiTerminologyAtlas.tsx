import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Microscope, Search, Sprout } from 'lucide-react';
import {
  AI_TERMINOLOGY_CATEGORIES,
  AI_TERMINOLOGY_ENTRIES,
} from '@/data/ai/aiTerminologyData';
import { useLearning } from '@/context/LearningContext';
import type { AiTerminologyCategory } from '@/types/course';

export const AiTerminologyAtlas: React.FC = () => {
  const { getEffectiveDepth } = useLearning();
  const depth = getEffectiveDepth('artificial-intelligence', 'beginner');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | AiTerminologyCategory>('All');
  const [lensOverride, setLensOverride] = useState<'sync' | 'both'>('sync');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const showDeep = lensOverride === 'both' || depth === 'full';

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AI_TERMINOLOGY_ENTRIES.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.acronymExpansion?.toLowerCase().includes(q) ?? false) ||
        item.plainEnglish.toLowerCase().includes(q) ||
        item.deepTechnical.toLowerCase().includes(q) ||
        item.relatedTerms.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <section
      aria-label="AI Terminology Encyclopedia"
      className="rounded-2xl border border-violet-500/25 bg-[var(--bg-surface)] p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            <BookOpen className="h-3.5 w-3.5" /> Complete AI Terminology Encyclopedia ·{' '}
            {AI_TERMINOLOGY_ENTRIES.length} Terms
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
            Every AI Term, Buzzword &amp; Acronym Explained Two Ways
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Search any concept to read its plain-English story first, or switch to Go Deeper / Both for math &amp; mechanics.
          </p>
        </div>

        <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setLensOverride('sync')}
            className={`rounded-md px-2.5 py-1 cursor-pointer ${
              lensOverride === 'sync' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            {depth === 'beginner' ? '🌱 Everyone Lens' : '🔬 Deep Lens'}
          </button>
          <button
            type="button"
            onClick={() => setLensOverride('both')}
            className={`rounded-md px-2.5 py-1 cursor-pointer ${
              lensOverride === 'both' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Both Side-by-Side
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <label className="flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
        <Search className="h-4 w-4 text-violet-500 shrink-0" />
        <input
          type="search"
          aria-label="Search AI terminology encyclopedia"
          placeholder="Search 180+ AI terms (e.g., Attention, LoRA, RAG, Diffusion, MCP, RLHF, Hallucination...)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
        <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
          {matches.length} shown
        </span>
      </label>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(['All', ...AI_TERMINOLOGY_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
              category === cat
                ? 'border-violet-600 bg-violet-600 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid max-h-[500px] gap-3 overflow-y-auto pr-1 md:grid-cols-2 2xl:grid-cols-3">
        {matches.length === 0 ? (
          <p className="col-span-2 py-8 text-center text-sm text-[var(--text-secondary)]">
            No matching AI terms found. Try clearing the category filter or searching a shorter word.
          </p>
        ) : (
          matches.map((entry) => {
            const isExpanded = showDeep || expandedId === entry.id;
            return (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4 space-y-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="text-sm font-extrabold text-[var(--text-primary)]">
                        {entry.term}
                      </strong>
                      {entry.acronymExpansion && (
                        <span className="ml-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                          ({entry.acronymExpansion})
                        </span>
                      )}
                    </div>
                    <span className="rounded-md bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-700 dark:text-violet-300">
                      {entry.category}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 mr-1">
                      <Sprout className="h-3 w-3" /> Plain English:
                    </span>
                    {entry.plainEnglish}
                  </p>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden rounded-lg border border-violet-500/20 bg-violet-500/5 p-2.5 text-xs leading-relaxed text-[var(--text-primary)]"
                      >
                        <span className="inline-flex items-center gap-1 font-bold text-violet-600 dark:text-violet-400 mr-1">
                          <Microscope className="h-3 w-3" /> Technical:
                        </span>
                        {entry.deepTechnical}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
                  <div className="flex flex-wrap gap-1">
                    {entry.relatedTerms.slice(0, 3).map((rel) => (
                      <button
                        key={rel}
                        type="button"
                        onClick={() => {
                          setCategory('All');
                          setQuery(rel);
                        }}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] hover:text-violet-600 cursor-pointer"
                      >
                        {rel}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {!showDeep && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                        className="text-[11px] font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        {expandedId === entry.id ? 'Hide tech' : 'Go deeper'}
                      </button>
                    )}
                    <Link
                      to={`/courses/artificial-intelligence/lessons/${entry.lessonSlug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-primary)] hover:underline"
                    >
                      Open Lab <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </section>
  );
};
