import { lazy, Suspense, useEffect, useState } from 'react';
import { ClusterStill } from '../components/ClusterStill';
import { Icon } from '../components/Icon';
import { Magnetic } from '../components/Magnetic';
import { profile } from '../data/portfolio';
import { useSeen } from '../hooks/useSeen';
import { useSettings } from '../hooks/useSettings';

const ClusterScene = lazy(() => import('../components/ClusterScene'));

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
  const { mode, theme } = useSettings();
  const calm = mode === 'calm';
  const typed = useTyped(profile.tagline, calm);
  const scene = useSceneReady(calm);
  const [ref, visible] = useSeen<HTMLDivElement>(true, '0px');
  const [colors, setColors] = useState<[string, string, string]>(['#5eead4', '#a78bfa', '#60a5fa']);
  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setColors([style.getPropertyValue('--a').trim(), style.getPropertyValue('--b').trim(), style.getPropertyValue('--c').trim()]);
  }, [theme]);

  return (
    <div id="top" ref={ref} className="relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 w-full opacity-20 mask-[linear-gradient(transparent,#000_20%,#000_75%,transparent)] lg:w-3/5 lg:opacity-90 lg:mask-[linear-gradient(90deg,transparent_6%,#000_45%)]">
        {scene ? (
          <Suspense fallback={null}>
            <ClusterScene colors={colors} active={visible} />
          </Suspense>
        ) : (
          <div className={`size-full ${calm ? '' : 'lg:hidden'}`}>
            <ClusterStill />
          </div>
        )}
      </div>
      <div className="shell relative flex min-h-svh flex-col justify-center pt-28 pb-16">
        {profile.status && (
          <p className="chip mb-6 inline-flex items-center gap-2.5 self-start !px-3 !py-1.5">
            <span className="beat" aria-hidden="true" />
            {profile.status}
          </p>
        )}
        <h1 className="text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
          Abhishek <br />
          <span className="bg-linear-to-r from-a via-c to-b bg-clip-text text-transparent">Baranwal</span>
        </h1>
        <p className="mt-6 font-mono text-lg text-a">{profile.role}</p>
        <p className="relative mt-4 max-w-lg text-xl sm:text-2xl">
          <span className="sr-only">{profile.tagline}</span>
          <span aria-hidden="true">
            {profile.tagline.slice(0, typed)}
            {typed < profile.tagline.length && <span className="caret !-mr-[0.7em]" />}
            <span className="invisible">{profile.tagline.slice(typed)}</span>
          </span>
        </p>
        <p className="mt-4 max-w-md text-dim">{profile.title}, with 8+ years of hands-on experience.</p>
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
