import { AnimatePresence, m } from 'framer-motion';
import { Fragment, useState, type CSSProperties } from 'react';
import { Section } from '../components/Section';
import { pipeline, principles } from '../data/portfolio';

export function Pipeline() {
  const [active, setActive] = useState(4);
  const stage = pipeline[active];
  return (
    <Section id="pipeline" title="From commit to production" intro="Pick a stage to see the tools I use there.">
      <div className="glass p-5 sm:p-8">
        <div className="grid grid-cols-3 gap-3 md:flex md:items-center md:gap-0" role="group" aria-label="Pipeline stages">
          {pipeline.map((item, i) => (
            <Fragment key={item.name}>
              {i > 0 && <span aria-hidden="true" className="wire !hidden md:!block" style={{ '--i': i } as CSSProperties} />}
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`min-h-12 rounded-xl border px-3 font-mono text-base transition-colors lg:px-4 ${i === active ? 'border-a bg-a text-(--on-a)' : 'border-edge bg-bg2 hover:border-a'}`}
              >
                {item.name}
              </button>
            </Fragment>
          ))}
        </div>
        <div aria-live="polite" className="mt-7 min-h-44 sm:min-h-32">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={stage.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <h3 className="text-2xl font-semibold">{stage.name}</h3>
              <p className="mt-2 text-dim">{stage.what}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {stage.tools.map((tool) => (
                  <li key={tool} className="chip">
                    {tool}
                  </li>
                ))}
              </ul>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
      <h3 data-sky className="mt-14 text-dim">How I work</h3>
      <ul className="mt-3 grid gap-x-8 gap-y-3 text-xl font-medium sm:grid-cols-2 lg:grid-cols-4">
        {principles.map((text) => (
          <li key={text} data-sky className="border-t-2 border-(--b) pt-3">
            {text}
          </li>
        ))}
      </ul>
    </Section>
  );
}
