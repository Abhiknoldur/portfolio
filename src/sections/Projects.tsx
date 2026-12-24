import { Fragment, useState } from 'react';
import { Card } from '../components/Card';
import { Reveal, RevealItem } from '../components/Reveal';
import { Section } from '../components/Section';
import { projects, type Diagram, type Project } from '../data/portfolio';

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

function ProjectCard({ project, featured }: { project: Project; featured?: boolean }) {
  const [after, setAfter] = useState(true);
  const tab = (on: boolean) => `min-h-11 flex-1 rounded-lg px-3 text-base ${on ? 'bg-ink/12 font-semibold text-ink' : 'text-dim hover:text-ink'}`;

  if (featured && project.screenshot) {
    return (
      <Card tilt className="flex flex-col gap-5 p-5 sm:p-6 lg:col-span-2">
        <h3 className="text-2xl font-semibold">{project.name}</h3>
        <picture>
          <source media="(prefers-color-scheme: dark)" srcSet={`/${project.screenshot.dark}`} />
          <img src={`/${project.screenshot.light}`} alt={project.name} className="w-full rounded-lg border border-edge" />
        </picture>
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
        <ul className="flex flex-wrap gap-2">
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
            </a>
          )}
          <a className="btn" href={project.link.href}>
            {project.link.label}
            <span className="sr-only">: {project.name}</span>
          </a>
        </p>
      </Card>
    );
  }

  return (
    <Card tilt className="flex flex-col gap-5 p-5 sm:p-6">
      <h3 className="text-2xl font-semibold">{project.name}</h3>
      <div>
        <div role="group" aria-label={`${project.name} architecture`} className="mb-2 flex rounded-xl border border-edge p-1">
          <button type="button" aria-pressed={!after} className={tab(!after)} onClick={() => setAfter(false)}>
            {project.before.label}
          </button>
          <button type="button" aria-pressed={after} className={tab(after)} onClick={() => setAfter(true)}>
            {project.after.label}
          </button>
        </div>
        <DiagramView diagram={after ? project.after : project.before} good={after} />
      </div>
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
          </a>
        )}
        <a className="btn" href={project.link.href}>
          {project.link.label}
          <span className="sr-only">: {project.name}</span>
        </a>
      </p>
    </Card>
  );
}

export function Projects() {
  return (
    <Section id="projects" title="Architecture showcase" intro="Featured project and four systems, with the design before and after.">
      <Reveal className="grid gap-5 lg:grid-cols-2">
        {projects.map((project, index) => (
          <RevealItem key={project.name}>
            <ProjectCard project={project} featured={index === 0 && !!project.screenshot} />
          </RevealItem>
        ))}
      </Reveal>
    </Section>
  );
}
