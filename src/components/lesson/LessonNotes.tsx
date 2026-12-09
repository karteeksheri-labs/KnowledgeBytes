import React, { useState } from 'react';
import { ChevronDown, ChevronUp, StickyNote } from 'lucide-react';
import { useLearning } from '@/context/LearningContext';

export const LessonNotes: React.FC<{ lessonSlug: string }> = ({ lessonSlug }) => {
  const { progress, setLessonNote } = useLearning();
  const note = progress.notes[lessonSlug] ?? '';
  const [open, setOpen] = useState(Boolean(note));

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
        <div className="flex items-center gap-2.5">
          <StickyNote className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-bold text-[var(--text-primary)]">
            Personal Engineering Notes
          </span>
          {note.trim().length > 0 && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-400">
              Saved locally
            </span>
          )}
        </div>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {open && (
        <div className="border-t border-[var(--border-subtle)] p-4">
          <textarea
            value={note}
            onChange={(e) => setLessonNote(lessonSlug, e.target.value)}
            rows={4}
            placeholder="Jot down interview talking points, trade-offs, or custom sizing numbers for this concept (saved automatically to browser storage)..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      )}
    </section>
  );
};
