import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareQuote, StickyNote } from 'lucide-react';
import { useLearning } from '@/context/LearningContext';

interface LessonNotesProps {
  lessonSlug: string;
  feynmanPrompt?: string;
}

export const LessonNotes: React.FC<LessonNotesProps> = ({ lessonSlug, feynmanPrompt }) => {
  const { progress, setLessonNote } = useLearning();
  const note = progress.notes[lessonSlug] ?? '';
  const [open, setOpen] = useState(Boolean(note) || Boolean(feynmanPrompt));
  const wordCount = note.trim() ? note.trim().split(/\s+/).length : 0;

  return (
    <section
      id="personal-notes"
      className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-[var(--bg-elevated)]/40 transition-colors cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <StickyNote className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-bold text-[var(--text-primary)]">
            Personal Engineering Notes
          </span>
          {feynmanPrompt && (
            <span className="rounded-full bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-violet-600 dark:text-violet-400">
              Feynman Self-Check
            </span>
          )}
          {note.trim().length > 0 && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-400">
              Saved locally · {wordCount} words
            </span>
          )}
        </div>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {open && (
        <div className="border-t border-[var(--border-subtle)] p-4 space-y-3">
          {feynmanPrompt && (
            <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/25 bg-violet-500/[0.05] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
              <MessageSquareQuote className="h-4 w-4 shrink-0 text-violet-500 mt-0.5" />
              <div>
                <span className="font-bold text-[var(--text-primary)]">Feynman Challenge: </span>
                {feynmanPrompt}
              </div>
            </div>
          )}
          <textarea
            value={note}
            onChange={(e) => setLessonNote(lessonSlug, e.target.value)}
            rows={4}
            placeholder="Explain it in your own plain words (as if teaching a friend with zero CS background), or jot down edge cases & complexity notes..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      )}
    </section>
  );
};
