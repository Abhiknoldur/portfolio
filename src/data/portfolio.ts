/**
 * All the words and numbers on the site live in this file.
 * Rule: only add a number you can explain in an interview.
 */

export type IconName = 'github' | 'linkedin' | 'mail' | 'blog';

export const profile = {
  name: 'Abhishek Baranwal',
  role: 'Senior Cloud Infrastructure Engineer',
  title: 'Sr. Cloud Infrastructure Engineer at McKinsey & Company',
  tagline: 'Skilled DevOps/SRE/Infrastructure/Platform and AIOps Engineer with 8+ years of hands-on experience supporting, automating, and optimizing mission-critical deployments.',
  summary:
    'Skilled DevOps/SRE/Infrastructure/Platform and AIOps Engineer with 8+ years of hands-on experience supporting, automating, and optimizing mission-critical deployments in On-premise, AWS and Azure, leveraging configuration management, CI/CD, IaaC, containerization, orchestration and DevOps processes.',
  /** The small chip in the hero. Set to null to hide it. */
  status: null as string | null,
  location: 'India',
  email: 'abhishek.baranwal06@gmail.com',
  github: 'Abhiknoldur',
  resume: 'resume.pdf',
  education: 'B.Tech, Computer Science and Engineering, Galgotias University, 2014 to 2018',
  languages: 'English',
};

export const links: { label: string; href: string; icon: IconName }[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/abhishekbaranwal', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/Abhiknoldur', icon: 'github' },
  { label: 'Email', href: `mailto:${profile.email}`, icon: 'mail' },
  { label: 'Blog', href: 'https://abhishekbaranwal10.wordpress.com/', icon: 'blog' },
];

/**
 * Entrance music, played by Spotify's own small player when a visitor chooses it.
 * `spotify` is the last part of the track's link: open.spotify.com/track/...
 * `seconds` is the longest it plays. Visitors who aren't signed in to Spotify hear its preview of about 30 seconds.
 */
export const music = { title: 'Star Wars main title', spotify: '1IGt9aNPtsx6Ko09Ws59D3', seconds: 30 };

export const principles = ['Automate everything', 'Observe everything', 'Secure by default', 'Document the why'];

export interface Certification {
  name: string;
  issuer: string;
  issued: string;
  /** Set when the certification has passed its end date. */
  expired?: string;
  /** File in /public/certs. Without one, the issuer's name is shown. */
  image?: string;
  shape?: 'badge' | 'logo' | 'wide';
  id?: string;
  href?: string;
}

const amcat = (name: string, slug: string, id: number): Certification => ({
  name,
  issuer: 'Aspiring Minds (AMCAT)',
  issued: 'Feb 2017',
  image: 'amcat.jpg',
  shape: 'wide',
  id: `4221633-${id}`,
  href: `https://www.myamcat.com/certificate/4221633/${slug}/${id}`,
});

/** Newest first. The count and the chart in the dashboard follow this list. */
export const certifications: Certification[] = [
  {
    name: 'Microsoft Certified: Azure AI Fundamentals',
    issuer: 'Microsoft',
    issued: 'Aug 2025',
    image: 'microsoft-fundamentals.svg',
    shape: 'badge',
    id: 'A6510E0438D053B3',
    href: 'https://learn.microsoft.com/en-us/users/abhishekbaranwal-3187/credentials/a6510e0438d053b3',
  },
  {
    name: 'HashiCorp Certified: Terraform Associate (002)',
    issuer: 'HashiCorp',
    issued: 'Jul 2022',
    expired: 'Jul 2024',
    image: 'terraform-associate.png',
    shape: 'badge',
    href: 'https://www.credly.com/badges/d3ba4a55-5867-4ed7-b0f5-2248100dfff5',
  },
  {
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issued: 'Oct 2019',
    expired: 'Oct 2022',
    image: 'aws-cloud-practitioner.png',
    shape: 'badge',
    href: 'https://www.credly.com/badges/d67be2e7-35c6-4648-9e5a-3dfb224019ac',
  },
  { name: 'Docker Essentials', issuer: 'Udemy', issued: 'Jun 2019', image: 'udemy.jpg', shape: 'logo', href: 'https://www.udemy.com/user/abhishek-baranwal-6/' },
  { name: 'Reactive Architecture: Domain Driven Design', issuer: 'Lightbend', issued: 'Sep 2018', image: 'lightbend.jpg', shape: 'logo', id: 'LB0103ENv1' },
  { name: 'Reactive Architecture: Introduction to Reactive Systems', issuer: 'Lightbend', issued: 'Sep 2018', image: 'lightbend.jpg', shape: 'logo', id: 'LB0101ENv1' },
  { name: 'Oracle Databases 12c: SQL Fundamentals', issuer: 'NIIT', issued: 'Jun 2017', id: '15MMZZZZZ6383' },
  { name: 'Programming in Java 8', issuer: 'NIIT', issued: 'Jun 2017', id: '15MMZZZZZ6328' },
  amcat('Software Development Trainee', 'software-development-trainee', 166),
  amcat('Software Engineer - IT Services', 'software-engineer---it-services', 259),
  amcat('Data Processing Specialist', 'data-processing-specialist', 211),
  amcat('Business Analyst', 'business-analyst', 94),
  amcat('English Comprehension', 'in-english-comprehension', 283),
];

const yearOf = (cert: Certification) => Number(cert.issued.slice(-4));
const firstYear = Math.min(...certifications.map(yearOf));
const certYears = Array.from({ length: Math.max(...certifications.map(yearOf)) - firstYear + 1 }, (_, i) => firstYear + i);

export interface Kpi {
  value: number;
  suffix?: string;
  label: string;
  detail: string;
  chart: 'area' | 'bars' | 'units';
  points: { label: string; value: number }[];
}

/**
 * To add results such as deployment time, MTTR, uptime or cost saved, copy a block and
 * use before-and-after values as the points, for example:
 * { value: 40, suffix: '%', label: 'Faster deployments', detail: 'From X to Y minutes with Argo CD',
 *   chart: 'bars', points: [{ label: 'Before', value: X }, { label: 'After', value: Y }] }
 */
export const kpis: Kpi[] = [
  {
    value: 100,
    label: 'Microservices on the largest platforms',
    detail: 'Services per project, 2018 to 2022',
    chart: 'bars',
    points: [
      { label: 'Health', value: 100 },
      { label: 'Retail', value: 50 },
      { label: 'Electronics', value: 100 },
      { label: 'Payments', value: 50 },
    ],
  },
  {
    value: 8,
    suffix: '+',
    label: 'Years in DevOps and SRE',
    detail: 'Hands-on since July 2018',
    chart: 'area',
    points: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027].map((y) => ({ label: String(y), value: y - 2018 })),
  },
  {
    value: 7,
    label: 'Engineers on the team I lead',
    detail: 'Platform team, with cross-team DevOps work',
    chart: 'units',
    points: [{ label: 'Team', value: 7 }],
  },
  {
    value: 3,
    label: 'Public clouds in production',
    detail: 'AWS, then Alibaba Cloud, then Azure',
    chart: 'area',
    points: [
      { label: '2018', value: 1 },
      { label: '2020', value: 1 },
      { label: '2021', value: 2 },
      { label: '2022', value: 3 },
      { label: '2026', value: 3 },
      { label: '2027', value: 3 },
    ],
  },
  {
    value: 97,
    label: 'Test cases guarding AgentQuest',
    detail: 'By area, in the project source',
    chart: 'bars',
    points: [
      { label: 'Engine', value: 23 },
      { label: 'Content', value: 20 },
      { label: 'Progress', value: 18 },
      { label: 'Build', value: 11 },
      { label: 'Browser', value: 25 },
    ],
  },
  {
    value: certifications.length,
    label: 'Certifications earned',
    detail: `Running total, ${certYears[0]} to ${certYears[certYears.length - 1]}`,
    chart: 'area',
    points: certYears.map((year) => ({ label: String(year), value: certifications.filter((c) => yearOf(c) <= year).length })),
  },
];

export interface Stage {
  name: string;
  what: string;
  tools: string[];
}

export const pipeline: Stage[] = [
  { name: 'Commit', what: 'Every change, including infrastructure, starts as a reviewed commit.', tools: ['Git', 'GitHub', 'GitLab', 'Bitbucket'] },
  { name: 'Build', what: 'Pipelines build the service and package it as a container image.', tools: ['Jenkins', 'Azure DevOps', 'GitHub Actions', 'Docker', 'Maven', 'Gradle'] },
  { name: 'Test', what: 'Unit, API, browser, load and infrastructure tests catch problems early.', tools: ['Pytest', 'JUnit', 'Postman', 'Selenium', 'JMeter', 'Gatling', 'Terratest'] },
  { name: 'Scan', what: 'Code quality and cloud security findings are fixed before release.', tools: ['SonarQube', 'Wiz'] },
  { name: 'Deploy', what: 'GitOps and infrastructure as code roll out the same way in each environment.', tools: ['Argo CD', 'Helm', 'Kubernetes', 'Terraform', 'Ansible'] },
  { name: 'Monitor', what: 'Metrics, logs and alerts show what the release did in production.', tools: ['Dynatrace', 'Prometheus', 'Grafana', 'New Relic', 'Datadog', 'ELK'] },
];

export interface Diagram {
  label: string;
  /** Boxes from left to right. A nested list is drawn as a stack. */
  steps: (string | string[])[];
  caption: string;
}

export interface Project {
  name: string;
  problem: string;
  approach: string;
  result: string;
  stack: string[];
  /** The design before and after, shown as diagrams. */
  before?: Diagram;
  after?: Diagram;
  /**
   * A wide card with a screenshot. Put four files in /public/shots, for light and dark, at full size and 640 wide:
   * name-light-1280.webp, name-light-640.webp, name-dark-1280.webp and name-dark-640.webp.
   */
  shot?: { name: string; width: number; height: number; alt: string };
  link: { label: string; href: string };
  demo?: { label: string; href: string };
}

export const projects: Project[] = [
  {
    name: 'DevOps Arcade',
    problem: 'Show how software gets to production and stays there, without quizzes.',
    approach: 'Built six small games in plain JavaScript and Canvas. Every enemy, block and power-up is something you meet on the job.',
    result: '6 games with 28 DevOps concepts, for keyboard or phone. A script checks the concepts before every deploy, and there is no build step or server.',
    stack: ['JavaScript', 'Canvas', 'GitHub Actions', 'GitHub Pages'],
    shot: {
      name: 'devops-arcade',
      width: 1280,
      height: 752,
      alt: 'DevOps Arcade start page with six arcade cabinets: Pipeline Tetris, Container Invaders, Kubernetes Defender, Terraform Runner, Incident Commander and Prod Outage.',
    },
    link: { label: 'View repo', href: 'https://github.com/Abhiknoldur/devopsArcade' },
    demo: { label: 'Play it', href: 'https://abhiknoldur.github.io/devopsArcade/' },
  },
  {
    name: 'AgentQuest',
    problem: 'AI agent concepts stay abstract until you build something, and most tools need an account or an API key.',
    approach: "Built a browser game with Astro and React. Missions are graded on the page, and the tests play through every mission's solution.",
    result: '5 missions, 10 lessons and 97 test cases, with no server to run.',
    stack: ['Astro', 'React', 'TypeScript', 'Vitest', 'Playwright'],
    before: { label: 'Usual design', steps: ['Browser', 'API server', ['LLM provider', 'Database']], caption: 'A server, a database and a paid model to keep running.' },
    after: { label: 'AgentQuest', steps: ['GitHub Pages', 'Browser', ['Grading engine', 'Saved progress']], caption: 'Static files. Grading and progress stay in the browser.' },
    link: { label: 'View repo', href: 'https://github.com/Abhiknoldur/AgentQuest' },
    demo: { label: 'Play it', href: 'https://abhiknoldur.github.io/AgentQuest/' },
  },
  {
    name: 'Private cloud to AWS',
    problem: 'A health product with 100 microservices ran on a private cloud and had to stay up through every release.',
    approach: 'Designed a highly available Kubernetes platform on AWS and helped move the applications to it.',
    result: '100 microservices on Kubernetes, with load-balanced releases.',
    stack: ['AWS', 'Kubernetes', 'Terraform', 'Ansible', 'Jenkins', 'Datadog'],
    before: { label: 'Before', steps: ['Users', 'Private cloud', '100 services'], caption: 'Applications hosted on a private cloud.' },
    after: { label: 'After', steps: ['Users', 'Load balancer', ['K8s node', 'K8s node', 'K8s node'], 'AWS'], caption: 'Traffic moves between nodes during patches and releases.' },
    link: { label: 'See the role', href: '#experience' },
  },
  {
    name: 'ELK stack with Ansible',
    problem: 'Logs spread over many servers are slow to search when something breaks.',
    approach: 'Wrote Ansible roles that install log shipping, Elasticsearch, Kibana and an Nginx proxy.',
    result: '5 roles set up the full stack on Vagrant or AWS EC2.',
    stack: ['Ansible', 'Elasticsearch', 'Logstash', 'Kibana', 'Nginx', 'EC2'],
    before: { label: 'Before', steps: ['Engineer', 'SSH', ['Server logs', 'Server logs', 'Server logs']], caption: 'One login per server to read its logs.' },
    after: { label: 'After', steps: [['Server', 'Server'], 'Logstash', 'Elasticsearch', 'Kibana'], caption: 'One place to search syslog and Nginx logs.' },
    link: { label: 'View repo', href: 'https://github.com/Abhiknoldur/Elk_stack-setup-ansible' },
  },
  {
    name: 'AWS foundations in Terraform',
    problem: 'Setting up networks, servers and databases by hand is slow and hard to repeat.',
    approach: 'Split the setup into Terraform modules that each environment can reuse.',
    result: '7 modules, from network and IAM to load balancing and RDS.',
    stack: ['Terraform', 'AWS VPC', 'EC2', 'RDS', 'S3', 'IAM'],
    before: { label: 'Before', steps: ['Engineer', 'AWS console', ['VPC', 'EC2', 'RDS']], caption: 'Each resource created by hand.' },
    after: { label: 'After', steps: ['Git', 'Terraform', ['Network', 'Compute', 'Database', 'IAM'], 'AWS'], caption: 'Reviewed code creates the same setup each time.' },
    link: { label: 'View repo', href: 'https://github.com/Abhiknoldur/Terraform-AWS-Spinup-Resources-' },
  },
];

export const skillGroups: { name: string; skills: string[] }[] = [
  { name: 'Cloud', skills: ['AWS', 'Azure', 'Alibaba Cloud'] },
  { name: 'DevOps Tools', skills: ['Docker', 'Kubernetes', 'Helm', 'Terraform', 'Ansible', 'Jenkins', 'Argo CD', 'Karpenter'] },
  { name: 'CI/CD', skills: ['Jenkins', 'GitHub Actions', 'Azure DevOps', 'GitLab'] },
  { name: 'Observability', skills: ['Dynatrace', 'Prometheus', 'Grafana', 'ELK', 'New Relic', 'Datadog', 'Wazuh'] },
  { name: 'Security', skills: ['Wiz', 'Wazuh', 'AWS WAF', 'Akamai', 'CloudFlare'] },
  { name: 'AI agents', skills: ['MCP', 'RAG', 'LangChain'] },
  { name: 'Languages', skills: ['Bash', 'Python', 'Java', 'NodeJS', 'Go'] },
];

/** Extra lines in the constellation: tools used together. */
export const skillLinks: [string, string][] = [
  ['Azure', 'Kubernetes'], ['AWS', 'Kubernetes'], ['Alibaba Cloud', 'Kubernetes'], ['Azure', 'Terraform'], ['AWS', 'Terraform'],
  ['AWS', 'CloudFormation'], ['AWS', 'AWS WAF'], ['Azure', 'Azure DevOps'], ['Helm', 'Argo CD'], ['Kubernetes', 'Argo CD'],
  ['Kubernetes', 'Prometheus'], ['Prometheus', 'Grafana'], ['Azure', 'Dynatrace'], ['ELK', 'Wazuh'], ['MCP', 'Kubernetes'],
  ['LangChain', 'Helm'], ['RAG', 'LangChain'], ['Docker', 'Jenkins'], ['MCP', 'Azure'],
];

export interface Role {
  company: string;
  title: string;
  when: string;
  bullets: string[];
}

export const experience: Role[] = [
  {
    company: 'McKinsey & Company',
    title: 'Sr. Cloud Infrastructure Engineer',
    when: 'Feb 2022 to now',
    bullets: [
      'Managing team of 7 platform and cross devops team collaboration.',
      'Agentic application i.e. MCP RAG, Langchain templatisation and deployment via helm and kubernetes.',
      'Build and Release for production over daily/weekly cycles.',
      'System Reliability: Monitor, measure, and analyze the performance and availability of ETL processes and related services.',
      'Incident Management: Lead incident response efforts by detecting, diagnosing, and resolving issues quickly.',
      'Automation: Develop and maintain automated tools for managing infrastructure, deployments, and monitoring tasks.',
      'Capacity Planning: Assess capacity needs and plan for scalability to handle increased data loads.',
      'Performance Optimization: Continuously analyze system performance and identify bottlenecks.',
      'Security Compliance: Implement security best practices and ensure compliance with regulations.',
      'On-Call Support: Participate in 24/7 on-call rotation for production systems.',
    ],
  },
  {
    company: 'One97 pvt. ltd.',
    title: 'SRE DevOps Consultant',
    when: 'Feb 2021 to Jan 2022',
    bullets: [
      'Build and Release for production over monthly cycles with 50 microservices.',
      'Managing Alibaba Cloud and Build Deployment on production servers using Kubernetes cluster.',
      'Providing day-to-day operational support related to Linux server and application support.',
      'Monitoring and managing daily alerts related to services e.g. load, spaces, memories, applications.',
      'Managing all tickets related to infrastructure and application deployment.',
      'Managing application traffic via load balancers to avoid downtime.',
    ],
  },
  {
    company: 'Knoldus Inc.',
    title: 'Software Consultant',
    when: 'Jul 2018 to Jan 2021',
    bullets: [
      'Designed Full HA architecture on Kubernetes and AWS for 100+ microservices.',
      'Managing AWS Cloud and Build Deployment on production servers.',
      'Set up and configured ELK stack for SIEM solution with HIDS and NIDS support.',
      'Implemented Kubernetes clusters with AWS auto-scaling and managed nodes and pods.',
      'Involved in application migration from private cloud to AWS.',
      'Set up security monitoring for 50+ microservices with ELK stack and Wazuh, and AWS WAF.',
      'Responsible for CI/CD process implementation with Shell scripts and automation.',
    ],
  },
];

const wp = 'https://abhishekbaranwal10.wordpress.com';

export const writing: { title: string; date: string; href: string }[] = [
  { title: 'AI in operations is not about replacing engineers', date: 'Aug 2026', href: 'https://www.linkedin.com/posts/abhishekbaranwal_ai-sre-devops-activity-7490677541700005888-2lgM' },
  { title: 'DevOps in 2027: AI agents meet infrastructure', date: 'Jan 2027', href: 'https://www.linkedin.com/posts/abhishekbaranwal_ai-agents-devops-2027' },
  { title: 'Training: MLOps Engineering on AWS', date: 'Sep 2024', href: 'https://www.linkedin.com/posts/abhishekbaranwal_aws-aws-mlops-activity-7245092691116486656-kOvE' },
  { title: 'ChatOps: Make your life easy', date: 'Dec 2019', href: 'https://abhishekbaranwal11.wordpress.com/2019/12/26/chatops-make-your-life-easy/' },
  { title: 'Looking for security? Then know about DevSecOps', date: 'Aug 2019', href: `${wp}/2019/08/10/looking-for-security-then-know-about-devsecops/` },
  { title: 'Not heard about QAOps yet?', date: 'Aug 2019', href: `${wp}/2019/08/10/not-heard-about-qaops-yet/` },
  { title: 'Are you still sending daily emails manually?', date: 'Feb 2019', href: `${wp}/2019/02/23/are-you-still-sending-daily-emails-manually/` },
  { title: 'API Testing with Katalon Studio', date: 'Dec 2018', href: `${wp}/2018/12/29/api-testing-with-katalon-studio/` },
  { title: 'Introduction to Katalon Studio', date: 'Nov 2018', href: `${wp}/2018/11/25/introduction-to-katalon-studio/` },
  { title: 'Testing a Node.js application using Gatling', date: 'Oct 2018', href: `${wp}/2018/10/17/testing-a-node-js-application-using-gatling/` },
  { title: 'Why should we use SparkSession?', date: 'Sep 2018', href: `${wp}/2018/09/25/introduction-to-spark-session/` },
];

export const nav = [
  { id: 'impact', label: 'Impact' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'terminal', label: 'Agent' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];
