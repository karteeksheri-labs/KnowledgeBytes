import { useId, type ReactNode } from 'react';

export const ink = {
  cyan: '#67e8f9', teal: '#5eead4', amber: '#fbbf72', violet: '#c4b5fd',
  line: '#39536b', muted: '#b1c1d1', dim: '#21364a', white: '#f0f7fc',
};

export const range = (count: number) => Array.from({ length: count }, (_, i) => i);

export function Label({ x, y, children, color = ink.muted, size = 9, align = 'start' }: {
  x: number; y: number; children: ReactNode; color?: string; size?: number; align?: 'start' | 'middle' | 'end';
}) {
  return <text x={x} y={y} fill={color} fontSize={size} textAnchor={align} className="font-mono">{children}</text>;
}

export function Diagram({ title, children, height = 190 }: { title: string; children: ReactNode; height?: number }) {
  const grid = useId();
  return <svg role="img" aria-label={title} viewBox={`0 0 400 ${height}`} className="block w-full rounded-xl border border-slate-700 bg-[#101e2b]">
    <defs>
      <pattern id={grid} width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".65" fill="#365065" />
      </pattern>
    </defs>
    <rect width="400" height={height} fill={`url(#${grid})`} />
    {children}
  </svg>;
}

export interface LabFrame {
  picture: ReactNode;
  metrics: Record<string, string>;
  caption: string;
}
export type FrameBuilder = (scenario: number, value: number) => LabFrame;

export function ClusterMap({ nodes, cores }: { nodes: number; cores: number }) {
  return <Diagram title={`${nodes} allocated nodes, each with ${cores} active cores`} height={174}>
    <Label x={18} y={20} color={ink.cyan}>COMPUTE FABRIC</Label>
    <path d="M51 54H348" stroke={ink.line} strokeWidth="2" />
    <rect x="157" y="40" width="86" height="24" rx="5" fill="#1c3544" stroke={ink.teal} />
    <Label x={200} y={55} align="middle" color={ink.teal}>SWITCH</Label>
    {range(4).map(i => {
      const x = 17 + 94 * i;
      const active = i < nodes;
      const color = active ? ink.cyan : ink.line;
      return <g key={i}>
        <path d={`M${x+35} 54V82`} stroke={color} strokeDasharray={active ? undefined : '3 3'} />
        <polygon points={`${x},85 ${x+13},75 ${x+82},75 ${x+69},85`} fill={active ? '#285367' : '#263645'} stroke={color} />
        <polygon points={`${x+69},85 ${x+82},75 ${x+82},117 ${x+69},127`} fill="#142635" stroke={color} />
        <rect x={x} y="85" width="69" height="42" rx="2" fill={active ? '#193b4d' : '#192b3b'} stroke={color} />
        {range(8).map(j => <rect key={j} x={x+7+(j%4)*14} y={92+Math.floor(j/4)*14} width="10" height="8" rx="1.5" fill={active && j<cores ? ink.cyan : ink.dim} stroke={ink.line} strokeWidth=".6" />)}
        <Label x={x+35} y={147} color={active ? ink.white : ink.muted} align="middle">NODE 0{i+1}</Label>
        <Label x={x+35} y={160} size={8} align="middle">{active ? cores+' cores' : 'idle'}</Label>
      </g>;
    })}
  </Diagram>;
}
