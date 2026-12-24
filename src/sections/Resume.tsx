import { certifications, experience, profile, projects, skillGroups } from '../data/portfolio';

/** Printable resume, at ?resume. The README explains how to save it as public/resume.pdf. */
export default function Resume() {
  const heading = 'mt-5 mb-2 [border-bottom:1px_solid_#9aa5b5] pb-1 text-lg font-bold';
  return (
    <main className="mx-auto max-w-3xl bg-white p-8 text-[0.9rem] leading-normal text-[#101828] print:max-w-none print:p-0">
      <h1 className="text-3xl font-bold">{profile.name}</h1>
      <p className="mt-1 font-semibold">{profile.role}</p>
      <p>
        {profile.email} | linkedin.com/in/abhishekbaranwal | github.com/{profile.github}
      </p>
      <p className="mt-3">{profile.summary}</p>
      <h2 className={heading}>Experience</h2>
      {experience.map((role) => (
        <div key={role.company} className="mb-3 break-inside-avoid">
          <p className="flex justify-between gap-4">
            <strong>
              {role.title}, {role.company}
            </strong>
            <span className="shrink-0">{role.when}</span>
          </p>
          <ul className="list-disc pl-5">
            {role.bullets.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      ))}
      <h2 className={heading}>Projects</h2>
      <ul className="list-disc pl-5">
        {projects.map((p) => (
          <li key={p.name}>
            <strong>{p.name}:</strong> {p.approach} {p.result}
          </li>
        ))}
      </ul>
      <h2 className={heading}>Skills</h2>
      {skillGroups.map((g) => (
        <p key={g.name}>
          <strong>{g.name}:</strong> {g.skills.join(', ')}
        </p>
      ))}
      <h2 className={heading}>Education and certifications</h2>
      <p>{profile.education}</p>
      <ul className="list-disc pl-5">
        {certifications
          .filter((c) => !c.issuer.includes('AMCAT'))
          .map((c) => (
            <li key={c.name}>
              {c.name}, {c.issuer}, {c.issued}
              {c.expired && ` (expired ${c.expired})`}
            </li>
          ))}
      </ul>
    </main>
  );
}
