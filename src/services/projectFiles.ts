import type {
  CuratedProject,
  GithubProfile,
  ProjectFilesData,
  SkillGroup,
} from '../types/terminal';

export interface ProjectFileProgress {
  path: string;
  index: number;
  total: number;
  bytes: number;
}

const FILES = [
  { path: '/data/profile.json', key: 'profile' },
  { path: '/data/projects.json', key: 'projects' },
  { path: '/data/skills.json', key: 'skills' },
] as const;

/**
 * Carrega os arquivos JSON locais do projeto (perfil, projetos e skills),
 * reportando progresso por arquivo. Rejeita se algum arquivo falhar.
 */
export async function loadProjectFiles(
  onProgress?: (progress: ProjectFileProgress) => void
): Promise<ProjectFilesData> {
  const raw: Record<string, unknown> = {};
  const total = FILES.length;

  for (let index = 0; index < total; index += 1) {
    const file = FILES[index];
    const response = await fetch(file.path);
    if (!response.ok) {
      throw new Error(`Falha ao carregar ${file.path} (HTTP ${response.status})`);
    }
    const text = await response.text();
    const parsed = JSON.parse(text);
    raw[file.key] = parsed;
    onProgress?.({ path: file.path, index: index + 1, total, bytes: text.length });
  }

  return {
    profile: raw.profile as GithubProfile,
    projects: (raw.projects as { projects: CuratedProject[] } | undefined)?.projects ?? [],
    skills: (raw.skills as { groups: SkillGroup[] } | undefined)?.groups ?? [],
  };
}
