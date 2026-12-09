import React from 'react';

interface SparklineProps {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
  maxValue?: number;
  label?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  color = 'var(--accent-primary)',
  height = 36,
  width = 120,
  maxValue,
  label,
}) => {
  if (data.length < 2) {
    return (
      <svg width={width} height={height} className="overflow-visible" aria-label={label}>
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray="3 3"
          opacity={0.4}
        />
      </svg>
    );
  }

  const max = maxValue ?? Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = Math.max(1, max - min);

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const areaPoints = `0,${height} ${points.join(' ')} ${width},${height}`;

  return (
    <svg width={width} height={height} className="overflow-visible" aria-label={label}>
      <polygon points={areaPoints} fill={color} opacity={0.12} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(' ')}
      />
    </svg>
  );
};
