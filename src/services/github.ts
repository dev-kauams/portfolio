import { FALLBACK_PROFILE, FALLBACK_REPOS } from '../data/fallbackProfile';
import type { GithubBundle, GithubProfile, GithubRepo } from '../types/terminal';

const USERNAME = 'dev-kauams';
const CACHE_KEY = 'kauams_github_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface RawGithubUser {
  login?: string;
  name?: string | null;
  avatar_url?: string;
  html_url?: string;
  bio?: string | null;
  location?: string | null;
  blog?: string | null;
  public_repos?: number;
  followers?: number;
  following?: number;
  company?: string | null;
}

interface RawGithubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  updated_at: string;
  fork?: boolean;
}

function readCache(): GithubBundle | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GithubBundle;
    if (Date.now() - parsed.cachedAt < CACHE_TTL_MS) {
      return parsed;
    }
    sessionStorage.removeItem(CACHE_KEY);
    return null;
  } catch {
    return null;
  }
}

function writeCache(bundle: GithubBundle): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // sessionStorage pode estar indisponível (modo privado restrito); o cache é só otimização.
  }
}

export async function fetchGithubData(): Promise<GithubBundle> {
  const cached = readCache();
  if (cached) {
    return cached;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=10`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API respondeu com status ${userRes.status}/${reposRes.status}`);
    }

    const rawUser = (await userRes.json()) as RawGithubUser;
    const rawRepos = (await reposRes.json()) as RawGithubRepo[];

    const normalizedBlog =
      rawUser.blog && rawUser.blog.trim().length > 0
        ? rawUser.blog.startsWith('http')
          ? rawUser.blog
          : `https://${rawUser.blog}`
        : FALLBACK_PROFILE.socials.website;

    const profile: GithubProfile = {
      login: rawUser.login || FALLBACK_PROFILE.login,
      name: rawUser.name || rawUser.login || FALLBACK_PROFILE.name,
      avatar_url: rawUser.avatar_url || FALLBACK_PROFILE.avatar_url,
      html_url: rawUser.html_url || FALLBACK_PROFILE.html_url,
      bio: rawUser.bio || FALLBACK_PROFILE.bio,
      location: rawUser.location || FALLBACK_PROFILE.location,
      blog: normalizedBlog || '',
      public_repos: rawUser.public_repos ?? FALLBACK_PROFILE.public_repos,
      followers: rawUser.followers ?? FALLBACK_PROFILE.followers,
      following: rawUser.following ?? FALLBACK_PROFILE.following,
      company: rawUser.company ?? FALLBACK_PROFILE.company,
      summary: FALLBACK_PROFILE.summary,
      socials: {
        ...FALLBACK_PROFILE.socials,
        github: rawUser.html_url || FALLBACK_PROFILE.socials.github,
        website: normalizedBlog || FALLBACK_PROFILE.socials.website,
      },
    };

    const repos: GithubRepo[] = rawRepos
      .filter((repo) => !repo.fork)
      .map((repo) => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        html_url: repo.html_url,
        homepage: repo.homepage && repo.homepage.trim().length > 0 ? repo.homepage : null,
        description: repo.description || 'Sem descrição cadastrada no GitHub.',
        language: repo.language,
        stargazers_count: repo.stargazers_count,
        forks_count: repo.forks_count,
        topics: Array.isArray(repo.topics) ? repo.topics : [],
        updated_at: repo.updated_at,
      }));

    const bundle: GithubBundle = {
      profile,
      repos: repos.length > 0 ? repos : FALLBACK_REPOS,
      isFallback: false,
      cachedAt: Date.now(),
    };

    writeCache(bundle);
    return bundle;
  } catch {
    return {
      profile: FALLBACK_PROFILE,
      repos: FALLBACK_REPOS,
      isFallback: true,
      cachedAt: Date.now(),
    };
  }
}
