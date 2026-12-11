import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Microscope, Sprout } from 'lucide-react';
import { useLearning } from '@/context/LearningContext';

interface AiDepthCalloutProps {
  trackSlug?: string;
  everyoneNote: string;
  deeperNote: string;
  formula?: string;
}

export const AiDepthCallout: React.FC<AiDepthCalloutProps> = ({
  trackSlug = 'artificial-intelligence',
  everyoneNote,
  deeperNote,
  formula,
}) => {
  const { getEffectiveDepth, setTrackLearningDepth } = useLearning();
  const depth = getEffectiveDepth(trackSlug, 'beginner');
  const isEveryone = depth === 'beginner';

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
          {isEveryone ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Sprout className="h-3.5 w-3.5" /> Everyone Mode · Plain-English Intuition
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400">
              <Microscope className="h-3.5 w-3.5" /> Go Deeper · Math &amp; Architecture
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setTrackLearningDepth(isEveryone ? 'full' : 'beginner', trackSlug)}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-primary)] hover:border-violet-500/60 cursor-pointer"
        >
          {isEveryone ? 'Switch to Go Deeper 🔬' : 'Switch to Everyone 🌱'}
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={depth}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]"
        >
          <p>{isEveryone ? everyoneNote : deeperNote}</p>
          {!isEveryone && formula && (
            <div className="rounded-lg border border-violet-500/25 bg-violet-500/5 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-violet-700 dark:text-violet-300">
              {formula}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
