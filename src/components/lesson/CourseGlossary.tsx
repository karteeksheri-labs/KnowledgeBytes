import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, Search } from 'lucide-react';
import type { Track } from '@/types/course';

export function CourseGlossary({ track }: { track: Track }) {
  const [query, setQuery] = useState('');
  const terms = track.lessons.flatMap(lesson => Object.entries(lesson.glossary ?? {}).map(([term, definition]) => ({
    term, definition, lesson,
  }))).sort((a,b)=>a.term.localeCompare(b.term));
  const q = query.trim().toLowerCase();
  const matches = terms.filter(t => (t.term+' '+t.definition).toLowerCase().includes(q));
  return <details className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-4 py-3 text-sm font-bold">
      <BookOpen size={16} className="text-cyan-700 dark:text-cyan-300"/> {track.shortTitle} terminology
      <span className="ml-auto font-mono text-xs text-[var(--text-muted)]">{terms.length} terms</span>
      <ChevronDown size={15} className="group-open:rotate-180"/>
    </summary>
    <div className="space-y-3 border-t border-[var(--border-subtle)] p-4">
      <label className="flex items-center gap-2 rounded-lg border border-[var(--border-strong)] px-3 py-2">
        <Search size={15}/><input aria-label={`Search ${track.shortTitle} terminology`} type="search" placeholder="Find a term or definition" value={query} onChange={e=>setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm"/>
      </label>
      <div className="max-h-72 overflow-y-auto">
        {matches.length===0 && <p className="text-sm text-[var(--text-secondary)]">No matching terms. Try a shorter word or search by definition.</p>}
        {matches.map(({term,definition,lesson}) => <div key={lesson.id+term} className="border-b border-[var(--border-subtle)] py-2.5 text-xs leading-relaxed">
          <strong className="text-sm">{term}</strong><p className="text-[var(--text-secondary)]">{definition}</p>
          <Link className="font-semibold text-cyan-700 hover:underline dark:text-cyan-300" to={`/courses/${track.slug}/lessons/${lesson.slug}`}>{lesson.title} →</Link>
        </div>)}
      </div>
    </div>
  </details>;
}
