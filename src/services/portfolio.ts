import type {
  CuratedProject,
  GithubBundle,
  GithubProfile,
  GithubRepo,
  ProjectView,
  SkillGroup,
} from '../types/terminal';

/**
 * Junta a curadoria local (seleção, ordem, descrição editorial) com os metadados
 * da API do GitHub (linguagem, stars, forks, última atualização).
 *
 * A ordem e os textos SEMPRE vêm do cadastro local; a API apenas enriquece.
 */
export function buildProjectViews(
  curated: CuratedProject[],
  apiRepos: GithubRepo[]
): ProjectView[] {
  return curated.map((project, index) => {
    const match = apiRepos.find((repo) => repo.name.toLowerCase() === project.repo.toLowerCase());

    return {
      ...project,
      id: match?.id ?? -(index + 1),
      html_url: match?.html_url ?? project.url,
      homepage: match?.homepage ?? project.demo ?? null,
      language: match?.language ?? null,
      stargazers_count: match?.stargazers_count ?? null,
      forks_count: match?.forks_count ?? null,
      updated_at: match?.updated_at ?? null,
      topics: match?.topics ?? project.stack,
    };
  });
}

/**
 * Perfil final: curadoria local (nome, bio, resumo, redes) + estatísticas da API
 * quando existirem. Sem API, os campos de estatística ficam nulos em vez de fixer.
 */
export function buildProfile(local: GithubProfile, bundle: GithubBundle): GithubProfile {
  const api = bundle.isFallback ? null : bundle.profile;

  return {
    ...local,
    avatar_url: api?.avatar_url || local.avatar_url,
    html_url: api?.html_url || local.html_url,
    public_repos: api?.public_repos ?? local.public_repos ?? null,
    followers: api?.followers ?? local.followers ?? null,
    following: api?.following ?? local.following ?? null,
    company: api?.company ?? local.company,
    socials: {
      ...local.socials,
      github: local.socials.github || api?.html_url || '',
      website: local.socials.website || api?.blog || undefined,
    },
  };
}

/** Lista de skills: curadoria local; o fallback cobre o caso de JSON indisponível. */
export function resolveSkills(
  local: SkillGroup[] | undefined,
  fallback: SkillGroup[]
): SkillGroup[] {
  return local && local.length > 0 ? local : fallback;
}
