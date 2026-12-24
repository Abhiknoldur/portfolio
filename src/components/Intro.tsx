import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { music, profile } from '../data/portfolio';
import { playMusic } from '../hooks/useMusic';
import { Glyph } from './Icon';
import { Rocket } from './Rocket';

const steps = ['Initializing environment…', '✔ Engines ready', '✔ Page agent online', '✔ Cluster ready'];

/** Once per browser session, and not in calm mode. */
export function introWanted(calm: boolean) {
  if (calm) return false;
  try {
    return !sessionStorage.getItem('entered');
  } catch {
    return true;
  }
}

/** The start screen. It waits for a click or key press, because browsers allow music only after one. */
export function Intro({ open, onEnter }: { open: boolean; onEnter: () => void }) {
  return <AnimatePresence>{open && <Start onEnter={onEnter} />}</AnimatePresence>;
}

function Start({ onEnter }: { onEnter: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [count, setCount] = useState(1);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, steps.length)), 330);
    return () => clearInterval(timer);
  }, []);

  const enter = (withMusic: boolean) => {
    if (withMusic) playMusic();
    try {
      sessionStorage.setItem('entered', '1');
    } catch {
      // Without storage the start screen simply comes back next time.
    }
    window.dispatchEvent(new Event('warp'));
    onEnter();
  };

  return (
    <m.dialog
      ref={dialog}
      className="intro grid place-items-center p-6"
      aria-labelledby="intro-name"
      exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.75 } }}
      onCancel={(event) => {
        event.preventDefault();
        enter(false);
      }}
    >
      <m.div className="horizon" aria-hidden="true" exit={{ y: '40vh', transition: { duration: 0.7, ease: 'easeIn' } }} />
      <div className="relative grid justify-items-center gap-6 pb-24 text-center">
        <m.div exit={{ y: '-110vh', transition: { duration: 0.95, ease: [0.6, 0, 0.9, 0.5] } }}>
          <Rocket className="hover-rocket h-44" />
        </m.div>
        <m.div className="grid justify-items-center gap-6" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <div>
            <p data-sky id="intro-name" className="text-4xl font-bold tracking-tight sm:text-5xl">
              {profile.name}
            </p>
            <p data-sky aria-hidden="true" className="mt-3 font-mono text-base text-dim">
              {steps[count - 1]}
            </p>
          </div>
          <div className="grid justify-items-center gap-2">
            <button type="button" className="btn btn-main !min-h-13 !px-7 text-lg" onClick={() => enter(true)}>
              <Glyph name="sound" />
              Enter with music
            </button>
            <button data-sky type="button" className="min-h-11 px-4 text-dim underline underline-offset-4 hover:text-ink" onClick={() => enter(false)}>
              Enter without music
            </button>
          </div>
          <p data-sky className="text-base text-dim">
            Music: {music.seconds} seconds of the {music.title} from Spotify, if your browser allows it.
          </p>
        </m.div>
      </div>
    </m.dialog>
  );
}
