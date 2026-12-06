export interface AsciiPixel {
  char: string;
  color?: string;
}

export type AsciiMatrix = AsciiPixel[][];

export interface SocialLinks {
  github: string;
  linkedin: string;
  email: string;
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
  public_repos: number;
  followers: number;
  following: number;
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

export interface GithubBundle {
  profile: GithubProfile;
  repos: GithubRepo[];
  isFallback: boolean;
  cachedAt: number;
}

export interface SkillItem {
  name: string;
  level: number; // 0 a 100
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export type CrtCardPayload =
  { type: 'whoami'; profile: GithubProfile } | { type: 'project'; repo: GithubRepo };

export type TerminalOutputKind =
  | { type: 'text'; lines: string[]; tone?: 'normal' | 'dim' | 'error' | 'accent' }
  | { type: 'help' }
  | { type: 'ls-root' }
  | { type: 'projects'; repos: GithubRepo[]; isFallback: boolean }
  | { type: 'skills'; groups: SkillGroup[] }
  | { type: 'contact'; profile: GithubProfile }
  | { type: 'neofetch'; profile: GithubProfile; resolution: string; reposCount: number };

/** Dados carregados dos arquivos locais do projeto em public/data/. */
export interface ProjectFilesData {
  profile: GithubProfile;
  repos: GithubRepo[];
  skills: SkillGroup[];
}
