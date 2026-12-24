import type { FormEvent } from 'react';
import { Icon } from '../components/Icon';
import { Magnetic } from '../components/Magnetic';
import { Section } from '../components/Section';
import { links, profile } from '../data/portfolio';

export function Contact() {
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Message from ${String(data.get('name'))}`);
    const body = encodeURIComponent(String(data.get('message')));
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };
  return (
    <Section id="contact" title="Let's talk">
      <div className="grid gap-10 lg:grid-cols-2">
        <form onSubmit={send} className="glass grid gap-4 p-5 sm:p-7">
          <label className="grid gap-1.5">
            Your name
            <input className="field" name="name" autoComplete="name" required />
          </label>
          <label className="grid gap-1.5">
            Message
            <textarea className="field min-h-36" name="message" required />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="btn btn-main">
              Write the email
            </button>
            <p className="text-base text-dim">This opens your email app.</p>
          </div>
        </form>
        <div>
          <p data-sky className="text-xl">Email me directly, or find me here.</p>
          <p data-sky className="mt-3">
            <a className="link inline-flex min-h-11 items-center break-all" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {links.map((link) => (
              <li key={link.label}>
                <Magnetic>
                  <a className="btn" href={link.href}>
                    <Icon name={link.icon} />
                    {link.label}
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
