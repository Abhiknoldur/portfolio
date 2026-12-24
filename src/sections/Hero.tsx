import { lazy, Suspense, useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Magnetic } from '../components/Magnetic';
import type { SceneColors } from '../components/PlanetScene';
import { PlanetStill } from '../components/PlanetStill';
import { profile } from '../data/portfolio';
import { useSeen } from '../hooks/useSeen';
import { useSettings } from '../hooks/useSettings';

const PlanetScene = lazy(() => import('../components/PlanetScene'));
const colorNames = ['a', 'b', 'c', 'planet-1', 'planet-2', 'planet-3', 'trail', 'flame', 'hull', 'hull-dark', 'star-3'] as const;

function useTyped(text: string, instant: boolean) {
  const [length, setLength] = useState(0);
  useEffect(() => {
    if (instant || length >= text.length) return;
    const timer = setTimeout(() => setLength(length + 1), length ? 28 : 700);
    return () => clearTimeout(timer);
  }, [text, length, instant]);
  return instant ? text.length : length;
}

/** The 3D scene loads after the page is ready, on larger screens that can draw it. */
function useSceneReady(calm: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (calm || !matchMedia('(min-width: 1024px)').matches || !document.createElement('canvas').getContext('webgl2')) return;
    let timer = 0;
    const start = () => (timer = window.setTimeout(() => setReady(true), 1200));
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', start);
    };
  }, [calm]);
  return ready && !calm;
}

export function Hero() {
  const { mode, theme, scheme } = useSettings();
  const calm = mode === 'calm';
  const typed = useTyped(profile.tagline, calm);
  const scene = useSceneReady(calm);
  const [ref, visible] = useSeen<HTMLDivElement>(true, '0px');
  const [colors, setColors] = useState<SceneColors | null>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setColors(Object.fromEntries(colorNames.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])) as SceneColors);
  }, [theme, scheme]);
  useEffect(() => {
    if (!scene) setLive(false);
  }, [scene]);

  return (
    <div id="top" ref={ref} className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-art">
        <div className={`absolute inset-0 transition-opacity duration-500 ${live ? 'opacity-0' : ''}`}>
          <PlanetStill />
        </div>
        {scene && colors && (
          <div className={`absolute inset-0 transition-opacity duration-500 ${live ? '' : 'opacity-0'}`}>
            <Suspense fallback={null}>
              <PlanetScene colors={colors} active={visible} onReady={() => setLive(true)} />
            </Suspense>
          </div>
        )}
      </div>
      <div className="shell relative flex min-h-svh flex-col justify-center pt-48 pb-14 lg:pt-28 lg:pb-16">
        {profile.status && (
          <p className="chip mb-6 inline-flex items-center gap-2.5 self-start !bg-bg2/75 !px-3 !py-1.5">
            <span className="beat" aria-hidden="true" />
            {profile.status}
          </p>
        )}
        <h1 data-sky className="text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
          Abhishek <br />
          <span className="bg-linear-to-r from-a via-c to-b bg-clip-text text-transparent">Baranwal</span>
        </h1>
        <p data-sky className="mt-6 font-mono text-lg text-a">{profile.role}</p>
        <p data-sky className="relative mt-4 max-w-lg text-xl sm:text-2xl">
          <span className="sr-only">{profile.tagline}</span>
          <span aria-hidden="true">
            {profile.tagline.slice(0, typed)}
            {typed < profile.tagline.length && <span className="caret !-mr-[0.7em]" />}
            <span className="invisible">{profile.tagline.slice(typed)}</span>
          </span>
        </p>
        <p data-sky className="mt-4 max-w-md text-dim">{profile.title}, with 8+ years of hands-on experience.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Magnetic>
            <a className="btn btn-main" href="#impact">
              View impact
            </a>
          </Magnetic>
          <Magnetic>
            <a className="btn" href={`https://github.com/${profile.github}`}>
              <Icon name="github" />
              GitHub
            </a>
          </Magnetic>
          <Magnetic>
            <a className="btn" href={profile.resume}>
              Resume (PDF)
            </a>
          </Magnetic>
        </div>
      </div>
    </div>
  );
}
