import { useEffect, useRef } from 'react';
import { Reveal, RevealItem } from '../components/Reveal';
import { Section } from '../components/Section';
import { experience, profile } from '../data/portfolio';
import { useSettings } from '../hooks/useSettings';

export function Timeline() {
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const { mode } = useSettings();

  // The line is drawn as you scroll. GSAP loads only when it is needed.
  useEffect(() => {
    if (mode === 'calm') return;
    let undo: (() => void) | undefined;
    let active = true;
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (!active) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.fromTo(line.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list.current, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
        gsap.utils.toArray<HTMLElement>('[data-dot]').forEach((dot) => {
          gsap.fromTo(dot, { scale: 0.4, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, scrollTrigger: { trigger: dot, start: 'top 72%', toggleActions: 'play none none reverse' } });
        });
      }, list);
      undo = () => context.revert();
    });
    return () => {
      active = false;
      undo?.();
    };
  }, [mode]);

  return (
    <Section id="experience" title="Experience">
      <ol ref={list} className="relative grid gap-14 pl-9 sm:pl-14">
        <span aria-hidden="true" className="absolute top-2 bottom-0 left-2 w-0.5 bg-edge sm:left-4" />
        <span ref={line} aria-hidden="true" className="absolute top-2 bottom-0 left-2 w-0.5 origin-top bg-linear-to-b from-a via-c to-b shadow-[0_0_14px_var(--a)] sm:left-4" />
        {experience.map((role) => (
          <li key={role.company} className="relative">
            <span data-dot aria-hidden="true" className="absolute top-1.5 -left-[2.1rem] size-4 rounded-full border-2 border-bg bg-a shadow-[0_0_16px_var(--a)] sm:-left-[2.85rem]" />
            <Reveal>
              <RevealItem>
                <p data-sky className="font-mono text-base text-a">{role.when}</p>
                <h3 data-sky className="mt-1 text-2xl font-semibold">{role.company}</h3>
                <p data-sky className="text-dim">{role.title}</p>
              </RevealItem>
              <ul data-sky className="mt-4 grid max-w-3xl list-disc gap-2 pl-5 marker:text-b">
                {role.bullets.map((text) => (
                  <li key={text}>
                    <RevealItem>{text}</RevealItem>
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
      <p data-sky className="mt-12 text-dim">
        {profile.education}. Languages: {profile.languages}.
      </p>
    </Section>
  );
}
