import { Diagram, ink, Label } from '../hpc/diagram';

export const colors = [ink.cyan, ink.violet, ink.amber, ink.teal, '#f9a8d4', '#93c5fd'];
export const idColor = (id: number) => colors[id % colors.length];

export interface Cell { text: string; color?: string }
export interface Lane { name: string; cells: Cell[] }

export function Lanes({ title, rows, footer, cursor }: {
  title: string; rows: Lane[]; footer: string; cursor?: number;
}) {
  const length = Math.max(1, ...rows.map(row => row.cells.length));
  const dx = 295 / length;
  const bottom = 42 + rows.length * 29;
  return <Diagram title={title} height={bottom + 34}>
    <Label x={16} y={21} color={ink.white} size={11}>{title}</Label>
    {rows.map((row, r) => <g key={row.name}>
      <Label x={15} y={54 + r * 29}>{row.name}</Label>
      {row.cells.map((cell, c) => <g key={c} opacity={cursor !== undefined && c >= cursor ? 0.24 : 1}>
        <rect x={89 + c * dx} y={38 + r * 29} width={dx - 1.5} height={22} rx={2} fill={cell.color ?? ink.dim} />
        <Label x={89 + (c + .5) * dx} y={53 + r * 29} align="middle" color={cell.color ? '#102232' : ink.muted} size={9}>{cell.text}</Label>
      </g>)}
    </g>)}
    {cursor !== undefined && <path d={`M${89 + cursor * dx} 34V${bottom - 3}`} stroke={ink.white} strokeWidth={1.5} />}
    <Label x={16} y={bottom + 19}>{footer}</Label>
  </Diagram>;
}

export function Steps({ title, labels, step, detail }: { title: string; labels: string[]; step: number; detail: string }) {
  const width = 364 / labels.length;
  return <Diagram title={title + ' · ' + labels[step]} height={141}>
    <Label x={17} y={23} size={11} color={ink.white}>{title}</Label>
    <path d="M42 66H353" stroke={ink.line} strokeWidth={2} />
    {labels.map((label, i) => {
      const x = 18 + (i + .5) * width;
      return <g key={i}>
        <circle cx={x} cy={65} r={i === step ? 16 : 12} fill={i <= step ? idColor(i) : ink.dim} stroke={i === step ? ink.white : ink.line} />
        <Label x={x} y={69} align="middle" color={i <= step ? '#102232' : ink.muted}>{i}</Label>
        <Label x={x} y={98} align="middle" size={9} color={i === step ? ink.white : ink.muted}>{label}</Label>
      </g>;
    })}
    <Label x={17} y={125} color={ink.teal}>{detail}</Label>
  </Diagram>;
}
