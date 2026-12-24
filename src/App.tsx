import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CursorTrail } from './components/CursorTrail';
import { Intro, introWanted } from './components/Intro';
import { MusicBar } from './components/MusicBar';
import { Nav } from './components/Nav';
import { Sky } from './components/Sky';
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
  const [intro, setIntro] = useState(() => introWanted(mode === 'calm'));
  useSmoothScroll(mode === 'full' && !intro);
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={mode === 'calm' ? 'always' : 'never'}>
        <Sky />
        <CursorTrail />
        <Intro open={intro} onEnter={() => setIntro(false)} />
        <MusicBar />
        <div className="page" inert={intro}>
          <a href="#impact" className="btn btn-main fixed -top-20 left-4 z-50 focus:top-4">
            Skip to content
          </a>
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
          <footer className="relative pt-24 pb-6">
            <div className="horizon" aria-hidden="true" />
            <p className="relative text-center">
              <span className="chip !bg-bg2/85">
                © {new Date().getFullYear()} {profile.name}
              </span>
            </p>
          </footer>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
