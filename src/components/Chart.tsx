import { area, curveMonotoneX, line } from 'd3-shape';
import { useId, type CSSProperties } from 'react';
import type { Kpi } from '../data/portfolio';

const width = 300;
const height = 84;

/** Small animated chart. The parent adds the `seen` class to start it. */
export function Chart({ kind, points }: Pick<Kpi, 'points'> & { kind: Kpi['chart'] }) {
  const id = useId();
  const max = Math.max(...points.map((p) => p.value));
  const summary = points.map((p) => `${p.label}: ${p.value}`).join(', ');
  const y = (value: number) => height - 4 - (value / max) * (height - 14);

  if (kind === 'units') {
    const gap = width / max;
    return (
      <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full" role="img" aria-label={summary}>
        {Array.from({ length: max }, (_, i) => (
          <g key={i} className="grow" style={{ '--i': i } as CSSProperties} fill={i === 0 ? 'var(--a)' : 'var(--b)'}>
            <circle cx={gap * (i + 0.5)} cy={34} r={9} />
            <path d={`M${gap * (i + 0.5) - 14} 74a14 22 0 0 1 28 0Z`} />
          </g>
        ))}
      </svg>
    );
  }

  const step = width / (kind === 'bars' ? points.length : points.length - 1);
  const x = (i: number) => (kind === 'bars' ? step * (i + 0.5) : step * i);
  const shape = points.map((p, i): [number, number] => [x(i), y(p.value)]);
  const showLabel = (i: number) => kind === 'bars' || i === 0 || i === points.length - 1;

  return (
    <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full overflow-visible" role="img" aria-label={summary}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--a)" stopOpacity={kind === 'bars' ? 0.95 : 0.4} />
          <stop offset="1" stopColor={kind === 'bars' ? 'var(--c)' : 'var(--a)'} stopOpacity={kind === 'bars' ? 0.45 : 0} />
        </linearGradient>
      </defs>
      {kind === 'bars' ? (
        points.map((p, i) => (
          <rect key={p.label} className="grow" style={{ '--i': i } as CSSProperties} x={x(i) - step * 0.3} y={y(p.value)} width={step * 0.6} height={height - y(p.value)} rx={4} fill={`url(#${id})`} />
        ))
      ) : (
        <>
          <path className="grow" style={{ '--i': 0 } as CSSProperties} d={area<[number, number]>().y0(height).curve(curveMonotoneX)(shape) ?? ''} fill={`url(#${id})`} />
          <path className="draw" pathLength={1} d={line<[number, number]>().curve(curveMonotoneX)(shape) ?? ''} fill="none" stroke="var(--a)" strokeWidth={2.5} strokeLinecap="round" />
        </>
      )}
      {points.map(
        (p, i) =>
          showLabel(i) && (
            <text key={p.label} x={x(i)} y={height + 17} fontSize={13} fill="var(--dim)" textAnchor={kind === 'bars' ? 'middle' : i === 0 ? 'start' : 'end'}>
              {p.label}
            </text>
          ),
      )}
    </svg>
  );
}
