import React, { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useLearning } from '@/context/LearningContext';

const SHORTCUTS = [
  { keys: ['⌘K', 'Ctrl+K'], desc: 'Open instant concept search palette' },
  { keys: ['←', '→'], desc: 'Navigate to previous / next lesson or flashcard' },
  { keys: ['Space'], desc: 'Flip card in Flashcard Review mode' },
  { keys: ['?'], desc: 'Toggle this keyboard shortcuts reference' },
  { keys: ['Esc'], desc: 'Close open modal or search palette' },
];

export const ShortcutsModal: React.FC = () => {
  const { isShortcutsOpen, setIsShortcutsOpen } = useLearning();

  useEffect(() => {
    if (!isShortcutsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsShortcutsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isShortcutsOpen, setIsShortcutsOpen]);

  if (!isShortcutsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={() => setIsShortcutsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Keyboard className="h-4 w-4 text-[var(--accent-primary)]" />
            Keyboard Shortcuts
          </div>
          <button
            type="button"
            onClick={() => setIsShortcutsOpen(false)}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close shortcuts"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] px-5 py-2">
          {SHORTCUTS.map((s) => (
            <div key={s.desc} className="flex items-center justify-between gap-4 py-3 text-xs">
              <span className="text-[var(--text-secondary)]">{s.desc}</span>
              <div className="flex items-center gap-1 shrink-0">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
