import { certifications, experience, kpis, pipeline, principles, profile, projects, skillGroups, writing } from '../data/portfolio';

/**
 * The page agent. It searches this site's content in the browser.
 * It is not a language model, so it can only repeat what the site says.
 */
interface Doc {
  title: string;
  text: string;
  section: string;
}

const docs: Doc[] = [
  { title: 'About', text: profile.summary, section: 'top' },
  { title: 'Education', text: `${profile.education}. Degree, university, study.`, section: 'experience' },
  { title: 'Spoken languages', text: profile.languages, section: 'experience' },
  { title: 'How I work', text: principles.join(', '), section: 'pipeline' },
  ...experience.flatMap((r) => r.bullets.map((text) => ({ title: `${r.company}, ${r.when}`, text, section: 'experience' }))),
  ...projects.map((p) => ({ title: p.name, text: `${p.approach} Result: ${p.result} Stack: ${p.stack.join(', ')}`, section: 'projects' })),
  ...pipeline.map((s) => ({ title: `Pipeline: ${s.name}`, text: `${s.what} Tools: ${s.tools.join(', ')}`, section: 'pipeline' })),
  ...skillGroups.map((g) => ({ title: `Skills: ${g.name}`, text: g.skills.join(', '), section: 'skills' })),
  ...kpis.map((k) => ({ title: k.label, text: `${k.value}${k.suffix ?? ''}. ${k.detail}`, section: 'impact' })),
  ...certifications.map((c) => ({ title: `Certification: ${c.name}`, text: `${c.issuer}, issued ${c.issued}${c.expired ? `, expired ${c.expired}` : ''}`, section: 'certifications' })),
  ...writing.map((w) => ({ title: `Writing: ${w.title}`, text: w.date, section: 'certifications' })),
];

const stop = new Set(
  'a an the is are was were be been do does did done has have had he his him she they i me my you your it its of on in at to for from with and or what which who when where how why can could would will about any some there this that tell show give know knows use used uses using work worked works working experience experienced good much many abhishek baranwal please ever'.split(' '),
);
const same: Record<string, string> = {
  k8s: 'kubernetes', cert: 'certification', certs: 'certification', certificate: 'certification', certificates: 'certification', certified: 'certification',
  shipped: 'deploy', ship: 'deploy', deployment: 'deploy', blog: 'writing', article: 'writing', articles: 'writing', posts: 'writing', game: 'agentquest',
  llm: 'agentic', agent: 'agentic', agents: 'agentic', ai: 'agentic', people: 'team', manage: 'lead', managed: 'lead', oncall: 'on-call', incidents: 'incident',
  college: 'university', studied: 'university', study: 'university', migrate: 'move', migrated: 'move', migration: 'move', paytm: 'paytm', logs: 'elk',
};

const stem = (word: string) => (word.length > 4 ? word.replace(/(ing|ed|s)$/, '').replace(/e$/, '') : word);
const tokens = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9+#/-]+/g) ?? []).filter((w) => !stop.has(w)).map((w) => stem(same[w] ?? w));

const index = docs.map((doc) => ({ doc, title: new Set(tokens(doc.title)), text: new Set(tokens(doc.text)) }));

export interface Answer {
  trace: string[];
  intro: string;
  lines: { title: string; text: string }[];
  section?: string;
}

export function ask(question: string): Answer {
  const q = question.toLowerCase();
  if (/\b(phone|call|email|contact|hire|reach)\b/.test(q)) {
    return { trace: ['read_page("contact")'], intro: `Email ${profile.email}, or use the contact section.`, lines: [], section: 'contact' };
  }
  if (/\b(current|now|today)\b/.test(q) || /where .*\bwork/.test(q)) {
    const [role] = experience;
    return { trace: ['read_page("experience")'], intro: `${role.title} at ${role.company}, ${role.when}.`, lines: [], section: 'experience' };
  }
  if (/^who\b|about (him|abhishek)/.test(q)) return { trace: ['read_page("about")'], intro: profile.summary, lines: [], section: 'experience' };

  const terms = [...new Set(tokens(question))];
  const known = terms.filter((t) => index.some((d) => d.title.has(t) || d.text.has(t)));
  const missing = terms.filter((t) => !known.includes(t));
  const ranked = index
    .map((entry) => ({
      doc: entry.doc,
      score: known.reduce((sum, t) => {
        const hits = index.filter((d) => d.title.has(t) || d.text.has(t)).length;
        return sum + ((entry.title.has(t) ? 1.6 : 0) + (entry.text.has(t) ? 1 : 0)) * Math.log(1 + docs.length / hits);
      }, 0),
    }))
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score);
  const trace = [`search_page("${terms.join(' ') || question.trim()}") → ${ranked.length} ${ranked.length === 1 ? 'match' : 'matches'}`];
  if (!ranked.length) return { trace, intro: `I can't find that on this page. You can ask Abhishek at ${profile.email}.`, lines: [] };

  const best = ranked.filter((r) => r.score >= ranked[0].score * 0.55).slice(0, 3);
  trace.push(`rank_results() → top ${best.length}`);
  return {
    trace,
    intro: missing.length ? 'I only found part of that on this page. The closest matches:' : 'Here is what the page says:',
    lines: best.map(({ doc }) => ({ title: doc.title, text: doc.text })),
    section: best[0].doc.section,
  };
}
