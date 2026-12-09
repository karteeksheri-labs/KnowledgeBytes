import React from 'react';

export interface TopologyNode {
  id: string;
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  status?: 'healthy' | 'warn' | 'error' | 'offline' | 'accent';
  badge?: string;
}

export interface TopologyEdge {
  from: string;
  to: string;
  label?: string;
  active?: boolean;
  dashed?: boolean;
  packetColor?: string;
  tone?: 'normal' | 'warn' | 'error' | 'success';
  bidirectional?: boolean;
}

interface TopologyCanvasProps {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  height?: number;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
  onNodeClick?: (nodeId: string) => void;
  ariaLabel?: string;
}

const STATUS_STYLES: Record<
  NonNullable<TopologyNode['status']>,
  { stroke: string; dot: string; fill: string }
> = {
  healthy: { stroke: '#10b981', dot: '#10b981', fill: 'var(--bg-surface)' },
  accent: { stroke: 'var(--accent-primary)', dot: 'var(--accent-primary)', fill: 'var(--bg-surface)' },
  warn: { stroke: '#f59e0b', dot: '#f59e0b', fill: 'var(--bg-surface)' },
  error: { stroke: '#ef4444', dot: '#ef4444', fill: 'var(--bg-surface)' },
  offline: { stroke: '#6b7280', dot: '#ef4444', fill: 'var(--bg-elevated)' },
};

export const TopologyCanvas: React.FC<TopologyCanvasProps> = ({
  nodes,
  edges,
  height = 220,
  viewBoxWidth = 760,
  viewBoxHeight = 220,
  onNodeClick,
  ariaLabel = 'Interactive system topology diagram',
}) => {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-2">
      <svg
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        style={{ minWidth: 560, height }}
        className="w-full"
        aria-label={ariaLabel}
      >
        <defs>
          <marker
            id="kb-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--border-strong)" />
          </marker>
          <marker
            id="kb-arrow-active"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--accent-primary)" />
          </marker>
        </defs>

        {/* Edges + Animated Packets */}
        {edges.map((edge, idx) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) return null;

          const dx = toNode.x - fromNode.x;
          const dy = toNode.y - fromNode.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const pad = 42;
          const x1 = fromNode.x + (dx / dist) * Math.min(pad, dist * 0.25);
          const y1 = fromNode.y + (dy / dist) * Math.min(20, dist * 0.25);
          const x2 = toNode.x - (dx / dist) * Math.min(pad, dist * 0.25);
          const y2 = toNode.y - (dy / dist) * Math.min(20, dist * 0.25);

          const strokeColor =
            edge.tone === 'error'
              ? '#ef4444'
              : edge.tone === 'warn'
              ? '#f59e0b'
              : edge.tone === 'success'
              ? '#10b981'
              : edge.active
              ? 'var(--accent-primary)'
              : 'var(--border-strong)';

          const packetFill =
            edge.packetColor ??
            (edge.tone === 'error'
              ? '#ef4444'
              : edge.tone === 'warn'
              ? '#f59e0b'
              : edge.tone === 'success'
              ? '#10b981'
              : '#3b82f6');

          const pathD = `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2 - 7;

          return (
            <g key={`${edge.from}-${edge.to}-${idx}`}>
              <path
                d={pathD}
                fill="none"
                stroke={strokeColor}
                strokeWidth={edge.active ? 2.2 : 1.4}
                strokeDasharray={edge.dashed ? '5 4' : undefined}
                markerEnd={edge.active ? 'url(#kb-arrow-active)' : 'url(#kb-arrow)'}
                opacity={edge.dashed && edge.tone === 'error' ? 0.7 : 0.9}
              />

              {edge.label && (
                <text
                  x={midX}
                  y={midY}
                  textAnchor="middle"
                  className="fill-[var(--text-muted)] font-mono text-[9.5px] font-semibold"
                >
                  {edge.label}
                </text>
              )}

              {edge.active && (
                <circle r={4} fill={packetFill}>
                  <animateMotion dur="1.4s" repeatCount="indefinite" path={pathD} />
                </circle>
              )}
              {edge.active && edge.bidirectional && (
                <circle r={3.5} fill={packetFill} opacity={0.75}>
                  <animateMotion
                    dur="1.6s"
                    repeatCount="indefinite"
                    path={`M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`}
                  />
                </circle>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const style = STATUS_STYLES[node.status ?? 'accent'];
          const w = 128;
          const h = 52;
          return (
            <g
              key={node.id}
              onClick={onNodeClick ? () => onNodeClick(node.id) : undefined}
              className={onNodeClick ? 'cursor-pointer' : undefined}
              opacity={node.status === 'offline' ? 0.6 : 1}
            >
              <rect
                x={node.x - w / 2}
                y={node.y - h / 2}
                width={w}
                height={h}
                rx={10}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={1.75}
              />
              <circle cx={node.x - w / 2 + 12} cy={node.y - 8} r={3.5} fill={style.dot} />
              <text
                x={node.x - w / 2 + 21}
                y={node.y - 4.5}
                className="fill-[var(--text-primary)] text-[11px] font-bold"
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={node.x - w / 2 + 12}
                  y={node.y + 13}
                  className="fill-[var(--text-secondary)] font-mono text-[9.5px]"
                >
                  {node.sublabel}
                </text>
              )}
              {node.badge && (
                <text
                  x={node.x + w / 2 - 8}
                  y={node.y - h / 2 - 5}
                  textAnchor="end"
                  className="fill-[var(--accent-primary)] font-mono text-[9px] font-bold"
                >
                  {node.badge}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
