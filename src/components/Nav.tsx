import { m, useScroll } from 'framer-motion';
import { useState } from 'react';
import { nav, profile } from '../data/portfolio';
import { playMusic, stopMusic, useMusic } from '../hooks/useMusic';
import { schemes, themes, useSettings } from '../hooks/useSettings';
import { Glyph } from './Icon';

export function Nav() {
  const { scrollYProgress } = useScroll();
  const { theme, setTheme, scheme, setScheme, mode, setMode } = useSettings();
  const playing = useMusic() !== 'off';
  const [open, setOpen] = useState(false);
  const [first, last] = profile.name.split(' ');
  const dark = scheme === 'dark';

  return (
    <header className="fixed inset-x-0 top-3 z-30">
      <nav aria-label="Main" className="shell glass !bg-bg2/95">
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:gap-4 sm:px-4">
          <a href="#top" className="flex min-h-11 items-center gap-2.5 font-semibold">
            <span className="beat" aria-hidden="true" />
            <span className="max-[22rem]:sr-only">
              {first} <span className="sr-only sm:not-sr-only">{last}</span>
            </span>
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
          <div className="flex sm:gap-1.5">
            <button type="button" className="icon-btn" aria-pressed={playing} aria-label="Music" title={playing ? 'Stop the music' : 'Play the music'} onClick={playing ? stopMusic : playMusic}>
              <Glyph name={playing ? 'sound' : 'mute'} />
            </button>
            <button type="button" className="icon-btn" aria-pressed={dark} aria-label="Dark mode" title={dark ? 'Use light mode' : 'Use dark mode'} onClick={() => setScheme(dark ? 'light' : 'dark')}>
              <Glyph name={dark ? 'moon' : 'sun'} />
            </button>
            <button type="button" popoverTarget="settings" className="icon-btn" aria-label="Settings" title="Settings">
              <Glyph name="settings" />
            </button>
            <button type="button" className="icon-btn lg:!hidden" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
              <Glyph name={open ? 'close' : 'menu'} />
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
          <legend className="font-semibold">Appearance</legend>
          {schemes.map((name) => (
            <label key={name} className="flex min-h-11 items-center gap-3 capitalize">
              <input type="radio" name="scheme" className="size-4.5 accent-(--a)" checked={scheme === name} onChange={() => setScheme(name)} />
              {name}
            </label>
          ))}
        </fieldset>
        <fieldset className="mt-2 border-t border-edge pt-3">
          <legend className="float-left w-full font-semibold">Colours</legend>
          {themes.map((name) => (
            <label key={name} className="clear-both flex min-h-11 items-center gap-3 capitalize">
              <input type="radio" name="theme" className="size-4.5 accent-(--a)" checked={theme === name} onChange={() => setTheme(name)} />
              {name}
              <span data-theme={name} data-scheme={scheme} className="ml-auto flex gap-1" aria-hidden="true">
                {['--a', '--b', '--c'].map((color) => (
                  <span key={color} className="size-4 rounded-full" style={{ background: `var(${color})` }} />
                ))}
              </span>
            </label>
          ))}
        </fieldset>
        <label className="mt-2 flex min-h-11 items-center gap-3 border-t border-edge pt-2">
          <input type="checkbox" className="size-4.5 accent-(--a)" checked={mode === 'calm'} onChange={(e) => setMode(e.target.checked ? 'calm' : 'full')} />
          Calm mode (no motion)
        </label>
      </div>
    </header>
  );
}
