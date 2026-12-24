import { Fragment, useState } from 'react';
import { Card } from '../components/Card';
import { Reveal, RevealItem } from '../components/Reveal';
import { Section } from '../components/Section';
import { projects, type Diagram, type Project } from '../data/portfolio';
import { useSettings } from '../hooks/useSettings';

function DiagramView({ diagram, good }: { diagram: Diagram; good: boolean }) {
  const box = `rounded-lg border px-2 py-1.5 text-center font-mono text-sm leading-snug ${good ? 'border-a/60 bg-a/10' : 'border-dim/50 bg-bg'}`;
  return (
    <figure className="flex min-h-72 flex-col justify-center gap-4 rounded-xl border border-edge bg-bg/60 p-4 sm:min-h-56">
      <div className="flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-center">
        {diagram.steps.map((step, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <span aria-hidden="true" className={`rotate-90 self-center sm:rotate-0 ${good ? 'text-a' : 'text-dim'}`}>
                →
              </span>
            )}
            {typeof step === 'string' ? (
              <div className={`${box} sm:flex-1`}>{step}</div>
            ) : (
              <div className="grid auto-cols-fr grid-flow-col gap-1.5 sm:flex-1 sm:grid-flow-row">
                {step.map((name, n) => (
                  <div key={n} className={box}>
                    {name}
                  </div>
                ))}
              </div>
            )}
          </Fragment>
        ))}
      </div>
      <figcaption className="text-base text-dim">{diagram.caption}</figcaption>
    </figure>
  );
}

/** The design before and after, with two buttons to switch between them. */
function Architecture({ name, before, after }: { name: string; before: Diagram; after: Diagram }) {
  const [good, setGood] = useState(true);
  const tab = (on: boolean) => `min-h-11 flex-1 rounded-lg px-3 text-base ${on ? 'bg-ink/12 font-semibold text-ink' : 'text-dim hover:text-ink'}`;
  return (
    <div>
      <div role="group" aria-label={`${name} architecture`} className="mb-2 flex rounded-xl border border-edge p-1">
        <button type="button" aria-pressed={!good} className={tab(!good)} onClick={() => setGood(false)}>
          {before.label}
        </button>
        <button type="button" aria-pressed={good} className={tab(good)} onClick={() => setGood(true)}>
          {after.label}
        </button>
      </div>
      <DiagramView diagram={good ? after : before} good={good} />
    </div>
  );
}

function Story({ project }: { project: Project }) {
  return (
    <>
      <dl className="grid gap-3">
        {[
          ['Problem', project.problem],
          ['Approach', project.approach],
          ['Result', project.result],
        ].map(([term, text]) => (
          <div key={term}>
            <dt className="font-semibold text-a">{term}</dt>
            <dd className={term === 'Result' ? '' : 'text-dim'}>{text}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-auto flex flex-wrap gap-2">
        {project.stack.map((tool) => (
          <li key={tool} className="chip">
            {tool}
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-3">
        {project.demo && (
          <a className="btn btn-main" href={project.demo.href}>
            {project.demo.label}
            <span className="sr-only">: {project.name}</span>
          </a>
        )}
        <a className="btn" href={project.link.href}>
          {project.link.label}
          <span className="sr-only">: {project.name}</span>
        </a>
      </p>
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Card tilt className="flex flex-col gap-5 p-5 sm:p-6">
      <h3 className="text-2xl font-semibold">{project.name}</h3>
      {project.before && project.after && <Architecture name={project.name} before={project.before} after={project.after} />}
      <Story project={project} />
    </Card>
  );
}

/** A wide card with a screenshot that follows the page's light or dark setting. */
function ShotCard({ project, shot }: { project: Project; shot: NonNullable<Project['shot']> }) {
  const file = `shots/${shot.name}-${useSettings().scheme}`;
  return (
    <Card className="grid items-center gap-6 p-5 sm:p-6 lg:grid-cols-[1.3fr_1fr] lg:gap-8">
      <img
        src={`${file}-${shot.width}.webp`}
        srcSet={`${file}-640.webp 640w, ${file}-${shot.width}.webp ${shot.width}w`}
        sizes="(min-width: 72rem) 38rem, (min-width: 64rem) 52vw, calc(100vw - 5rem)"
        width={shot.width}
        height={shot.height}
        loading="lazy"
        decoding="async"
        alt={shot.alt}
        className="w-full rounded-xl border border-edge"
      />
      <div className="flex flex-col gap-5">
        <h3 className="text-2xl font-semibold">{project.name}</h3>
        <Story project={project} />
      </div>
    </Card>
  );
}

export function Projects() {
  return (
    <Section id="projects" title="Architecture showcase" intro="Selected projects. The diagrams show the design before and after.">
      <Reveal className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {projects.map((project) => (
          <RevealItem key={project.name} className={project.shot ? 'lg:col-span-2' : ''}>
            {project.shot ? <ShotCard project={project} shot={project.shot} /> : <ProjectCard project={project} />}
          </RevealItem>
        ))}
      </Reveal>
    </Section>
  );
}
