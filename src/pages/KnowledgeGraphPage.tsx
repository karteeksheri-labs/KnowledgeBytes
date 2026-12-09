import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, GitFork } from 'lucide-react';
import { systemDesignTrack, getLessonBySlug } from '@/data/systemDesignTrack';
import { useLearning } from '@/context/LearningContext';

export const KnowledgeGraphPage: React.FC = () => {
  const { progress } = useLearning();
  const [selectedSlug, setSelectedSlug] = useState<string>(systemDesignTrack.lessons[0].slug);

  // Position nodes cleanly across 5 module columns inside an SVG coordinate space (1000 x 560)
  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number; color: string }>();
    systemDesignTrack.modules.forEach((mod, colIdx) => {
      const colLessons = systemDesignTrack.lessons.filter((l) => l.moduleId === mod.id);
      const x = 100 + colIdx * 200;
      const gap = 460 / (colLessons.length + 1);
      colLessons.forEach((l, rowIdx) => {
        map.set(l.slug, {
          x,
          y: 65 + gap * (rowIdx + 1),
          color: mod.accentColor,
        });
      });
    });
    return map;
  }, []);

  const selectedLesson = getLessonBySlug(selectedSlug) ?? systemDesignTrack.lessons[0];
  const incoming = systemDesignTrack.graphEdges.filter((e) => e.to === selectedSlug);
  const outgoing = systemDesignTrack.graphEdges.filter((e) => e.from === selectedSlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
            <GitFork className="h-3.5 w-3.5" /> KNOWLEDGE DEPENDENCY MAP
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            How System Design Concepts Connect
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Click any concept node to inspect its prerequisites, downstream applications, and launch
            its lab.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Interactive SVG Graph */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-lab-grid p-4 overflow-x-auto">
          <svg
            viewBox="0 0 1000 540"
            className="min-w-[780px] w-full h-auto"
            aria-label="System Design Concept Dependency Graph"
          >
            {/* Module Column Headers */}
            {systemDesignTrack.modules.map((mod, idx) => (
              <text
                key={mod.id}
                x={100 + idx * 200}
                y={30}
                textAnchor="middle"
                className="fill-[var(--text-muted)] font-mono text-[11px] font-bold"
              >
                {mod.order}. {mod.title.split(' ')[0].toUpperCase()}
              </text>
            ))}

            {/* Edges */}
            {systemDesignTrack.graphEdges.map((edge, idx) => {
              const p1 = nodePositions.get(edge.from);
              const p2 = nodePositions.get(edge.to);
              if (!p1 || !p2) return null;
              const isConnected = edge.from === selectedSlug || edge.to === selectedSlug;
              const midX = (p1.x + p2.x) / 2;
              return (
                <path
                  key={idx}
                  d={`M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`}
                  fill="none"
                  stroke={isConnected ? 'var(--accent-primary)' : 'var(--border-strong)'}
                  strokeWidth={isConnected ? 2.5 : 1.2}
                  opacity={isConnected ? 0.95 : 0.4}
                />
              );
            })}

            {/* Nodes */}
            {systemDesignTrack.lessons.map((lesson) => {
              const pos = nodePositions.get(lesson.slug);
              if (!pos) return null;
              const isSelected = lesson.slug === selectedSlug;
              const isDone = progress.completedLessons.includes(lesson.slug);
              const isNeighbor =
                incoming.some((e) => e.from === lesson.slug) ||
                outgoing.some((e) => e.to === lesson.slug);

              const shortTitle =
                lesson.title.length > 22
                  ? `${lesson.title.replace('Case Study: Design a ', '').slice(0, 20)}…`
                  : lesson.title;

              return (
                <g
                  key={lesson.id}
                  onClick={() => setSelectedSlug(lesson.slug)}
                  className="cursor-pointer"
                >
                  <rect
                    x={pos.x - 76}
                    y={pos.y - 22}
                    width={152}
                    height={44}
                    rx={10}
                    fill="var(--bg-surface)"
                    stroke={
                      isSelected
                        ? 'var(--accent-primary)'
                        : isNeighbor
                        ? pos.color
                        : 'var(--border-subtle)'
                    }
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <circle cx={pos.x - 60} cy={pos.y} r={5} fill={isDone ? '#10b981' : pos.color} />
                  <text
                    x={pos.x - 48}
                    y={pos.y + 4}
                    className="fill-[var(--text-primary)] text-[10.5px] font-semibold"
                  >
                    {shortTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Inspector Drawer */}
        <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                CONCEPT #{String(selectedLesson.order).padStart(2, '0')}
              </span>
              {progress.completedLessons.includes(selectedLesson.slug) && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {selectedLesson.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedLesson.mentalModel}
              </p>
            </div>

            {incoming.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Builds On
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {incoming.map((e) => {
                    const target = getLessonBySlug(e.from);
                    if (!target) return null;
                    return (
                      <button
                        key={e.from}
                        type="button"
                        onClick={() => setSelectedSlug(target.slug)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)] cursor-pointer text-left"
                      >
                        ← {target.title.replace(/^Case Study:\s*/, '')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {outgoing.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Unlocks / Powers
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {outgoing.map((e) => {
                    const target = getLessonBySlug(e.to);
                    if (!target) return null;
                    return (
                      <button
                        key={e.to}
                        type="button"
                        onClick={() => setSelectedSlug(target.slug)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)] cursor-pointer text-left"
                      >
                        {target.title.replace(/^Case Study:\s*/, '')} →
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            to={`/system-design/${selectedLesson.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-bold text-white hover:opacity-95"
          >
            Launch Interactive Lab <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
};
