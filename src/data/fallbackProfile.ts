import type { GithubProfile, GithubRepo, SkillGroup } from '../types/terminal';

/**
 * Perfil usado como base e como fallback. Mesmo quando a API do GitHub responde,
 * `summary` e `socials` (LinkedIn, e-mail etc.) continuam vindo daqui.
 */
export const FALLBACK_PROFILE: GithubProfile = {
  login: 'dev-kauams',
  name: 'Kauã MS',
  avatar_url: 'https://github.com/dev-kauams.png',
  html_url: 'https://github.com/dev-kauams',
  bio: 'Desenvolvedor Full Stack focado em interfaces criativas, performance web e arquitetura limpa.',
  location: 'Brasil',
  blog: 'https://github.com/dev-kauams',
  public_repos: 12,
  followers: 24,
  following: 18,
  company: null,
  summary:
    'Construo aplicações web modernas com TypeScript, React e Node.js, combinando engenharia sólida com experiências interativas memoráveis.',
  socials: {
    github: 'https://github.com/dev-kauams',
    linkedin: 'https://linkedin.com/in/dev-kauams',
    email: 'contato@kauams.dev',
    website: 'https://github.com/dev-kauams',
    twitter: 'https://x.com/dev_kauams',
  },
};

export const FALLBACK_REPOS: GithubRepo[] = [
  {
    id: 1,
    name: 'terminal-ascii-portfolio',
    full_name: 'dev-kauams/terminal-ascii-portfolio',
    html_url: 'https://github.com/dev-kauams',
    homepage: null,
    description:
      'Portfólio interativo em estilo terminal Linux CRT com motor pixel-to-ASCII e animações GSAP.',
    language: 'TypeScript',
    stargazers_count: 14,
    forks_count: 2,
    topics: ['react', 'typescript', 'gsap', 'ascii', 'tailwindcss'],
    updated_at: '2026-03-10T12:00:00Z',
  },
  {
    id: 2,
    name: 'fullstack-task-engine',
    full_name: 'dev-kauams/fullstack-task-engine',
    html_url: 'https://github.com/dev-kauams',
    homepage: null,
    description: 'API REST e dashboard em tempo real para gerenciamento de fluxos e sprints.',
    language: 'TypeScript',
    stargazers_count: 9,
    forks_count: 1,
    topics: ['nodejs', 'prisma', 'postgresql', 'react'],
    updated_at: '2026-02-18T18:30:00Z',
  },
  {
    id: 3,
    name: 'cli-dev-toolkit',
    full_name: 'dev-kauams/cli-dev-toolkit',
    html_url: 'https://github.com/dev-kauams',
    homepage: null,
    description:
      'Coleção de utilitários CLI em Node.js para automação de boilerplate e diagnósticos.',
    language: 'JavaScript',
    stargazers_count: 7,
    forks_count: 0,
    topics: ['cli', 'nodejs', 'automation', 'linux'],
    updated_at: '2026-01-25T09:15:00Z',
  },
];

export const SKILLS_DATA: SkillGroup[] = [
  {
    category: 'Frontend',
    items: [
      { name: 'React / Next.js', level: 92 },
      { name: 'TypeScript', level: 90 },
      { name: 'Tailwind CSS / CSS3', level: 94 },
      { name: 'GSAP / Canvas / UI Motion', level: 84 },
    ],
  },
  {
    category: 'Backend',
    items: [
      { name: 'Node.js / Express / Fastify', level: 85 },
      { name: 'PostgreSQL / SQL', level: 80 },
      { name: 'REST APIs & Auth (JWT/OAuth)', level: 86 },
      { name: 'Docker / Linux CLI', level: 78 },
    ],
  },
  {
    category: 'Ferramentas',
    items: [
      { name: 'Git / GitHub Actions', level: 90 },
      { name: 'Vite / Webpack', level: 88 },
      { name: 'Figma / Design Systems', level: 80 },
      { name: 'Vitest / Testing Library', level: 76 },
    ],
  },
];
