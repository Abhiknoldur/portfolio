import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { Boot } from './components/Boot';
import { CursorTrail } from './components/CursorTrail';
import { Nav } from './components/Nav';
import { profile } from './data/portfolio';
import { useSettings } from './hooks/useSettings';
import { Certifications } from './sections/Certifications';
import { Constellation } from './sections/Constellation';
import { Contact } from './sections/Contact';
import { Github } from './sections/Github';
import { Hero } from './sections/Hero';
import { Impact } from './sections/Impact';
import { Pipeline } from './sections/Pipeline';
import { Projects } from './sections/Projects';
import { Terminal } from './sections/Terminal';
import { Timeline } from './sections/Timeline';

function useSmoothScroll(on: boolean) {
  useEffect(() => {
    if (!on || !matchMedia('(pointer: fine)').matches) return;
    let stop: (() => void) | undefined;
    let active = true;
    void import('lenis').then(({ default: Lenis }) => {
      if (!active) return;
      const lenis = new Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true });
      stop = () => lenis.destroy();
    });
    return () => {
      active = false;
      stop?.();
    };
  }, [on]);
}

export function App() {
  const { mode } = useSettings();
  useSmoothScroll(mode === 'full');
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={mode === 'calm' ? 'always' : 'never'}>
        <a href="#impact" className="btn btn-main fixed -top-20 left-4 z-50 focus:top-4">
          Skip to content
        </a>
        <Boot />
        <CursorTrail />
        <Nav />
        <main>
          <Hero />
          <Impact />
          <Pipeline />
          <Projects />
          <Constellation />
          <Terminal />
          <Timeline />
          <Certifications />
          <Github />
          <Contact />
        </main>
        <footer className="shell border-t border-edge py-8 text-base text-dim">
          © {new Date().getFullYear()} {profile.name}
        </footer>
      </MotionConfig>
    </LazyMotion>
  );
}
