import { m, useScroll } from 'framer-motion';
import { useState } from 'react';
import { nav, profile } from '../data/portfolio';
import { useAmbience } from '../hooks/useAmbience';
import { themes, useSettings } from '../hooks/useSettings';

const swatch = { nebula: ['#5eead4', '#a78bfa', '#60a5fa'], aurora: ['#86efac', '#5eead4', '#7dd3fc'], ember: ['#fdba74', '#f9a8d4', '#fcd34d'] };

export function Nav() {
  const { scrollYProgress } = useScroll();
  const { theme, setTheme, mode, setMode } = useSettings();
  const [playing, toggleSound] = useAmbience();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-3 z-30">
      <nav aria-label="Main" className="shell glass !bg-bg2/97">
        <div className="flex items-center justify-between gap-4 px-4 py-1.5">
          <a href="#top" className="flex min-h-11 items-center gap-2.5 font-semibold">
            <span className="beat" aria-hidden="true" />
            {profile.name}
          </a>
          <ul className="hidden gap-5 text-base lg:flex">
            {nav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="inline-flex min-h-11 items-center text-dim hover:text-a">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button type="button" popoverTarget="settings" className="btn !min-h-11 !px-3.5">
              Settings
            </button>
            <button type="button" className="btn !min-h-11 !px-3.5 lg:!hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
              Menu
            </button>
          </div>
        </div>
        {open && (
          <ul id="menu" className="grid grid-cols-2 border-t border-edge px-4 py-2 lg:hidden">
            {nav.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="flex min-h-11 items-center" onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <m.div aria-hidden="true" className="absolute inset-x-4 -bottom-px h-0.5 origin-left bg-linear-to-r from-a via-c to-b" style={{ scaleX: scrollYProgress }} />
      </nav>

      <div id="settings" popover="auto" className="fixed top-20 right-5 left-auto m-0 w-64 rounded-2xl border border-edge bg-bg2 p-4 text-ink shadow-2xl">
        <fieldset>
          <legend className="font-semibold">Theme</legend>
          {themes.map((name) => (
            <label key={name} className="flex min-h-11 items-center gap-3 capitalize">
              <input type="radio" name="theme" className="size-4.5 accent-(--a)" checked={theme === name} onChange={() => setTheme(name)} />
              {name}
              <span className="ml-auto flex gap-1" aria-hidden="true">
                {swatch[name].map((color) => (
                  <span key={color} className="size-4 rounded-full" style={{ background: color }} />
                ))}
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mt-2 border-t border-edge pt-2">
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="size-4.5 accent-(--a)" checked={mode === 'calm'} onChange={(e) => setMode(e.target.checked ? 'calm' : 'full')} />
            Calm mode (no motion)
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="size-4.5 accent-(--a)" checked={playing} onChange={toggleSound} />
            Space ambience
          </label>
        </div>
      </div>
    </header>
  );
}
