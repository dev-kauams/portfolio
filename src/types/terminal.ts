export interface AsciiPixel {
  char: string;
  color?: string;
}

export type AsciiMatrix = AsciiPixel[][];

export interface SocialLinks {
  github: string;
  linkedin?: string;
  email?: string;
  website?: string;
  twitter?: string;
}

export interface GithubProfile {
  login: string;
  name: string;
  avatar_url: string;
  html_url: string;
  bio: string;
  location: string;
  blog: string;
  /** Estatísticas vindas da API: ausentes quando a sincronização falha. */
  public_repos: number | null;
  followers: number | null;
  following: number | null;
  company: string | null;
  summary: string;
  socials: SocialLinks;
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
}

/** Projeto curado pelo autor em public/data/projects.json. */
export interface CuratedProject {
  /** Nome do repositório no GitHub (chave de vínculo com a API). */
  repo: string;
  /** Nome exibido na vitrine. */
  title: string;
  /** Descrição editorial, escrita para o portfólio. */
  description: string;
  /** Problema ou objetivo do projeto. */
  problem: string;
  /** Funcionalidades relevantes. */
  features: string[];
  /** Tecnologias realmente utilizadas. */
  stack: string[];
  /** Participação do autor no desenvolvimento. */
  role: string;
  /** URL individual do repositório. */
  url: string;
  /** Demonstração publicada, quando existir. */
  demo?: string | null;
  /** Destaque na vitrine. */
  featured?: boolean;
}

/** Projeto exibido: curadoria local + metadados da API quando disponíveis. */
export interface ProjectView extends CuratedProject {
  id: number;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number | null;
  forks_count: number | null;
  updated_at: string | null;
  topics: string[];
}

export type SyncStatus = 'syncing' | 'api' | 'cache' | 'local' | 'error';

export interface GithubBundle {
  profile: GithubProfile;
  repos: GithubRepo[];
  isFallback: boolean;
  cachedAt: number;
  /** Origem dos dados: API, cache de sessão ou fallback local. */
  source: 'api' | 'cache' | 'error';
}

export interface SkillItem {
  name: string;
  /** Detalhe curto e factual (opcional). */
  detail?: string;
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export type CrtCardPayload =
  { type: 'whoami'; profile: GithubProfile } | { type: 'project'; repo: ProjectView };

export type TerminalOutputKind =
  | { type: 'text'; lines: string[]; tone?: 'normal' | 'dim' | 'error' | 'accent' }
  | { type: 'help' }
  | { type: 'ls-root' }
  | { type: 'projects'; repos: ProjectView[]; status: SyncStatus }
  | { type: 'skills'; groups: SkillGroup[] }
  | { type: 'contact'; profile: GithubProfile }
  | { type: 'neofetch'; profile: GithubProfile; resolution: string; reposCount: number };

/** Dados carregados dos arquivos locais do projeto em public/data/. */
export interface ProjectFilesData {
  profile: GithubProfile;
  projects: CuratedProject[];
  skills: SkillGroup[];
}
