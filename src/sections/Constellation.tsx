import { useMemo, useState } from 'react';
import { Section } from '../components/Section';
import { skillGroups, skillLinks } from '../data/portfolio';

const centre = { x: 540, y: 330 };

interface Point {
  name: string;
  group: string;
  x: number;
  y: number;
  hub: boolean;
}

/** Moves points apart until no label covers another. */
function separate(points: Point[]) {
  const half = (p: Point) => Math.max(p.name.length * (p.hub ? 5.2 : 4.5), 14) + 6;
  const tall = 48;
  for (let round = 0; round < 300; round++) {
    let moved = false;
    points.forEach((a, i) => {
      for (const b of points.slice(i + 1)) {
        const overX = half(a) + half(b) - Math.abs(a.x - b.x);
        const overY = tall - Math.abs(a.y - b.y);
        if (overX <= 0 || overY <= 0) continue;
        moved = true;
        const axis = overX < overY ? 'x' : 'y';
        const push = (Math.min(overX, overY) / 2 + 0.5) * (a[axis] < b[axis] ? 1 : -1);
        a[axis] -= push;
        b[axis] += push;
      }
    });
    for (const p of points) {
      p.x = Math.min(Math.max(p.x, half(p)), 1080 - half(p));
      p.y = Math.min(Math.max(p.y, 20), 624);
    }
    if (!moved) break;
  }
}

function layout() {
  const points: Point[] = [];
  const edges: [string, string][] = [];
  skillGroups.forEach((group, g) => {
    const angle = (g / skillGroups.length) * Math.PI * 2 - Math.PI / 2;
    const hub = { x: centre.x + Math.cos(angle) * 250, y: centre.y + Math.sin(angle) * 150 };
    points.push({ name: group.name, group: group.name, ...hub, hub: true });
    group.skills.forEach((name, i) => {
      const spread = group.skills.length > 1 ? (i / (group.skills.length - 1) - 0.5) * Math.min(2.6, 0.62 * group.skills.length) : 0;
      const reach = i % 2 ? 122 : 158;
      points.push({ name, group: group.name, x: hub.x + Math.cos(angle + spread) * reach * 1.25, y: hub.y + Math.sin(angle + spread) * reach * 0.88, hub: false });
      edges.push([group.name, name]);
    });
  });
  separate(points);
  return { points, edges: [...edges, ...skillLinks] };
}

export function Constellation() {
  const { points, edges } = useMemo(layout, []);
  const [active, setActive] = useState<string | null>(null);
  const at = useMemo(() => new Map(points.map((p) => [p.name, p])), [points]);
  const related = useMemo(() => {
    if (!active) return null;
    return new Set([active, ...edges.filter((e) => e.includes(active)).flat()]);
  }, [active, edges]);

  return (
    <Section id="skills" title="Skills constellation" intro="Tools grouped by area, with lines between the ones I use together.">
      <div className="hidden lg:block">
        <svg viewBox="0 0 1080 660" className="w-full" role="group" aria-label="Skills graph" onPointerLeave={() => setActive(null)}>
          {edges.map(([from, to]) => {
            const a = at.get(from)!;
            const b = at.get(to)!;
            const on = active !== null && (from === active || to === active);
            const own = a.hub;
            return (
              <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on ? 'var(--a)' : own ? 'var(--b)' : 'var(--c)'} strokeWidth={on ? 2.5 : 1} strokeDasharray={own ? undefined : '3 6'} opacity={on ? 1 : active ? 0.1 : own ? 0.5 : 0.3} className="transition-opacity" />
            );
          })}
          {points.map((p) => {
            const dim = related !== null && !related.has(p.name);
            const lit = related?.has(p.name) ?? false;
            const linked = [...new Set(edges.filter((e) => e.includes(p.name)).flat())].filter((n) => n !== p.name);
            return (
              <g key={p.name} tabIndex={0} role="img" aria-label={`${p.name}, related to ${linked.join(', ')}`} opacity={dim ? 0.3 : 1} className="cursor-default transition-opacity" onPointerEnter={() => setActive(p.name)} onFocus={() => setActive(p.name)} onBlur={() => setActive(null)}>
                <circle cx={p.x} cy={p.y} r={34} fill="transparent" />
                <circle cx={p.x} cy={p.y} r={p.hub ? 11 : 6.5} fill={p.hub ? 'var(--b)' : lit ? 'var(--a)' : 'var(--c)'} />
                {lit && <circle cx={p.x} cy={p.y} r={p.hub ? 18 : 13} fill="none" stroke="var(--a)" opacity={0.6} />}
                <text x={p.x} y={p.y + (p.hub ? 31 : 25)} textAnchor="middle" fontSize={p.hub ? 18 : 16} fontWeight={p.hub ? 700 : 450} fill="var(--ink)" stroke="var(--bg)" strokeWidth={5} paintOrder="stroke">
                  {p.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <dl className="grid gap-5 sm:grid-cols-2 lg:hidden">
        {skillGroups.map((group) => (
          <div key={group.name}>
            <dt className="mb-2 font-semibold text-a">{group.name}</dt>
            <dd className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <span key={skill} className="chip">
                  {skill}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
