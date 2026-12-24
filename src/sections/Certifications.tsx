import { Card } from '../components/Card';
import { Reveal, RevealItem } from '../components/Reveal';
import { Section } from '../components/Section';
import { certifications, writing, type Certification } from '../data/portfolio';

function Badge({ cert }: { cert: Certification }) {
  if (!cert.image) {
    return (
      <span className="grid size-24 place-items-center rounded-xl bg-linear-to-br from-c to-b text-2xl font-bold text-(--on-a)" aria-hidden="true">
        {cert.issuer}
      </span>
    );
  }
  const size = { badge: 'size-32', logo: 'size-24 rounded-xl', wide: 'h-24 w-auto rounded-lg' }[cert.shape ?? 'logo'];
  const box = { badge: [260, 260], logo: [100, 100], wide: [480, 252] }[cert.shape ?? 'logo'];
  return <img src={`certs/${cert.image}`} width={box[0]} height={box[1]} loading="lazy" decoding="async" alt={cert.shape === 'badge' ? `${cert.name} badge` : `${cert.issuer} logo`} className={size} />;
}

function CertCard({ cert }: { cert: Certification }) {
  return (
    <Card tilt className="flex flex-col gap-4 p-5">
      <div className="flex h-32 items-center">
        <Badge cert={cert} />
      </div>
      <div>
        <h3 className="text-lg font-semibold">{cert.name}</h3>
        <p className="mt-1 text-base text-dim">
          {cert.issuer}, {cert.issued}
        </p>
        {cert.id && <p className="font-mono text-sm break-all text-dim">ID {cert.id}</p>}
      </div>
      <p className="mt-auto flex flex-wrap items-center justify-between gap-2 text-base">
        {cert.href ? (
          <a className="link inline-flex min-h-11 items-center" href={cert.href}>
            View credential<span className="sr-only">: {cert.name}</span>
          </a>
        ) : (
          <span />
        )}
        {cert.expired && <span className="chip">Expired {cert.expired}</span>}
      </p>
    </Card>
  );
}

export function Certifications() {
  return (
    <Section id="certifications" title="Certifications and writing">
      <Reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {certifications.map((cert) => (
          <RevealItem key={cert.name}>
            <CertCard cert={cert} />
          </RevealItem>
        ))}
      </Reveal>
      <h3 data-sky className="mt-16 mb-4 text-2xl font-semibold">Articles and posts</h3>
      <ul>
        {writing.map((post) => (
          <li key={post.href} data-sky className="border-t border-edge">
            <a href={post.href} className="flex flex-col justify-between gap-x-6 py-3 hover:text-a sm:flex-row sm:items-baseline">
              {post.title}
              <span className="font-mono text-base text-dim">{post.date}</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
