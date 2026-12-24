import { launch, links, nodes, orbit, planet, pods, project, turn, type Vec } from '../lib/orbit';
import { RocketShape } from './Rocket';

const path = (points: Vec[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
const steps = (count: number) => Array.from({ length: count + 1 }, (_, i) => i / count);

const [cx, cy] = project([0, 0, 0]);
const radius = (project([planet.size, 0, 0])[0] - cx) * 1.01;

/** Half of the ring, as an outline from its inner to its outer edge. */
function ringHalf(front: boolean) {
  const edge = (size: number) => steps(40).map((t) => project(turn([Math.cos((front ? t : t + 1) * Math.PI) * size, 0, Math.sin((front ? t : t + 1) * Math.PI) * size], planet.tilt)));
  return `${path([...edge(planet.ring[0]), ...edge(planet.ring[1]).reverse()])}Z`;
}

const lap = path(steps(90).map((t) => project(orbit(t))));
const tail = steps(26).map((t) => project(orbit(launch - t * 0.13)));
const [rx, ry] = project(orbit(launch));
const [nx, ny] = project(orbit(launch + 0.01));
const heading = (Math.atan2(ny - ry, nx - rx) * 180) / Math.PI + 90;
/** Bands on the planet, as shares of its radius from the middle. */
const bands = [-0.62, -0.28, 0.12, 0.44, 0.74];

function Links({ front }: { front: boolean }) {
  return links.map(([from, to], i) => {
    const [a, b] = [project(from), project(to)];
    return a[2] + b[2] > 0 === front && <path key={i} d={path([a, b])} />;
  });
}

function Nodes({ front }: { front: boolean }) {
  return (
    <>
      {pods.map((pod, i) => {
        const [x, y, z] = project(pod.at);
        return z > 0 === front && <circle key={i} cx={x} cy={y} r={4.6 + z * 0.5} fill="var(--c)" />;
      })}
      {nodes.map((node, i) => {
        const [x, y, z] = project(node);
        const r = 14 + z * 1.6;
        return (
          z > 0 === front && (
            <g key={i} transform={`translate(${x} ${y}) scale(${r})`} fill="var(--b)">
              <path d="M0-1 .8 0 0 1-.8 0Z" />
              <path d="M0-1 .8 0 0 .25Z" fill="#fff" opacity="0.25" />
            </g>
          )
        );
      })}
    </>
  );
}

/** The hero's planet as a drawing: for phones, calm mode, and until the 3D scene is ready. */
export function PlanetStill() {
  return (
    <svg viewBox="0 0 600 600" className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id="planet" cx="0.33" cy="0.28" r="0.85">
          <stop stopColor="var(--planet-1)" />
          <stop offset="0.42" stopColor="var(--planet-2)" />
          <stop offset="1" stopColor="var(--planet-3)" />
        </radialGradient>
        <linearGradient id="ring">
          <stop stopColor="var(--planet-1)" />
          <stop offset="1" stopColor="var(--planet-2)" />
        </linearGradient>
        <linearGradient id="tail" gradientUnits="userSpaceOnUse" x1={tail[0][0]} y1={tail[0][1]} x2={tail[26][0]} y2={tail[26][1]}>
          <stop stopColor="var(--trail)" />
          <stop offset="1" stopColor="var(--trail)" stopOpacity="0" />
        </linearGradient>
        <clipPath id="disc">
          <circle cx={cx} cy={cy} r={radius} />
        </clipPath>
      </defs>
      <path d={lap} fill="none" stroke="var(--c)" strokeOpacity="0.28" strokeDasharray="3 7" />
      <g stroke="var(--c)" strokeOpacity="0.32">
        <Links front={false} />
      </g>
      <Nodes front={false} />
      <path d={ringHalf(false)} fill="url(#ring)" opacity="0.6" />
      <circle cx={cx} cy={cy} r={radius} fill="url(#planet)" />
      <g clipPath="url(#disc)" fill="none" stroke="var(--planet-1)" strokeOpacity="0.28" transform={`rotate(20 ${cx} ${cy})`}>
        {bands.map((at, i) => (
          <ellipse key={at} cx={cx} cy={cy + at * radius - 14} rx={radius * 1.05} ry="26" strokeWidth={5 + (i % 3) * 4} />
        ))}
      </g>
      <path d={ringHalf(true)} fill="url(#ring)" opacity="0.8" />
      <g stroke="var(--c)" strokeOpacity="0.5">
        <Links front />
      </g>
      <Nodes front />
      <path d={path(tail)} fill="none" stroke="url(#tail)" strokeWidth="5" strokeLinecap="round" />
      <g transform={`translate(${rx} ${ry}) rotate(${heading}) scale(0.84)`}>
        <RocketShape />
      </g>
    </svg>
  );
}
