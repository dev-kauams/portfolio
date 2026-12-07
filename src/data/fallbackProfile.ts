import type { GithubProfile, SkillGroup } from '../types/terminal';

/**
 * Perfil de fallback usado quando os JSONs locais ou a API do GitHub falham.
 * Espelha public/data/profile.json: sem números inventados e sem links não confirmados.
 */
export const FALLBACK_PROFILE: GithubProfile = {
  login: 'dev-kauams',
  name: 'Kauã Mariano Santinho',
  avatar_url: 'https://github.com/dev-kauams.png',
  html_url: 'https://github.com/dev-kauams',
  bio: 'Desenvolvedor Front-End, especializando-se em JavaScript, React e Node.js.',
  location: 'São Paulo',
  blog: 'https://dev-kauams.github.io/portfolio',
  public_repos: null,
  followers: null,
  following: null,
  company: null,
  summary:
    'Construo interfaces web que carregam identidade própria — terminal, ASCII e movimento — sem sacrificar acessibilidade nem performance.',
  socials: {
    github: 'https://github.com/dev-kauams',
    website: 'https://dev-kauams.github.io/portfolio',
  },
};

/**
 * Competências de fallback, agrupadas e descritas — sem porcentagens.
 * A curadoria oficial fica em public/data/skills.json.
 */
export const SKILLS_DATA: SkillGroup[] = [
  {
    category: 'Frontend',
    items: [
      { name: 'React', detail: 'hooks, composição e estado' },
      { name: 'TypeScript', detail: 'modo strict, tipos e modelagem de dados' },
      { name: 'JavaScript', detail: 'ES modules, DOM e async' },
      { name: 'CSS / UI Engineering', detail: 'layout, tokens e responsividade' },
      { name: 'Tailwind CSS', detail: 'design system com variáveis CSS' },
      { name: 'GSAP', detail: 'timelines, contextos e microinterações' },
      { name: 'Canvas 2D', detail: 'render de fundo e conversão pixel-to-ASCII' },
    ],
  },
  {
    category: 'Backend',
    items: [
      { name: 'Node.js', detail: 'servidores, módulos e tooling' },
      { name: 'APIs REST', detail: 'rotas, payloads e status' },
      { name: 'SQL', detail: 'consultas e modelagem relacional' },
      { name: 'Autenticação', detail: 'JWT, OAuth e sessões' },
    ],
  },
  {
    category: 'Ferramentas',
    items: [
      { name: 'Git / GitHub', detail: 'workflow, branches e pull requests' },
      { name: 'GitHub Actions', detail: 'CI e publicação' },
      { name: 'Linux CLI', detail: 'shell, permissões e diagnóstico' },
      { name: 'Vite', detail: 'dev server, build e code-splitting' },
      { name: 'Figma', detail: 'estrutura visual e handoff' },
      { name: 'Docker', detail: 'ambientes e build de imagem' },
    ],
  },
];
