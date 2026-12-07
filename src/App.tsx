import { useCallback, useEffect, useMemo, useState } from 'react';
import { AsciiCursor } from './components/AsciiCursor';
import { BootLoader } from './components/BootLoader';
import { MatrixRain } from './components/MatrixRain';
import { Terminal } from './components/Terminal';
import { FALLBACK_PROFILE } from './data/fallbackProfile';
import { fetchGithubData } from './services/github';
import { buildProfile, buildProjectViews, resolveSkills } from './services/portfolio';
import { SKILLS_DATA } from './data/fallbackProfile';
import type { GithubBundle, ProjectFilesData, ProjectView, SyncStatus } from './types/terminal';

export function App() {
  const [bootComplete, setBootComplete] = useState(false);
  const [github, setGithub] = useState<GithubBundle>({
    profile: FALLBACK_PROFILE,
    repos: [],
    isFallback: true,
    cachedAt: 0,
    source: 'error',
  });
  const [files, setFiles] = useState<ProjectFilesData | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('syncing');

  // Busca os metadados do GitHub enquanto o BootLoader roda.
  useEffect(() => {
    let active = true;
    fetchGithubData()
      .then((data) => {
        if (!active) return;
        setGithub(data);
        setSyncStatus(data.source === 'api' ? 'api' : data.source === 'cache' ? 'cache' : 'error');
      })
      .catch(() => {
        if (active) setSyncStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  // BootLoader carrega os arquivos locais em public/data/.
  // Dados ausentes (falha) caem no fallback do App.
  const handleBootComplete = useCallback((data: ProjectFilesData | null) => {
    setFiles(data);
    setBootComplete(true);
  }, []);

  const portfolio = useMemo(() => {
    const profile = buildProfile(files?.profile ?? FALLBACK_PROFILE, github);
    const projects: ProjectView[] = buildProjectViews(files?.projects ?? [], github.repos);
    const skills = resolveSkills(files?.skills, SKILLS_DATA);
    return { profile, projects, skills };
  }, [files, github]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-crt-bg text-crt-fg">
      {/* Fundo ASCII: campo de caracteres com densidade variável, atrás do conteúdo. */}
      <MatrixRain />

      {/* Véu: mantém o texto legível sobre o campo de símbolos. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] bg-crt-bg/45" />

      <div className="relative z-10 h-full w-full">
        {bootComplete ? (
          <Terminal
            profile={portfolio.profile}
            projects={portfolio.projects}
            skills={portfolio.skills}
            syncStatus={syncStatus}
          />
        ) : (
          <BootLoader onComplete={handleBootComplete} />
        )}
      </div>

      {/* Scanlines e vinheta: overlay global sem captura de ponteiro. */}
      <div className="crt-overlay" aria-hidden="true" />

      <AsciiCursor />
    </div>
  );
}
