import { useEffect, useRef } from 'react';
import { Card } from '../components/Card';
import { Section } from '../components/Section';
import { profile } from '../data/portfolio';
import { useGithub, type Day } from '../hooks/useGithub';
import { useSeen } from '../hooks/useSeen';

const shades = ['color-mix(in srgb, var(--dim) 14%, transparent)', 'color-mix(in srgb, var(--c) 55%, transparent)', 'var(--c)', 'var(--b)', 'var(--a)'];

function Heatmap({ days }: { days: Day[] }) {
  const box = useRef<HTMLDivElement>(null);
  // On small screens, start at the most recent weeks.
  useEffect(() => {
    if (box.current) box.current.scrollLeft = box.current.scrollWidth;
  }, [days]);
  if (!days.length) return null;
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const weeks = Math.ceil((days.length + offset) / 7);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  return (
    <div ref={box} className="overflow-x-auto" tabIndex={0} role="group" aria-label="Contribution calendar">
      <svg viewBox={`0 0 ${weeks * 14} 98`} className="min-w-2xl" role="img" aria-label={`${total} public contributions in the last year`}>
        {days.map((day, i) => (
          <rect key={day.date} x={Math.floor((i + offset) / 7) * 14} y={((i + offset) % 7) * 14} width={11} height={11} rx={2.5} fill={shades[day.level] ?? shades[0]}>
            <title>{`${day.date}: ${day.count}`}</title>
          </rect>
        ))}
      </svg>
    </div>
  );
}

export function Github() {
  const [ref, seen] = useSeen<HTMLDivElement>(false, '400px');
  const { repos, days, live, takenOn } = useGithub(seen);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const counts = new Map<string, number>();
  for (const { language } of repos) if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  const languages = [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((x, y) => y.count - x.count)
    .slice(0, 6);
  const recent = repos.filter((r) => r.name !== profile.github).slice(0, 4);

  return (
    <Section id="github" title="GitHub activity" intro="Public work on my personal account. Work repositories are private and not counted here.">
      <div ref={ref} className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 sm:p-6 lg:col-span-3">
          <h3 className="mb-4 text-lg font-semibold">
            {total} public contributions in the last year
          </h3>
          <Heatmap days={days} />
        </Card>
        <Card className="p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-semibold">Languages in {repos.length} own repos</h3>
          <ul className="grid gap-3">
            {languages.map((language) => (
              <li key={language.name}>
                <span className="flex justify-between text-base">
                  {language.name}
                  <span className="text-dim">{language.count}</span>
                </span>
                <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-linear-to-r from-a to-b transition-[width] duration-1000" style={{ width: seen ? `${(language.count / languages[0].count) * 100}%` : 0 }} />
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5 sm:p-6 lg:col-span-2">
          <h3 className="mb-3 text-lg font-semibold">Latest repositories</h3>
          <ul>
            {recent.map((repo) => (
              <li key={repo.name} className="border-t border-edge">
                <a href={repo.html_url} className="block py-3 hover:text-a">
                  <span className="flex flex-wrap justify-between gap-x-4">
                    <span className="font-semibold break-all">{repo.name}</span>
                    <span className="font-mono text-base text-dim">{[repo.language, repo.pushed_at.slice(0, 10)].filter(Boolean).join(', ')}</span>
                  </span>
                  {repo.description && <span className="text-base text-dim">{repo.description}</span>}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <p data-sky className="mt-4 flex items-center gap-2.5 text-base text-dim">
        {live && <span className="beat" aria-hidden="true" />}
        {live ? 'Live from GitHub' : `Saved copy from ${takenOn}`}
      </p>
    </Section>
  );
}
