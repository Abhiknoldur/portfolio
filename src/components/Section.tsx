import type { ReactNode } from 'react';
import { Reveal, RevealItem } from './Reveal';

export function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="shell py-20 sm:py-28" aria-labelledby={`${id}-title`}>
      <Reveal className="mb-10">
        <RevealItem>
          <h2 data-sky id={`${id}-title`} className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {title}
          </h2>
          {intro && <p data-sky className="mt-4 max-w-2xl text-lg text-dim">{intro}</p>}
        </RevealItem>
      </Reveal>
      {children}
    </section>
  );
}
