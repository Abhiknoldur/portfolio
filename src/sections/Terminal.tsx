import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Section } from '../components/Section';
import { certifications, experience, kpis, links, profile, projects, skillGroups } from '../data/portfolio';
import { useSeen } from '../hooks/useSeen';
import { schemes, themes, useSettings } from '../hooks/useSettings';
import { ask } from '../lib/agent';

interface Line {
  text: string;
  tone?: 'cmd' | 'tool' | 'dim';
  href?: string;
}

const pad = (text: string, length: number) => text.padEnd(length, ' ');
const suggestions = ['kubectl get impact --all', 'terraform plan', 'What has he done on Azure?', 'Has he shipped AI agents?', 'help'];

const commands: Record<string, () => Line[]> = {
  help: () => [
    { text: 'help, about, whoami, experience, projects, skills, certs, contact, clear' },
    { text: 'kubectl get impact --all' },
    { text: 'terraform plan' },
    { text: schemes.join(' | ') },
    { text: `theme ${themes.join(' | ')}` },
    { text: 'mode calm | full' },
    { text: 'Or ask a question in plain words.' },
  ],
  about: () => [{ text: profile.summary }, { text: profile.education }],
  whoami: () => [{ text: `${profile.name}: ${profile.role}` }],
  experience: () => experience.map((r) => ({ text: `${r.when}  ${r.title}, ${r.company}` })),
  projects: () => projects.map((p) => ({ text: `${p.name}: ${p.result}`, href: p.demo?.href ?? p.link.href })),
  skills: () => skillGroups.map((g) => ({ text: `${g.name}: ${g.skills.join(', ')}` })),
  certs: () => certifications.map((c) => ({ text: `${c.name}, ${c.issuer}, ${c.issued}${c.expired ? ` (expired ${c.expired})` : ''}`, href: c.href })),
  contact: () => links.map((l) => ({ text: `${l.label}: ${l.href.replace(/^mailto:|^https:\/\/(www\.)?/, '')}`, href: l.href })),
  'kubectl get impact --all': () => [
    { text: `${pad('VALUE', 8)}IMPACT`, tone: 'dim' },
    ...kpis.map((k) => ({ text: `${pad(`${k.value}${k.suffix ?? ''}`, 8)}${k.label}` })),
  ],
  'terraform plan': () => [
    { text: '# This plan is what I would bring to your team', tone: 'dim' },
    { text: '+ resource "platform_engineer" "abhishek" {' },
    { text: `+   clouds     = ["azure", "aws", "alibaba"]` },
    { text: '+   automation = ["terraform", "ansible", "argocd"]' },
    { text: '+   ai_agents  = true' },
    { text: '+ }' },
    { text: 'Plan: 1 to add, 0 to change, 0 to destroy.' },
  ],
};

export function Terminal() {
  const { setTheme, setScheme, setMode, mode } = useSettings();
  const [lines, setLines] = useState<Line[]>([{ text: 'Type a command, or ask the page agent about my work.', tone: 'dim' }]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [ref, seen] = useSeen<HTMLDivElement>();
  const log = useRef<HTMLDivElement>(null);
  const greeted = useRef(false);

  const answer = (command: string): Line[] => {
    const known = commands[command.toLowerCase()];
    if (known) return known();
    const theme = themes.find((t) => new RegExp(`\\b${t}\\b`, 'i').test(command));
    if (theme) {
      setTheme(theme);
      return [{ text: `set_theme("${theme}")`, tone: 'tool' }, { text: `The theme is now ${theme}.` }];
    }
    const scheme = schemes.find((s) => new RegExp(`\\b${s}\\b`, 'i').test(command));
    if (scheme) {
      setScheme(scheme);
      return [{ text: `set_appearance("${scheme}")`, tone: 'tool' }, { text: `The page is now in ${scheme} mode.` }];
    }
    const wanted = command.match(/^mode (calm|full)$/i)?.[1].toLowerCase();
    if (wanted === 'calm' || wanted === 'full') {
      setMode(wanted);
      return [{ text: `set_mode("${wanted}")`, tone: 'tool' }, { text: wanted === 'calm' ? 'Motion is off.' : 'Motion is on.' }];
    }
    const result = ask(command.replace(/^ask /i, ''));
    return [
      ...result.trace.map((text): Line => ({ text, tone: 'tool' })),
      { text: result.intro },
      ...result.lines.map((l) => ({ text: `• ${l.title}: ${l.text}` })),
      ...(result.section ? [{ text: 'Show me that section', href: `#${result.section}` }] : []),
    ];
  };

  const run = (raw: string) => {
    const command = raw.trim();
    if (!command) return;
    setHistory((h) => [...h, command]);
    setCursor(0);
    setInput('');
    if (command.toLowerCase() === 'clear') return setLines([]);
    const output = answer(command);
    setLines((old) => [...old.slice(-80), { text: command, tone: 'cmd' }, ...output]);
  };

  // Types one command by itself when the terminal comes into view.
  useEffect(() => {
    if (!seen || greeted.current) return;
    greeted.current = true;
    const command = suggestions[0];
    if (mode === 'calm') return run(command);
    let length = 0;
    const timer = setInterval(() => {
      length++;
      setInput(command.slice(0, length));
      if (length === command.length) {
        clearInterval(timer);
        setTimeout(() => run(command), 350);
      }
    }, 45);
    // The timer stops itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);

  useEffect(() => {
    const box = log.current;
    const last = box?.querySelectorAll<HTMLElement>('[data-cmd]');
    if (box && last?.length) box.scrollTop = last[last.length - 1].offsetTop - 12;
  }, [lines]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    run(input);
  };

  return (
    <Section id="terminal" title="Ask the page agent" intro="It searches this page in your browser and shows its steps. It isn't a language model, and nothing you type is sent anywhere.">
      <div ref={ref} className="glass ring-anim overflow-hidden !bg-bg2/92 font-mono text-base">
        <div ref={log} role="log" aria-label="Terminal output" tabIndex={0} className="relative h-96 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {lines.map((line, i) =>
            line.href ? (
              <p key={i} className="py-0.5">
                <a className="link" href={line.href}>
                  {line.text}
                </a>
              </p>
            ) : (
              <p key={i} data-cmd={line.tone === 'cmd' || undefined} className={`whitespace-pre-wrap ${line.tone === 'cmd' ? 'mt-4 font-semibold text-c' : line.tone === 'tool' ? 'text-b' : line.tone === 'dim' ? 'text-dim' : ''}`}>
                {line.tone === 'cmd' && <span className="text-a">❯ </span>}
                {line.text}
              </p>
            ),
          )}
        </div>
        <form onSubmit={submit} className="flex items-center gap-3 border-t border-edge p-3 sm:px-6">
          <label htmlFor="command" className="text-a">
            <span aria-hidden="true">❯</span>
            <span className="sr-only">Command or question</span>
          </label>
          <input
            id="command"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
              e.preventDefault();
              const next = Math.min(Math.max(cursor + (e.key === 'ArrowUp' ? 1 : -1), 0), history.length);
              setCursor(next);
              setInput(next ? history[history.length - next] : '');
            }}
            placeholder="Ask about my work"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-h-11 min-w-0 flex-1 rounded-md bg-transparent px-1 placeholder:text-dim"
          />
          <button type="submit" className="btn !min-h-11 font-sans">
            Run
          </button>
        </form>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((text) => (
          <li key={text}>
            <button type="button" className="btn !min-h-11 !font-normal" onClick={() => run(text)}>
              {text}
            </button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
