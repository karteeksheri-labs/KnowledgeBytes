import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  GitFork,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ALL_TRACKS, getTrackBySlug } from '@/data/tracksRegistry';
import { useLearning } from '@/context/LearningContext';
import {
  getMemoryStrength,
  getRecommendedNextLesson,
  isCardDue,
} from '@/utils/spacedRepetition';

export const KnowledgeGraphPage: React.FC = () => {
  const { trackSlug } = useParams<{ trackSlug?: string }>();
  const track = (trackSlug ? getTrackBySlug(trackSlug) : undefined) ?? ALL_TRACKS[0];

  const { progress } = useLearning();
  const [selectedSlug, setSelectedSlug] = useState<string>(track.lessons[0].slug);
  const [activeModuleId, setActiveModuleId] = useState<string>('all');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setSelectedSlug(track.lessons[0].slug);
    setActiveModuleId('all');
  }, [track]);

  const recommended = useMemo(
    () => getRecommendedNextLesson(track, progress.completedLessons, progress.srsCards),
    [track, progress.completedLessons, progress.srsCards]
  );

  const layout = useMemo(() => {
    const colCount = track.modules.length;
    const colSpacing = colCount <= 4 ? 245 : 215;
    const startX = 115;
    const maxRows = Math.max(
      1,
      ...track.modules.map((m) => track.lessons.filter((l) => l.moduleId === m.id).length)
    );
    const svgWidth = Math.max(1000, startX * 2 + Math.max(0, colCount - 1) * colSpacing);
    const svgHeight = Math.max(540, maxRows * 92 + 90);

    const map = new Map<string, { x: number; y: number; color: string; moduleId: string }>();
    track.modules.forEach((mod, colIdx) => {
      const colLessons = track.lessons.filter((l) => l.moduleId === mod.id);
      const x = startX + colIdx * colSpacing;
      const usableH = svgHeight - 90;
      const gap = usableH / (colLessons.length + 1);
      colLessons.forEach((l, rowIdx) => {
        map.set(l.slug, {
          x,
          y: 65 + gap * (rowIdx + 1),
          color: mod.accentColor,
          moduleId: mod.id,
        });
      });
    });
    return { map, svgWidth, svgHeight, colSpacing, startX };
  }, [track]);

  const selectedLesson = track.lessons.find((l) => l.slug === selectedSlug) ?? track.lessons[0];
  const incoming = track.graphEdges.filter((e) => e.to === selectedSlug);
  const outgoing = track.graphEdges.filter((e) => e.from === selectedSlug);

  return (
    <div className="kb-shell py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
            <GitFork className="h-3.5 w-3.5" /> {track.shortTitle.toUpperCase()} · ZPD DEPENDENCY MAP
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            How {track.shortTitle} Concepts Connect
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Explore prerequisites, ZPD recommended next concepts, and memory freshness across modules.
          </p>
        </div>

        {/* Zoom & Legend Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Mastered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Due Review
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500" /> ZPD Next
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              aria-label="Zoom out graph"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-mono text-xs font-semibold">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              aria-label="Zoom in graph"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              aria-label="Reset graph zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Module Focus Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveModuleId('all')}
          className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
            activeModuleId === 'all'
              ? 'bg-[var(--accent-primary)] text-white'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          All Modules
        </button>
        {track.modules.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => setActiveModuleId(mod.id)}
            className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
              activeModuleId === mod.id
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {mod.order}. {mod.title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-lab-grid p-4 overflow-auto">
          <svg
            viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
            style={{
              width: `${Math.round(zoom * 100)}%`,
              minWidth: Math.max(700, Math.round(layout.svgWidth * 0.72)),
            }}
            className="h-auto transition-[width] duration-200"
            aria-label={`${track.shortTitle} Concept Dependency Graph`}
          >
            <defs>
              <marker
                id="graph-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--border-strong)" />
              </marker>
              <marker
                id="graph-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--accent-primary)" />
              </marker>
            </defs>

            {track.modules.map((mod, idx) => (
              <text
                key={mod.id}
                x={layout.startX + idx * layout.colSpacing}
                y={30}
                textAnchor="middle"
                className="fill-[var(--text-muted)] font-mono text-[11px] font-bold"
              >
                {mod.order}. {mod.title.split(/[\s,&]+/)[0].toUpperCase()}
              </text>
            ))}

            {track.graphEdges.map((edge, idx) => {
              const p1 = layout.map.get(edge.from);
              const p2 = layout.map.get(edge.to);
              if (!p1 || !p2) return null;
              const isConnected = edge.from === selectedSlug || edge.to === selectedSlug;
              const midX = (p1.x + p2.x) / 2;
              const x1 = p1.x + 76;
              const x2 = p2.x - 80;
              return (
                <path
                  key={idx}
                  d={`M ${x1} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${x2} ${p2.y}`}
                  fill="none"
                  stroke={isConnected ? 'var(--accent-primary)' : 'var(--border-strong)'}
                  strokeWidth={isConnected ? 2.4 : 1.2}
                  strokeDasharray={isConnected ? '6 4' : undefined}
                  markerEnd={isConnected ? 'url(#graph-arrow-active)' : 'url(#graph-arrow)'}
                  opacity={isConnected ? 0.95 : activeModuleId === 'all' ? 0.35 : 0.15}
                />
              );
            })}

            {track.lessons.map((lesson) => {
              const pos = layout.map.get(lesson.slug);
              if (!pos) return null;
              const isSelected = lesson.slug === selectedSlug;
              const isDone = progress.completedLessons.includes(lesson.slug);
              const srsCard = progress.srsCards[lesson.slug];
              const isDue = isCardDue(srsCard);
              const isZpd = recommended.slug === lesson.slug && !isDone;
              const isNeighbor =
                incoming.some((e) => e.from === lesson.slug) ||
                outgoing.some((e) => e.to === lesson.slug);
              const dimmed =
                activeModuleId !== 'all' &&
                lesson.moduleId !== activeModuleId &&
                !isSelected &&
                !isNeighbor;

              const shortTitle =
                lesson.title.length > 22
                  ? `${lesson.title.replace('Case Study: Design a ', '').slice(0, 20)}…`
                  : lesson.title;

              return (
                <g
                  key={lesson.id}
                  onClick={() => setSelectedSlug(lesson.slug)}
                  className="cursor-pointer"
                  opacity={dimmed ? 0.35 : 1}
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
                        : isZpd
                        ? '#7c3aed'
                        : isNeighbor
                        ? pos.color
                        : 'var(--border-subtle)'
                    }
                    strokeWidth={isSelected || isZpd ? 2.5 : 1.5}
                  />
                  <circle
                    cx={pos.x - 60}
                    cy={pos.y}
                    r={5}
                    fill={isDue ? '#f59e0b' : isDone ? '#10b981' : pos.color}
                  />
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

        <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                #{String(selectedLesson.order).padStart(2, '0')} · {track.shortTitle}
              </span>
              {progress.completedLessons.includes(selectedLesson.slug) ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mastered (
                  {getMemoryStrength(progress.srsCards[selectedLesson.slug])}%)
                </span>
              ) : recommended.slug === selectedLesson.slug ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
                  <Sparkles className="h-3.5 w-3.5" /> ZPD Recommended Next
                </span>
              ) : null}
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
                  Prerequisites (Connects From)
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {incoming.map((e) => {
                    const target = track.lessons.find((l) => l.slug === e.from);
                    if (!target) return null;
                    return (
                      <button
                        key={e.from}
                        type="button"
                        onClick={() => setSelectedSlug(target.slug)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)] cursor-pointer text-left"
                      >
                        ← {target.title.replace(/^Case Study:\s*/, '')}{' '}
                        <span className="opacity-65">({e.label})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {outgoing.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Unlocks (Connects To)
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {outgoing.map((e) => {
                    const target = track.lessons.find((l) => l.slug === e.to);
                    if (!target) return null;
                    return (
                      <button
                        key={e.to}
                        type="button"
                        onClick={() => setSelectedSlug(target.slug)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)] cursor-pointer text-left"
                      >
                        {target.title.replace(/^Case Study:\s*/, '')} →{' '}
                        <span className="opacity-65">({e.label})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            to={`/courses/${track.slug}/lessons/${selectedLesson.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-bold text-white hover:opacity-95"
          >
            Launch Interactive Lab <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
};
