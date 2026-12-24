import { useEffect, useState } from 'react';
import snapshot from '../data/github-snapshot.json';
import { profile } from '../data/portfolio';

export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string;
}
export interface Day {
  date: string;
  count: number;
  level: number;
}
export interface GithubData {
  repos: Repo[];
  days: Day[];
  live: boolean;
}

const saved: GithubData = { repos: snapshot.repos, days: snapshot.contributions, live: false };
const cacheKey = 'github-v1';

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${response.status} from ${new URL(url).host}`);
  return response.json() as Promise<T>;
}

/** Live data when it can be reached, otherwise the copy saved in the project. */
export function useGithub(run: boolean) {
  const [data, setData] = useState<GithubData>(saved);
  useEffect(() => {
    if (!run) return;
    let active = true;
    void (async () => {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) return setData(JSON.parse(cached) as GithubData);
      } catch {
        // No cache: ask GitHub.
      }
      const [repos, calendar] = await Promise.allSettled([
        getJson<(Repo & { fork: boolean })[]>(`https://api.github.com/users/${profile.github}/repos?per_page=100&sort=pushed`),
        getJson<{ contributions: Day[] }>(`https://github-contributions-api.jogruber.de/v4/${profile.github}?y=last`),
      ]);
      if (!active) return;
      const next: GithubData = {
        repos:
          repos.status === 'fulfilled'
            ? repos.value
                .filter((r) => !r.fork)
                .map(({ name, description, language, stargazers_count, html_url, pushed_at }) => ({ name, description, language, stargazers_count, html_url, pushed_at }))
            : saved.repos,
        days: calendar.status === 'fulfilled' ? calendar.value.contributions : saved.days,
        live: repos.status === 'fulfilled' && calendar.status === 'fulfilled',
      };
      setData(next);
      try {
        if (next.live) sessionStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        // Fine without a cache.
      }
    })();
    return () => {
      active = false;
    };
  }, [run]);
  return { ...data, takenOn: snapshot.takenOn };
}
