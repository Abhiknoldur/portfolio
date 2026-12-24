import { useId } from 'react';
import { rocketPaths } from '../lib/rocket';

/** The rocket's shapes, for use inside another drawing. It points up and is 100 units tall. */
export function RocketShape() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={`${id}hull`}>
          <stop stopColor="var(--hull-shade)" />
          <stop offset="0.35" stopColor="var(--hull)" />
          <stop offset="0.6" stopColor="var(--hull)" />
          <stop offset="1" stopColor="var(--hull-shade)" />
        </linearGradient>
        <linearGradient id={`${id}fire`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff7d6" />
          <stop offset="0.3" stopColor="var(--flame)" />
          <stop offset="1" stopColor="var(--flame)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="fire" d={rocketPaths.flame} fill={`url(#${id}fire)`} />
      <path d={rocketPaths.fins} fill="var(--b)" />
      <path d={rocketPaths.engine} fill="var(--hull-dark)" />
      <path d={rocketPaths.hull} fill={`url(#${id}hull)`} />
      <path d={rocketPaths.nose} fill="var(--b)" />
      <path d={rocketPaths.bands} fill="var(--hull-dark)" />
    </>
  );
}

export function Rocket({ className }: { className?: string }) {
  return (
    <svg viewBox="-20 -54 40 134" className={className} aria-hidden="true">
      <RocketShape />
    </svg>
  );
}
