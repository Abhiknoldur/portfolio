import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSettings } from '../hooks/useSettings';

const lines = ['Initializing environment…', '✔ Themes loaded', '✔ Page agent online', '✔ Cluster ready'];

function shouldRun(calm: boolean) {
  if (calm) return false;
  try {
    if (sessionStorage.getItem('booted')) return false;
    sessionStorage.setItem('booted', '1');
  } catch {
    // Without storage it simply runs each time.
  }
  return true;
}

export function Boot() {
  const { mode } = useSettings();
  const [open, setOpen] = useState(() => shouldRun(mode === 'calm'));
  const [count, setCount] = useState(1);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const tick = setInterval(() => setCount((n) => n + 1), 330);
    const end = setTimeout(close, 1500);
    window.addEventListener('keydown', close);
    window.addEventListener('pointerdown', close);
    window.addEventListener('wheel', close, { passive: true });
    return () => {
      clearInterval(tick);
      clearTimeout(end);
      window.removeEventListener('keydown', close);
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('wheel', close);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <m.div className="fixed inset-0 z-50 grid place-items-center bg-bg" exit={{ opacity: 0, transition: { duration: 0.35 } }}>
          <div className="w-72 font-mono text-base">
            <div aria-hidden="true" className="h-32">
              {lines.slice(0, count).map((line) => (
                <p key={line} className={line.startsWith('✔') ? 'text-a' : 'text-dim'}>
                  {line}
                </p>
              ))}
            </div>
            <button type="button" className="mt-4 min-h-11 text-dim underline underline-offset-4" onClick={() => setOpen(false)}>
              Skip intro
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
